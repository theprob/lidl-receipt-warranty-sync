import fs from "fs";
import puppeteer from "puppeteer";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { encodeCode128 } from "./barcode.js";
import { LidlTicketDetail } from "./types.js";

/**
 * Builds an authentic 1:1 thermal POS HTML receipt ready for pixel-perfect browser printing
 */
export function buildThermalReceiptHtml(detail: LidlTicketDetail): string {
  // Extract barcodes
  const barcodes: string[] = [];
  const mainBarcodeMatch = detail.htmlPrintedReceipt.match(
    /data-return-code=["']([^"']+)["']/i
  );
  if (mainBarcodeMatch && mainBarcodeMatch[1]) {
    barcodes.push(mainBarcodeMatch[1]);
  }

  // Return tickets
  let returnHtmlSections = "";
  if (detail.returnTickets && detail.returnTickets.length > 0) {
    for (const ret of detail.returnTickets) {
      const retCodeMatch = (ret.htmlPrintedReceipt || "").match(
        /data-return-code=["']([^"']+)["']/i
      );
      if (retCodeMatch && retCodeMatch[1] && !barcodes.includes(retCodeMatch[1])) {
        barcodes.push(retCodeMatch[1]);
      }

      returnHtmlSections += `
        <div class="return-divider">
          ----------------------------------------<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;VISSZÁRU BIZONYLAT<br/>
          ----------------------------------------
        </div>
        <div class="return-content">
          ${ret.htmlPrintedReceipt || ""}
        </div>
      `;
    }
  }

  // Generate SVG barcodes
  let barcodeHtml = "";
  for (const code of barcodes) {
    const modules = encodeCode128(code);
    const rects = modules
      .map((bit, idx) => (bit === 1 ? `<rect x="${idx * 2}" y="0" width="2" height="42" fill="#000" />` : ""))
      .join("");

    barcodeHtml += `
      <div class="barcode-container">
        <svg width="${modules.length * 2}" height="44" viewBox="0 0 ${modules.length * 2} 44">
          ${rects}
        </svg>
        <div class="barcode-text">* ${code} *</div>
      </div>
    `;
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    @page {
      margin: 0;
      size: auto;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      font-family: 'Courier New', Courier, monospace;
      color: #050505;
      display: flex;
      justify-content: center;
    }
    #receipt-wrapper {
      width: 290px;
      padding: 14px 10px 20px 10px;
      background: #ffffff;
    }
    pre {
      margin: 0;
      padding: 0;
      font-family: 'Courier New', Courier, monospace;
      font-size: 9px;
      line-height: 1.28;
      white-space: pre-wrap;
      word-break: break-all;
    }
    .return-divider {
      margin-top: 14px;
      margin-bottom: 8px;
      font-weight: bold;
      font-size: 9px;
      line-height: 1.28;
      text-align: center;
    }
    .barcode-container {
      margin-top: 14px;
      text-align: center;
    }
    .barcode-container svg {
      display: block;
      margin: 0 auto;
      max-width: 100%;
    }
    .barcode-text {
      margin-top: 4px;
      font-size: 8px;
      font-weight: bold;
      letter-spacing: 1px;
      color: #222;
    }
  </style>
</head>
<body>
  <div id="receipt-wrapper">
    <div id="main-receipt">
      ${detail.htmlPrintedReceipt}
    </div>
    ${returnHtmlSections}
    ${barcodeHtml}
  </div>
</body>
</html>
  `;
}

/**
 * Primary generator: Renders pixel-perfect 1:1 thermal POS PDF using Headless Chromium
 */
export async function generateReceiptPdfWithChromium(detail: LidlTicketDetail): Promise<Buffer> {
  const fullHtml = buildThermalReceiptHtml(detail);

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
    ],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(fullHtml, { waitUntil: "domcontentloaded" });

    const wrapper = await page.$("#receipt-wrapper");
    const boundingBox = wrapper ? await wrapper.boundingBox() : null;
    const contentHeight = boundingBox ? Math.ceil(boundingBox.height) + 10 : 600;

    const pdfBuffer = await page.pdf({
      width: "80mm",
      height: `${contentHeight}px`,
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

/**
 * Universal generator: Attempts Headless Chromium first, falls back to lightweight pdf-lib if Chromium unavailable
 */
export async function generateReceiptPdf(detail: LidlTicketDetail): Promise<Buffer | Uint8Array> {
  try {
    return await generateReceiptPdfWithChromium(detail);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    console.warn("Chromium PDF render notice (falling back to vector engine):", message);
    return await generateReceiptPdfVector(detail);
  }
}

/**
 * Fallback vector PDF engine
 */
async function generateReceiptPdfVector(ticket: LidlTicketDetail): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const fontFiles = getFontBytes();
  const usingStandardFont = !fontFiles;
  const font = fontFiles
    ? await pdfDoc.embedFont(fontFiles.regular)
    : await pdfDoc.embedFont(StandardFonts.Courier);
  const boldFont = fontFiles
    ? await pdfDoc.embedFont(fontFiles.bold)
    : await pdfDoc.embedFont(StandardFonts.CourierBold);

  const allLines = extractReceiptTextLines(ticket.htmlPrintedReceipt);

  const returnBarcodes: string[] = [];
  if (ticket.returnTickets && ticket.returnTickets.length > 0) {
    for (const ret of ticket.returnTickets) {
      allLines.push("");
      allLines.push("- - - - - - - - - - - - - - - - - - - - - - -");
      allLines.push("          VISSZÁRU BIZONYLAT                 ");
      allLines.push("- - - - - - - - - - - - - - - - - - - - - - -");
      allLines.push("");

      const retHtml = ret.htmlPrintedReceipt || "";
      const retLines = extractReceiptTextLines(retHtml);
      for (const rl of retLines) allLines.push(rl);

      const retCodeMatch = retHtml.match(/data-return-code=["']([^"']+)["']/i);
      if (retCodeMatch && retCodeMatch[1]) returnBarcodes.push(retCodeMatch[1]);
    }
  }

  let mainBarcodeCode: string | null = null;
  const returnCodeMatch = ticket.htmlPrintedReceipt.match(/data-return-code=["']([^"']+)["']/i);
  if (returnCodeMatch && returnCodeMatch[1]) mainBarcodeCode = returnCodeMatch[1];

  const barcodesToRender: string[] = [];
  if (mainBarcodeCode) barcodesToRender.push(mainBarcodeCode);
  for (const rb of returnBarcodes) {
    if (!barcodesToRender.includes(rb)) barcodesToRender.push(rb);
  }

  const hasBarcodes = barcodesToRender.length > 0;
  const barcodeHeight = barcodesToRender.length * 60;
  const barcodeMargin = hasBarcodes ? 20 : 0;

  const fontSize = 8;
  const lineHeight = 10.5;
  const pageWidth = 240;
  const marginX = 14;
  const marginY = 18;

  const contentHeight = allLines.length * lineHeight + barcodeHeight + barcodeMargin + marginY * 2;
  const pageHeight = Math.max(320, contentHeight);

  const page = pdfDoc.addPage([pageWidth, pageHeight]);
  page.drawRectangle({ x: 0, y: 0, width: pageWidth, height: pageHeight, color: rgb(1, 1, 1) });

  let currentY = pageHeight - marginY;
  for (const line of allLines) {
    const isBold =
      line.includes("LIDL MAGYARORSZÁG") ||
      line.includes("ÖSSZESEN:") ||
      line.includes("FIZETENDŐ:") ||
      line.includes("ÉRTÉKESÍTÉSI BIZONYLAT") ||
      line.includes("VISSZÁRU BIZONYLAT") ||
      line.includes("NYUGTASZÁM:") ||
      line.includes("BIZONYLATSZÁM:");

    const safeLine = usingStandardFont ? toWinAnsiSafe(line) : line;
    page.drawText(safeLine, {
      x: marginX,
      y: currentY,
      size: fontSize,
      font: isBold ? boldFont : font,
      color: rgb(0.08, 0.08, 0.08),
    });
    currentY -= lineHeight;
  }

  for (const code of barcodesToRender) {
    currentY -= 12;
    const modules = encodeCode128(code);
    const moduleWidth = (pageWidth - marginX * 2) / modules.length;
    const barHeight = 34;

    let barX = marginX;
    for (const bit of modules) {
      if (bit === 1) {
        page.drawRectangle({
          x: barX,
          y: currentY - barHeight,
          width: moduleWidth,
          height: barHeight,
          color: rgb(0, 0, 0),
        });
      }
      barX += moduleWidth;
    }
    currentY -= barHeight + 7;

    const codeText = `* ${code} *`;
    const textWidth = font.widthOfTextAtSize(codeText, 7.5);
    page.drawText(codeText, {
      x: (pageWidth - textWidth) / 2,
      y: currentY,
      size: 7.5,
      font: font,
      color: rgb(0.2, 0.2, 0.2),
    });
    currentY -= 10;
  }

  return await pdfDoc.save();
}

function decodeHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/&aacute;/gi, "á")
    .replace(/&eacute;/gi, "é")
    .replace(/&iacute;/gi, "í")
    .replace(/&oacute;/gi, "ó")
    .replace(/&ouml;/gi, "ö")
    .replace(/&otilde;/gi, "ő")
    .replace(/&#337;/gi, "ő")
    .replace(/&uacute;/gi, "ú")
    .replace(/&uuml;/gi, "ü")
    .replace(/&#369;/gi, "ű")
    .replace(/&Aacute;/gi, "Á")
    .replace(/&Eacute;/gi, "É")
    .replace(/&Iacute;/gi, "Í")
    .replace(/&Oacute;/gi, "Ó")
    .replace(/&Ouml;/gi, "Ö")
    .replace(/&#336;/gi, "Ő")
    .replace(/&Uacute;/gi, "Ú")
    .replace(/&Uuml;/gi, "Ü")
    .replace(/&#368;/gi, "Ű")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, "&");
}

function stripHtmlTags(input: string): string {
  let prev: string;
  let next = input;
  do {
    prev = next;
    next = prev.replace(/<[^>]+>/g, "");
  } while (next !== prev);
  return next;
}

export function extractReceiptTextLines(rawHtml: string): string[] {
  const lines: string[] = [];
  const spanMatches = [
    ...rawHtml.matchAll(/<span[^>]*id=["'][^"']+["'][^>]*>([\s\S]*?)<\/span>/gi),
  ];

  if (spanMatches.length > 0) {
    for (const m of spanMatches) {
      const text = stripHtmlTags(decodeHtml(m[1])).replace(/\r/g, "");
      for (const sl of text.split("\n")) {
        if (sl.trim().length > 0 || sl === "") lines.push(sl);
      }
    }
  } else {
    const preMatch = rawHtml.match(/<pre[^>]*>([\s\S]*?)<\/pre>/i);
    const textContent = preMatch ? preMatch[1] : rawHtml;
    for (const rl of textContent.split("\n")) {
      lines.push(stripHtmlTags(decodeHtml(rl)).replace(/\r/g, ""));
    }
  }
  return lines;
}

function toWinAnsiSafe(text: string): string {
  return text
    .replace(/ő/g, "ö")
    .replace(/Ő/g, "Ö")
    .replace(/ű/g, "ü")
    .replace(/Ű/g, "Ü");
}

function getFontBytes(): { regular: Buffer; bold: Buffer } | null {
  const possibleRegularPaths = [
    "C:\\Windows\\Fonts\\cour.ttf",
    "C:\\Windows\\Fonts\\consola.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
    "/usr/share/fonts/truetype/freefont/FreeMono.ttf",
  ];

  const possibleBoldPaths = [
    "C:\\Windows\\Fonts\\courbd.ttf",
    "C:\\Windows\\Fonts\\consolab.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf",
    "/usr/share/fonts/truetype/freefont/FreeMonoBold.ttf",
  ];

  let regBuffer: Buffer | null = null;
  for (const p of possibleRegularPaths) {
    if (fs.existsSync(p)) {
      regBuffer = fs.readFileSync(p);
      break;
    }
  }

  let boldBuffer: Buffer | null = null;
  for (const p of possibleBoldPaths) {
    if (fs.existsSync(p)) {
      boldBuffer = fs.readFileSync(p);
      break;
    }
  }

  if (!regBuffer || !boldBuffer) {
    return null;
  }
  return { regular: regBuffer, bold: boldBuffer };
}
