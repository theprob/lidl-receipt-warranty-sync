import fs from "fs";
import path from "path";
import { Client } from "@notionhq/client";
import { LidlClient } from "../lib/lidl-client.js";
import { NotionSyncClient } from "../lib/notion-client.js";
import { generateReceiptPdf } from "../lib/pdf-generator.js";
import { enhanceProductName, formatStoreName } from "../lib/product-helper.js";

interface NotionQueryResult {
  results: Array<{ id: string }>;
  has_more: boolean;
  next_cursor: string | null;
}

async function resetAndSync() {
  const refreshToken = process.env.LIDL_REFRESH_TOKEN;
  const cookie = process.env.LIDL_COOKIE;
  const notionApiKey = process.env.NOTION_API_KEY;
  const notionDatabaseId = process.env.NOTION_DATABASE_ID;

  if (!notionApiKey || !notionDatabaseId) {
    console.error("Missing Notion configuration in .env! (NOTION_API_KEY, NOTION_DATABASE_ID)");
    return;
  }

  const notion = new Client({ auth: notionApiKey });
  const lidlClient = new LidlClient({ refreshToken, cookie });
  const notionClient = new NotionSyncClient({
    apiKey: notionApiKey,
    databaseId: notionDatabaseId,
  });

  const receiptsDir = path.resolve(process.cwd(), "receipts");
  if (!fs.existsSync(receiptsDir)) {
    fs.mkdirSync(receiptsDir, { recursive: true });
  }

  // 1. FULL CLEANUP OF NOTION DATABASE
  console.log("==================================================");
  console.log("🧹 STEP 1: Archiving all existing rows in Notion DB...");
  console.log("==================================================");

  let hasMore = true;
  let startCursor: string | undefined = undefined;
  let totalArchived = 0;

  const queryClient = notion.databases as unknown as {
    query: (params: unknown) => Promise<NotionQueryResult>;
  };

  while (hasMore) {
    const queryRes: NotionQueryResult = await queryClient.query({
      database_id: notionDatabaseId,
      start_cursor: startCursor,
    });

    for (const page of queryRes.results) {
      try {
        await notion.pages.update({
          page_id: page.id,
          archived: true,
        });
        totalArchived++;
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : String(e);
        console.error(`Failed to archive page ${page.id}:`, message);
      }
    }

    hasMore = queryRes.has_more;
    startCursor = queryRes.next_cursor || undefined;
  }

  console.log(`✅ Successfully archived ${totalArchived} rows. Notion DB is now completely clean.`);

  // 2. PARSE EXACTLY THE LAST 10 RECEIPTS (PAGE 1)
  console.log("\n==================================================");
  console.log("🛒 STEP 2: Parsing strictly the last 10 Lidl receipts...");
  console.log("==================================================");

  const list = await lidlClient.getTicketsList(1);
  const ticketsToProcess = (list.items || []).slice(0, 10);
  console.log(`Retrieved ${ticketsToProcess.length} recent receipts.`);

  let totalNonFoodAdded = 0;

  for (let i = 0; i < ticketsToProcess.length; i++) {
    const summary = ticketsToProcess[i];
    console.log(`\n--- [${i + 1}/${ticketsToProcess.length}] Receipt: ${summary.id} (${summary.date}, ${summary.totalAmount} Ft) ---`);

    try {
      const detail = await lidlClient.getTicketDetail(summary.id);

      if (detail.nonFoodArticles.length === 0) {
        console.log("ℹ️  Only food / groceries on this ticket. Skipping.");
        continue;
      }

      console.log(`🛒 Found ${detail.nonFoodArticles.length} non-food item(s) at ${formatStoreName(detail.store.name)}:`);

      // Export raw original HTML receipt
      const rawHtmlPath = path.join(receiptsDir, `receipt-${detail.id}.html`);
      fs.writeFileSync(rawHtmlPath, detail.htmlPrintedReceipt, "utf-8");

      // Generate 1:1 authentic Courier POS PDF receipt
      console.log("Generating 1:1 Courier POS PDF receipt...");
      const pdfBytes = await generateReceiptPdf(detail);
      const localPdfPath = path.join(receiptsDir, `receipt-${detail.id}.pdf`);
      fs.writeFileSync(localPdfPath, pdfBytes);

      // Upload directly to Notion native storage
      console.log("Uploading PDF directly to Notion storage...");
      const pdfUploadId = await notionClient.uploadFileToNotion(
        pdfBytes,
        `lidl-nyugta-${detail.id}.pdf`
      );
      console.log(`Uploaded to Notion storage (ID: ${pdfUploadId})`);

      for (const item of detail.nonFoodArticles) {
        const ian = (item.ian || item.artId || "").replace(/^0+/, "");
        const enhancedName = enhanceProductName(item.cleanName, item.ian);

        console.log(`Adding item: ${enhancedName} (IAN: ${ian}, Price: ${item.unitPrice} Ft, Return: ${item.isReturn})`);

        const pageId = await notionClient.createNonFoodEntry(
          detail,
          item,
          { pdfUploadId }
        );

        console.log(`✅ Created Notion row: ${pageId}`);
        totalNonFoodAdded++;
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.error(`❌ Error processing receipt ${summary.id}:`, message);
    }
  }

  console.log("\n==================================================");
  console.log(`🎉 COMPLETED! Total non-food warranty items synced: ${totalNonFoodAdded}`);
  console.log("==================================================");
}

resetAndSync();
