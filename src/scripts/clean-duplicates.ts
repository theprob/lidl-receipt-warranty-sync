import { NotionSyncClient } from "../lib/notion-client.js";

interface NotionPageRecord {
  id: string;
  properties: Record<string, {
    rich_text?: Array<{ plain_text?: string }>;
    title?: Array<{ plain_text?: string }>;
  }>;
}

async function cleanDuplicates() {
  const apiKey = process.env.NOTION_API_KEY;
  const databaseId = process.env.NOTION_DATABASE_ID;

  if (!apiKey || !databaseId) {
    console.error("Missing Notion credentials in .env! (NOTION_API_KEY, NOTION_DATABASE_ID)");
    return;
  }

  const notionClient = new NotionSyncClient({ apiKey, databaseId });
  const notion = notionClient.notion;
  console.log("Scanning Notion database for duplicate rows...");

  const dataSourceId = await notionClient.resolveDataSourceId();
  const ds = (await notion.dataSources.retrieve({ data_source_id: dataSourceId })) as {
    properties?: Record<string, unknown>;
  };
  const propertyKeys = Object.keys(ds.properties || {});
  const names = {
    receiptId: propertyKeys.includes("Receipt ID") ? "Receipt ID" : "Nyugta azonosító",
    ian: propertyKeys.includes("Article no. / IAN") ? "Article no. / IAN" : "Cikkszám / IAN",
    title: propertyKeys.includes("Product name") ? "Product name" : "Termék neve",
    line: propertyKeys.includes("Receipt line") ? "Receipt line" : "Nyugta sor",
  };

  const res = await notion.dataSources.query({
    data_source_id: dataSourceId,
  });

  const pages = res.results as unknown as NotionPageRecord[];
  console.log(`Total rows found: ${pages.length}`);

  const groups = new Map<string, NotionPageRecord[]>();

  for (const page of pages) {
    const ticketId =
      page.properties[names.receiptId]?.rich_text?.[0]?.plain_text || "";
    const rawIan =
      page.properties[names.ian]?.rich_text?.[0]?.plain_text || "";
    const cleanIan = rawIan.replace(/^0+/, "");

    const line =
      page.properties[names.line]?.rich_text?.[0]?.plain_text || "";
    const key =
      ticketId && cleanIan
        ? `${ticketId}_${cleanIan}_${line}`
        : `unidentified_${page.id}`;

    const existingGroup = groups.get(key);
    if (!existingGroup) {
      groups.set(key, [page]);
    } else {
      existingGroup.push(page);
    }
  }

  let totalDuplicatesArchived = 0;

  for (const [key, pageList] of groups.entries()) {
    if (pageList.length > 1) {
      console.log(`\nDuplicate group detected for key '${key}' (${pageList.length} rows):`);

      // Keep the first (or most complete) page, archive the rest
      const [primary, ...duplicates] = pageList;
      const primaryTitle = primary.properties[names.title]?.title?.[0]?.plain_text;
      console.log(`  Keeping primary row: ${primary.id} (${primaryTitle})`);

      for (const dup of duplicates) {
        const dupTitle = dup.properties[names.title]?.title?.[0]?.plain_text;
        console.log(`  Archiving redundant duplicate: ${dup.id} (${dupTitle})...`);
        try {
          await notion.pages.update({
            page_id: dup.id,
            in_trash: true,
          });
          totalDuplicatesArchived++;
          console.log(`  ✅ Archived ${dup.id}`);
        } catch (e: unknown) {
          const message = e instanceof Error ? e.message : String(e);
          console.error(`  ❌ Failed to archive ${dup.id}:`, message);
        }
      }
    }
  }

  console.log(`\n🎉 Duplicate cleanup finished! Total redundant rows archived: ${totalDuplicatesArchived}`);
}

cleanDuplicates();
