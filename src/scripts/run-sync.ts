import { syncLidlReceipts } from "../trigger/lidl-receipts.js";

async function runSync() {
  console.log("Starting Lidl receipt sync (maxPages = 2)...");
  try {
    const result = await syncLidlReceipts({
      maxPages: 2,
      dryRun: false,
    });
    console.log("\n🎉 Sync finished successfully!");
    console.log("Summary:", {
      totalTicketsInspected: result.totalTicketsInspected,
      totalNonFoodItemsFound: result.totalNonFoodItemsFound,
      newlySyncedCount: result.newlySyncedCount,
      skippedDuplicateCount: result.skippedDuplicateCount,
    });
    console.log("Items details:");
    for (const item of result.syncedItems) {
      console.log(`- [${item.status}] ${item.productName} (IAN: ${item.ian}) - ${item.price} Ft`);
    }
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("Sync error:", message);
  }
}

runSync();
