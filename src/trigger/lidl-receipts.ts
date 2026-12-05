import fs from "fs";
import path from "path";
import { task, logger, schedules } from "@trigger.dev/sdk";
import { LidlClient } from "../lib/lidl-client.js";
import { NotionItemCheckResult, NotionSyncClient } from "../lib/notion-client.js";
import { generateReceiptPdf } from "../lib/pdf-generator.js";
import { enhanceProductName, formatStoreName, getProductBrand, getProductEmoji } from "../lib/product-helper.js";
import { LidlArticle, LidlSyncTaskResult, SyncResultItem } from "../lib/types.js";

export interface LidlSyncInput {
  refreshToken?: string;
  cookie?: string;
  notionApiKey?: string;
  notionDatabaseId?: string;
  maxPages?: number;
  dryRun?: boolean;
}

/**
 * Core Lidl to Notion synchronization logic
 */
export async function syncLidlReceipts(
  payload: LidlSyncInput = {}
): Promise<LidlSyncTaskResult> {
  const refreshToken = payload.refreshToken || process.env.LIDL_REFRESH_TOKEN;
  const cookie = payload.cookie || process.env.LIDL_COOKIE;
  const notionApiKey = payload.notionApiKey || process.env.NOTION_API_KEY;
  const notionDatabaseId =
    payload.notionDatabaseId || process.env.NOTION_DATABASE_ID;
  const maxPages = payload.maxPages ?? 1; // Default to top 10 receipts
  const dryRun = payload.dryRun ?? false;

  if (!refreshToken && !cookie) {
    throw new Error(
      "Lidl credentials missing! Set LIDL_REFRESH_TOKEN in .env or pass it in payload."
    );
  }

  logger.info("🚀 Starting Lidl Plus Receipt Sync Task...", {
    authMode: refreshToken ? "OAuth Refresh Token (Auto-Renew)" : "Direct Cookie",
    maxPages,
    dryRun,
    hasNotionConfig: !!(notionApiKey && notionDatabaseId),
  });

  const lidlClient = new LidlClient({
    refreshToken,
    cookie,
  });

  const notionClient =
    notionApiKey && notionDatabaseId
      ? new NotionSyncClient({
          apiKey: notionApiKey,
          databaseId: notionDatabaseId,
        })
      : null;

  const receiptsDir = path.resolve(process.cwd(), "receipts");
  if (!fs.existsSync(receiptsDir)) {
    fs.mkdirSync(receiptsDir, { recursive: true });
  }

  let totalTicketsInspected = 0;
  let totalNonFoodItemsFound = 0;
  let newlySyncedCount = 0;
  let skippedDuplicateCount = 0;
  const syncedItems: SyncResultItem[] = [];

  for (let page = 1; page <= maxPages; page++) {
    logger.info(`📂 Fetching Lidl receipts (Page ${page}/${maxPages})...`);
    const listResponse = await lidlClient.getTicketsList(page);

    if (!listResponse.items || listResponse.items.length === 0) {
      logger.info(`No more tickets on page ${page}.`);
      break;
    }

    const ticketsToProcess = listResponse.items.slice(0, 10);
    logger.info(`Found ${ticketsToProcess.length} tickets on page ${page}.`);

    for (const summary of ticketsToProcess) {
      totalTicketsInspected++;

      try {
        const detail = await lidlClient.getTicketDetail(summary.id);

        if (detail.nonFoodArticles.length === 0) {
          continue;
        }

        const storeName = formatStoreName(detail.store.name);
        logger.info(
          `🛒 Non-food items detected on ticket ${summary.id} (${detail.date.split("T")[0]}, ${detail.totalAmount} Ft) @ ${storeName}:`,
          {
            ticketId: summary.id,
            date: detail.date,
            store: storeName,
            items: detail.nonFoodArticles.map(
              (a: LidlArticle) =>
                `${a.cleanName} (IAN: ${a.ian}, ${a.unitPrice} Ft, return: ${a.isReturn})`
            ),
          }
        );

        // Pre-check Notion items so we only render/upload PDF if at least one item is new or missing a PDF/warranty
        const itemChecks = new Map<LidlArticle, NotionItemCheckResult>();
        const claimedPages = new Set<string>();
        let needsPdfUpload = !notionClient;
        if (notionClient) {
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
              ? {
                  pageId: check.pageId as string,
                  title: check.currentTitle,
                  currentStatus: check.currentStatus,
                  currentEmoji: check.currentEmoji,
                  hasPdf: check.hasPdf,
                  hasWarrantyDuration: check.hasWarrantyDuration,
                  hasDateRange: check.hasDateRange,
                  line: check.currentLine,
                  brand: check.currentBrand,
                }
              : candidates.find((m) => !m.line) ??
                candidates.find((m) => m.title === enhancedName) ??
                candidates[0];

            if (chosen) {
              claimedPages.add(chosen.pageId);
              itemChecks.set(item, {
                exists: true,
                pageId: chosen.pageId,
                currentStatus: chosen.currentStatus,
                currentTitle: chosen.title,
                currentEmoji: chosen.currentEmoji,
                currentLine: chosen.line,
                currentBrand: chosen.brand,
                hasPdf: chosen.hasPdf,
                hasWarrantyDuration: chosen.hasWarrantyDuration,
                hasDateRange: chosen.hasDateRange,
              });
              if (!chosen.hasPdf) needsPdfUpload = true;
            } else {
              itemChecks.set(item, { exists: false });
              needsPdfUpload = true;
            }
          }
        }

        // Export raw original HTML receipt file
        const rawHtmlPath = path.join(receiptsDir, `receipt-${detail.id}.html`);
        fs.writeFileSync(rawHtmlPath, detail.htmlPrintedReceipt, "utf-8");

        // Generate 1:1 Headless Chromium POS PDF & upload directly to Notion storage
        let pdfUploadId: string | null = null;
        if (needsPdfUpload) {
          try {
            const pdfBytes = await generateReceiptPdf(detail);
            const localPdfPath = path.join(receiptsDir, `receipt-${detail.id}.pdf`);
            fs.writeFileSync(localPdfPath, pdfBytes);

            if (notionClient) {
              pdfUploadId = await notionClient.uploadFileToNotion(
                pdfBytes,
                `lidl-nyugta-${detail.id}.pdf`
              );
              if (pdfUploadId) {
                logger.info(`📄 PDF uploaded to Notion Storage (ID: ${pdfUploadId})`);
              } else {
                logger.error(`❌ PDF upload to Notion returned null for ticket ${detail.id}`);
              }
            }
          } catch (pdfErr: unknown) {
            const message = pdfErr instanceof Error ? pdfErr.message : String(pdfErr);
            logger.error(
              `❌ PDF generation/upload failed for ticket ${detail.id}:`,
              { error: message }
            );
          }
        }

        // Sync each non-food item to Notion as clean DB property row
        for (const item of detail.nonFoodArticles) {
          totalNonFoodItemsFound++;
          const ian = (item.ian || item.artId || "").replace(/^0+/, "");
          const enhancedName = enhanceProductName(item.cleanName, item.ian);

          if (notionClient) {
            const check = itemChecks.get(item) || { exists: false };

            if (check.exists) {
              const expectedEmoji = getProductEmoji(enhancedName, item.isReturn);
              const expectedBrand = getProductBrand(enhancedName);
              const needsBackfillUpdate =
                !check.hasPdf ||
                !check.hasWarrantyDuration ||
                !!item.isReturn ||
                !!check.hasDateRange ||
                !check.currentEmoji ||
                check.currentEmoji !== expectedEmoji ||
                !check.currentLine ||
                check.currentBrand !== expectedBrand ||
                (check.currentTitle && check.currentTitle !== enhancedName);
              if (needsBackfillUpdate && check.pageId && !dryRun) {
                logger.info(
                  `🔧 Updating existing Notion row: ${enhancedName} (IAN: ${ian}, Page: ${check.pageId})`
                );
                await notionClient.updateWarrantyStatusIfNeeded(
                  check.pageId,
                  detail.date,
                  enhancedName,
                  check.currentStatus,
                  item.isReturn
                );

                await notionClient.updateEntryWithMedia(
                  check.pageId,
                  detail,
                  item,
                  { pdfUploadId }
                );
              } else {
                logger.info(
                  `ℹ️ Item already complete in Notion: ${enhancedName} (IAN: ${ian}, Page: ${check.pageId})`
                );
              }

              skippedDuplicateCount++;
              syncedItems.push({
                ticketId: detail.id,
                date: detail.date,
                storeName,
                ian,
                productName: enhancedName,
                price: item.unitPrice,
                totalAmount: detail.totalAmount,
                status: "skipped_duplicate",
              });
              continue;
            }

            if (!dryRun) {
              const pageId = await notionClient.createNonFoodEntry(
                detail,
                item,
                { pdfUploadId }
              );
              logger.info(
                `✨ Created Notion row for: "${enhancedName}" (${item.unitPrice} Ft, return: ${item.isReturn}) -> Page ID: ${pageId}`
              );
              newlySyncedCount++;
              syncedItems.push({
                ticketId: detail.id,
                date: detail.date,
                storeName,
                ian,
                productName: enhancedName,
                price: item.unitPrice,
                totalAmount: detail.totalAmount,
                notionPageId: pageId,
                status: item.isReturn ? "return" : "synced",
              });
            } else {
              logger.info(
                `[DryRun] Would sync item ${enhancedName} (IAN: ${ian}) to Notion.`
              );
              newlySyncedCount++;
              syncedItems.push({
                ticketId: detail.id,
                date: detail.date,
                storeName,
                ian,
                productName: enhancedName,
                price: item.unitPrice,
                totalAmount: detail.totalAmount,
                status: item.isReturn ? "return" : "synced",
              });
            }
          } else {
            syncedItems.push({
              ticketId: detail.id,
              date: detail.date,
              storeName,
              ian,
              productName: enhancedName,
              price: item.unitPrice,
              totalAmount: detail.totalAmount,
              status: "synced",
            });
          }
        }
      } catch (ticketError: unknown) {
        const message = ticketError instanceof Error ? ticketError.message : String(ticketError);
        logger.error(
          `Error processing ticket ${summary.id}:`,
          { error: message }
        );
      }
    }
  }

  const result: LidlSyncTaskResult = {
    totalTicketsInspected,
    totalNonFoodItemsFound,
    newlySyncedCount,
    skippedDuplicateCount,
    syncedItems,
  };

  logger.info("==================================================");
  logger.info("🎉 Lidl Sync Task Finished Successfully!", {
    totalTicketsInspected,
    totalNonFoodItemsFound,
    newlySyncedCount,
    skippedDuplicateCount,
  });
  logger.info("==================================================");

  return result;
}

export const syncLidlReceiptsTask = task({
  id: "lidl-receipts-sync",
  run: async (payload: LidlSyncInput = {}): Promise<LidlSyncTaskResult> => {
    return await syncLidlReceipts(payload);
  },
});

/**
 * Weekly Scheduled Task (every Monday at 08:00 AM UTC)
 */
export const weeklyLidlReceiptsSchedule = schedules.task({
  id: "weekly-lidl-receipts-schedule",
  cron: "0 8 * * 1",
  run: async () => {
    logger.info("⏰ Triggering weekly scheduled Lidl receipt sync...");
    return await syncLidlReceiptsTask.trigger({
      maxPages: 2,
    });
  },
});
