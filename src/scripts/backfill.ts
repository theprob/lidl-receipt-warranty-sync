import fs from "fs";
import path from "path";
import { LidlClient } from "../lib/lidl-client.js";
import { NotionSyncClient } from "../lib/notion-client.js";
import { generateReceiptPdf } from "../lib/pdf-generator.js";
import { enhanceProductName, formatStoreName } from "../lib/product-helper.js";

async function runFullBackfill() {
  const refreshToken = process.env.LIDL_REFRESH_TOKEN;
  const cookie = process.env.LIDL_COOKIE;
  const notionApiKey = process.env.NOTION_API_KEY;
  const notionDatabaseId = process.env.NOTION_DATABASE_ID;

  if (!notionApiKey || !notionDatabaseId) {
    console.error("Missing Notion configuration in .env! (NOTION_API_KEY, NOTION_DATABASE_ID)");
    return;
  }

  if (!refreshToken && !cookie) {
    console.error("Missing Lidl credentials! Set LIDL_REFRESH_TOKEN in .env (run: npm run auth)");
    return;
  }

  const lidlClient = new LidlClient({ refreshToken, cookie });
  const notionClient = new NotionSyncClient({
    apiKey: notionApiKey,
    databaseId: notionDatabaseId,
  });

  const receiptsDir = path.resolve(process.cwd(), "receipts");
  if (!fs.existsSync(receiptsDir)) {
    fs.mkdirSync(receiptsDir, { recursive: true });
  }

  console.log("==================================================");
  console.log("🚀 STARTING COMPLETE HISTORICAL LIDL BACKFILL SYNC");
  console.log("==================================================");

  let totalTickets = 0;
  let nonFoodTickets = 0;
  let newItemsCreated = 0;
  let existingItemsUpdated = 0;
  let page = 1;

  while (true) {
    console.log(`\n📂 Fetching page ${page}...`);
    const list = await lidlClient.getTicketsList(page);

    if (!list.items || list.items.length === 0) {
      console.log(`No more tickets on page ${page}. Backfill search complete.`);
      break;
    }

    console.log(`Found ${list.items.length} tickets on page ${page}.`);

    for (const summary of list.items) {
      totalTickets++;
      try {
        const detail = await lidlClient.getTicketDetail(summary.id);

        if (detail.nonFoodArticles.length === 0) {
          continue;
        }

        nonFoodTickets++;
        const storeName = formatStoreName(detail.store.name);
        console.log(`\n🛒 [${nonFoodTickets}] Non-food Ticket ${detail.id} (${detail.date.split("T")[0]}, ${detail.totalAmount} Ft) @ ${storeName}`);
        console.log(`   Items (${detail.nonFoodArticles.length}): ${detail.nonFoodArticles.map((a) => a.cleanName).join(", ")}`);

        // 1. Export raw HTML
        const rawHtmlPath = path.join(receiptsDir, `receipt-${detail.id}.html`);
        fs.writeFileSync(rawHtmlPath, detail.htmlPrintedReceipt, "utf-8");

        // 2. Generate Headless Chromium PDF & Upload to Notion Storage
        console.log(`   Generating 1:1 Headless Chromium PDF...`);
        const pdfBytes = await generateReceiptPdf(detail);
        const localPdfPath = path.join(receiptsDir, `receipt-${detail.id}.pdf`);
        fs.writeFileSync(localPdfPath, pdfBytes);

        console.log(`   Uploading PDF directly to Notion AWS S3 storage...`);
        const pdfUploadId = await notionClient.uploadFileToNotion(
          pdfBytes,
          `lidl-nyugta-${detail.id}.pdf`
        );

        // 3. Process each non-food warranty item
        const claimedPages = new Set<string>();
        for (const item of detail.nonFoodArticles) {
          const ian = (item.ian || item.artId || "").replace(/^0+/, "");
          const enhancedName = enhanceProductName(item.cleanName, item.ian);
          const line = item.description || item.cleanName || "";

          const check = await notionClient.checkItemExists(detail.id, ian, line);
          const exactAvailable =
            check.exists && check.pageId && !claimedPages.has(check.pageId);
          const candidates = (check.matches || []).filter(
            (m) => !claimedPages.has(m.pageId)
          );
          const chosen = exactAvailable
            ? { pageId: check.pageId as string, currentStatus: check.currentStatus, line: check.currentLine }
            : candidates.find((m) => !m.line) ??
              candidates.find((m) => m.title === enhancedName) ??
              candidates[0];

          if (chosen?.pageId) {
            claimedPages.add(chosen.pageId);
            console.log(`   ℹ️  Already exists in Notion (${enhancedName}). Updating status & PDF if needed...`);
            await notionClient.updateWarrantyStatusIfNeeded(
              chosen.pageId,
              detail.date,
              enhancedName,
              chosen.currentStatus ?? check.currentStatus,
              item.isReturn
            );
            await notionClient.updateEntryWithMedia(
              chosen.pageId,
              detail,
              item,
              { pdfUploadId }
            );
            existingItemsUpdated++;
          } else {
            console.log(`   ✨ Creating new row: ${enhancedName} (${item.unitPrice} Ft, return: ${item.isReturn})...`);
            const newId = await notionClient.createNonFoodEntry(
              detail,
              item,
              { pdfUploadId }
            );
            console.log(`   ✅ Created Notion row ID: ${newId}`);
            newItemsCreated++;
          }
        }
      } catch (ticketErr: unknown) {
        const message = ticketErr instanceof Error ? ticketErr.message : String(ticketErr);
        console.error(`   ❌ Error on ticket ${summary.id}:`, message);
      }
    }

    if (list.items.length < 10) {
      break;
    }
    page++;
  }

  console.log("\n==================================================");
  console.log("🎉 COMPLETE HISTORICAL BACKFILL FINISHED!");
  console.log(`- Total tickets inspected: ${totalTickets}`);
  console.log(`- Non-food receipts found: ${nonFoodTickets}`);
  console.log(`- Newly created Notion rows: ${newItemsCreated}`);
  console.log(`- Existing rows checked/updated: ${existingItemsUpdated}`);
  console.log("==================================================");
}

runFullBackfill();
