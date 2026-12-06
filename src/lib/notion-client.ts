import { Client } from "@notionhq/client";
import { LidlArticle, LidlTicketDetail } from "./types.js";
import {
  calculateWarranty,
  enhanceProductName,
  formatStoreName,
  getProductBrand,
  getProductEmoji,
  getProductLinks,
} from "./product-helper.js";

export interface NotionSyncConfig {
  apiKey: string;
  databaseId: string;
}

export interface NotionRowMatch {
  pageId: string;
  title?: string;
  line?: string;
  currentStatus?: string;
  currentEmoji?: string;
  brand?: string;
  hasPdf?: boolean;
  hasWarrantyDuration?: boolean;
  hasDateRange?: boolean;
}

export interface NotionItemCheckResult {
  exists: boolean;
  pageId?: string;
  currentStatus?: string;
  hasPdf?: boolean;
  hasWarrantyDuration?: boolean;
  hasDateRange?: boolean;
  currentTitle?: string;
  currentEmoji?: string;
  currentLine?: string;
  currentBrand?: string;
  matches?: NotionRowMatch[];
}
export interface CreateEntryOptions {
  pdfUploadId?: string | null;
  pdfUrl?: string | null;
}

interface NotionPagePropertyText {
  plain_text?: string;
}

interface NotionPageProperty {
  rich_text?: NotionPagePropertyText[];
  title?: NotionPagePropertyText[];
  formula?: { string?: string };
  select?: { name?: string };
  files?: unknown[];
  number?: number;
  date?: { start?: string; end?: string | null };
}

interface NotionPageRecord {
  id: string;
  icon?: { emoji?: string } | null;
  properties?: Record<string, NotionPageProperty>;
}

const SCHEMA_EN: Record<string, string> = {
  "Termék neve": "Product name",
  "Márka": "Brand",
  "Státusz": "Status",
  "Cikkszám / IAN": "Article no. / IAN",
  "Garancia időtartama": "Warranty period",
  "Vásárlás dátuma": "Purchase date",
  "Vételár": "Unit price",
  "Nyugta végösszeg": "Receipt total",
  "Üzlet": "Store",
  "Üzlet címe & Térkép": "Store address & map",
  "Eredeti Nyugta (PDF)": "Original receipt (PDF)",
  "Nyugta azonosító": "Receipt ID",
  "Nyugta sor": "Receipt line",
  "Google Keresés": "Google search",
  "Visszáru": "Return",
  "Garanciális ügyintézés": "Warranty handling",
};

const SCHEMA_TEXTS = {
  hu: {
    active: "🛡️ Aktív garancia",
    expired: "❌ Lejárt garancia",
    returned: "🔄 Visszáru",
    unknownBrand: "Egyéb",
  },
  en: {
    active: "🛡️ Active warranty",
    expired: "❌ Warranty expired",
    returned: "🔄 Returned",
    unknownBrand: "Other",
  },
};

export class NotionSyncClient {
  public notion: Client;
  private databaseId: string;
  private dataSourceId: string | null = null;
  private schemaVerified = false;
  private warrantyDurationType: "number" | "select" = "number";
  private lang: "hu" | "en" =
    (process.env.NOTION_SCHEMA_LANG || "").toLowerCase() === "en" ? "en" : "hu";
  private forceLang = ["en", "hu"].includes(
    (process.env.NOTION_SCHEMA_LANG || "").toLowerCase()
  );

  private p(name: string): string {
    return this.lang === "en" ? SCHEMA_EN[name] ?? name : name;
  }

  private get tx() {
    return SCHEMA_TEXTS[this.lang];
  }

  brandFor(productName: string): string {
    return getProductBrand(productName, this.tx.unknownBrand);
  }

  constructor(config: NotionSyncConfig) {
    this.notion = new Client({
      auth: config.apiKey,
      notionVersion: "2026-03-11",
    });
    this.databaseId = config.databaseId;
  }

  /**
   * Resolves and caches the primary data_source_id for the configured database container.
   */
  async resolveDataSourceId(): Promise<string> {
    if (this.dataSourceId) return this.dataSourceId;

    const db = await this.notion.databases.retrieve({
      database_id: this.databaseId,
    });
    const dataSources = "data_sources" in db ? db.data_sources : undefined;
    const firstId = dataSources?.[0]?.id;
    if (!firstId) {
      throw new Error(
        `No data source found on Notion database ${this.databaseId}`
      );
    }

    this.dataSourceId = firstId;
    return firstId;
  }

  /**
   * Uploads a file directly to Notion's native managed file storage
   */
  async uploadFileToNotion(
    fileBytes: Buffer | Uint8Array,
    filename: string,
    contentType = "application/pdf"
  ): Promise<string | null> {
    try {
      const fileUpload = await this.notion.fileUploads.create({
        mode: "single_part",
        filename,
        content_type: contentType,
      });

      await this.notion.fileUploads.send({
        file_upload_id: fileUpload.id,
        file: {
          filename,
          data: new Blob([Buffer.from(fileBytes)], { type: contentType }),
        },
      });

      return fileUpload.id;
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.warn("Notion direct file upload warning:", message);
      return null;
    }
  }

  /**
   * Ensures the Notion database has all required properties/columns.
   * Configures real-time Formula for Státusz and removes redundant columns.
   */
  async ensureDatabaseSchema(): Promise<void> {
    if (this.schemaVerified) return;

    try {
      const dataSourceId = await this.resolveDataSourceId();
      const ds = (await this.notion.dataSources.retrieve({
        data_source_id: dataSourceId,
      })) as { properties?: Record<string, { type?: string; name?: string }> };

      const existingProperties = ds.properties || {};
      const propertiesToUpdate: Record<string, unknown> = {};

      if (!this.forceLang) {
        const keys = Object.keys(existingProperties);
        this.lang = ["Product name", "Brand", "Status", "Purchase date", "Receipt ID"].some((k) =>
          keys.includes(k)
        )
          ? "en"
          : "hu";
      }

      const titlePropKey = Object.keys(existingProperties).find(
        (k) => existingProperties[k].type === "title"
      );

      if (titlePropKey && titlePropKey !== this.p("Termék neve")) {
        propertiesToUpdate[titlePropKey] = { name: this.p("Termék neve") };
      }

      if (!existingProperties[this.p("Cikkszám / IAN")]) {
        propertiesToUpdate[this.p("Cikkszám / IAN")] = { rich_text: {} };
      }
      if (!existingProperties[this.p("Eredeti Nyugta (PDF)")]) {
        propertiesToUpdate[this.p("Eredeti Nyugta (PDF)")] = { files: {} };
      }
      if (!existingProperties[this.p("Vásárlás dátuma")]) {
        propertiesToUpdate[this.p("Vásárlás dátuma")] = { date: {} };
      }
      if (!existingProperties[this.p("Visszáru")]) {
        propertiesToUpdate[this.p("Visszáru")] = { checkbox: {} };
      }

      // Remove redundant "Garancia lejárata" column
      if (existingProperties[this.p("Garancia lejárata")]) {
        propertiesToUpdate[this.p("Garancia lejárata")] = null;
      }
      // Remove unused columns
      if (existingProperties[this.p("Termék képe")]) {
        propertiesToUpdate[this.p("Termék képe")] = null;
      }
      if (existingProperties[this.p("Lidl Service")]) {
        propertiesToUpdate[this.p("Lidl Service")] = null;
      }

      if (!existingProperties[this.p("Vételár")]) {
        propertiesToUpdate[this.p("Vételár")] = {
          number: { format: "forint" },
        };
      }
      if (!existingProperties[this.p("Nyugta végösszeg")]) {
        propertiesToUpdate[this.p("Nyugta végösszeg")] = {
          number: { format: "forint" },
        };
      }
      if (!existingProperties[this.p("Üzlet")]) {
        propertiesToUpdate[this.p("Üzlet")] = { select: {} };
      }
      if (!existingProperties[this.p("Üzlet címe & Térkép")]) {
        propertiesToUpdate[this.p("Üzlet címe & Térkép")] = { url: {} };
      }
      if (!existingProperties[this.p("Nyugta azonosító")]) {
        propertiesToUpdate[this.p("Nyugta azonosító")] = { rich_text: {} };
      }
      if (!existingProperties[this.p("Nyugta sor")]) {
        propertiesToUpdate[this.p("Nyugta sor")] = { rich_text: {} };
      }
      if (!existingProperties[this.p("Márka")]) {
        propertiesToUpdate[this.p("Márka")] = {
          select: {
            options: [
              { name: "PARKSIDE", color: "blue" },
              { name: "LIVARNO", color: "purple" },
              { name: "CRIVIT", color: "green" },
              { name: "SILVERCREST", color: "orange" },
              { name: "ERNESTO", color: "yellow" },
              { name: "ZOOFARI", color: "pink" },
              { name: "LIVERGY", color: "brown" },
              { name: "ESMARA", color: "red" },
              { name: "TRONIC", color: "gray" },
              { name: "AURIOL", color: "default" },
              { name: "ULTIMATE SPEED", color: "blue" },
              { name: "W5", color: "green" },
              { name: "AQUAPUR", color: "blue" },
              { name: "BAUFIX", color: "orange" },
              { name: "GRILLMEISTER", color: "red" },
              { name: "TOPMOVE", color: "brown" },
              { name: "NERF", color: "gray" },
              { name: "WD-40", color: "green" },
              { name: "3M", color: "yellow" },
              { name: "DISNEY STITCH", color: "purple" },
              { name: "MAX & MILA", color: "pink" },
              { name: "LIDL", color: "default" },
              { name: this.tx.unknownBrand, color: "gray" },
            ],
          },
        };
      }
      if (!existingProperties[this.p("Google Keresés")]) {
        propertiesToUpdate[this.p("Google Keresés")] = { url: {} };
      }
      if (existingProperties[this.p("Garancia időtartama")]) {
        this.warrantyDurationType =
          existingProperties[this.p("Garancia időtartama")].type === "select" ? "select" : "number";
      } else {
        this.warrantyDurationType = "number";
        propertiesToUpdate[this.p("Garancia időtartama")] = {
          number: { format: "number" },
        };
      }

      if (!existingProperties[this.p("Garanciális ügyintézés")]) {
        propertiesToUpdate[this.p("Garanciális ügyintézés")] = {
          select: {
            options: this.lang === "en"
              ? [
                  { name: "💰 Refunded under warranty", color: "green" },
                  { name: "🔧 Warranty replacement / in progress", color: "yellow" },
                  { name: "📦 Sold / gifted", color: "purple" },
                  { name: "🗑️ Scrapped", color: "gray" },
                ]
              : [
                  { name: "💰 Garanciában visszatérített", color: "green" },
                  { name: "🔧 Garanciális csere / ügyintézés alatt", color: "yellow" },
                  { name: "📦 Eladva / Elajándékozva", color: "purple" },
                  { name: "🗑️ Selejtezve", color: "gray" },
                ],
          },
        };
      }

      // Status formula with Formula 2.0 colors and dateAdd calculation
      const handling = this.p("Garanciális ügyintézés");
      const returned = this.p("Visszáru");
      const purchaseDate = this.p("Vásárlás dátuma");
      const warrantyPeriod = this.p("Garancia időtartama");
      propertiesToUpdate[this.p("Státusz")] = {
        formula: {
          expression: `if(!empty(prop("${handling}")), prop("${handling}").style("purple_background"), if(prop("${returned}"), "${this.tx.returned}".style("orange_background"), if(now() > dateAdd(prop("${purchaseDate}"), prop("${warrantyPeriod}"), "years"), "${this.tx.expired}".style("red_background"), "${this.tx.active}".style("green_background"))))`,
        },
      };

      if (Object.keys(propertiesToUpdate).length > 0) {
        console.log(
          "Configuring Notion database columns:",
          Object.keys(propertiesToUpdate)
        );
        await this.notion.dataSources.update({
          data_source_id: dataSourceId,
          icon: { type: "emoji", emoji: "🛡️" },
          properties: propertiesToUpdate as unknown as Parameters<typeof this.notion.dataSources.update>[0]["properties"],
        });
      }

      this.schemaVerified = true;
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.warn("Could not auto-verify database schema:", message);
    }
  }

  /**
   * Checks whether a specific non-food item from a receipt is already recorded in Notion.
   * When `line` (the raw POS description) is given, only a row with the same stored
   * receipt line counts as an exact match; all IAN matches are returned for fallback.
   */
  async checkItemExists(
    ticketId: string,
    ian: string,
    line?: string
  ): Promise<NotionItemCheckResult> {
    await this.ensureDatabaseSchema();

    const cleanIan = (ian || "").replace(/^0+/, "");
    const rawIan = ian || "";

    try {
      const dataSourceId = await this.resolveDataSourceId();
      const response = await this.notion.dataSources.query({
        data_source_id: dataSourceId,
        filter: {
          property: this.p("Nyugta azonosító"),
          rich_text: {
            contains: ticketId,
          },
        },
      });

      const matches: NotionRowMatch[] = [];

      for (const page of response.results as unknown as NotionPageRecord[]) {
        const pageIan = (
          page.properties?.[this.p("Cikkszám / IAN")]?.rich_text?.[0]?.plain_text || ""
        ).replace(/^0+/, "");

        if (pageIan !== cleanIan && pageIan !== rawIan) continue;

        const statusVal =
          page.properties?.[this.p("Státusz")]?.formula?.string ||
          page.properties?.[this.p("Státusz")]?.select?.name;
        const hasPdf = (page.properties?.[this.p("Eredeti Nyugta (PDF)")]?.files?.length ?? 0) > 0;
        const warrantyProp = page.properties?.[this.p("Garancia időtartama")];
        const hasWarrantyDuration =
          warrantyProp?.number != null || !!warrantyProp?.select?.name;
        const currentTitle = page.properties?.[this.p("Termék neve")]?.title?.[0]?.plain_text;
        const hasDateRange = page.properties?.[this.p("Vásárlás dátuma")]?.date?.end != null;
        const currentEmoji = page.icon?.emoji;
        const rowLine = page.properties?.[this.p("Nyugta sor")]?.rich_text?.[0]?.plain_text;
        const rowBrand = page.properties?.[this.p("Márka")]?.select?.name;

        matches.push({
          pageId: page.id,
          title: currentTitle,
          line: rowLine,
          brand: rowBrand,
          currentStatus: statusVal,
          currentEmoji,
          hasPdf,
          hasWarrantyDuration,
          hasDateRange,
        });
      }

      const exact = line ? matches.find((m) => m.line === line) : undefined;
      if (exact) {
        return {
          exists: true,
          pageId: exact.pageId,
          currentStatus: exact.currentStatus,
          currentTitle: exact.title,
          currentEmoji: exact.currentEmoji,
          currentLine: exact.line,
          currentBrand: exact.brand,
          hasPdf: exact.hasPdf,
          hasWarrantyDuration: exact.hasWarrantyDuration,
          hasDateRange: exact.hasDateRange,
          matches,
        };
      }

      return { exists: false, matches };
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      console.warn("Notion duplicate check query warning:", message);
      return { exists: false };
    }
  }

  private buildPdfFileObject(
    ticketId: string,
    options?: CreateEntryOptions
  ): Record<string, unknown> | null {
    if (options?.pdfUploadId) {
      return {
        type: "file_upload",
        file_upload: {
          id: options.pdfUploadId,
        },
      };
    }
    if (options?.pdfUrl) {
      return {
        name: `lidl-nyugta-${ticketId}.pdf`,
        type: "external",
        external: {
          url: options.pdfUrl,
        },
      };
    }
    return null;
  }

  private buildWarrantyDurationProperty(warrantyYears: number): Record<string, unknown> {
    if (this.warrantyDurationType === "select") {
      return { select: { name: `${warrantyYears} ${this.lang === "en" ? "years" : "év"}` } };
    }
    return { number: warrantyYears };
  }

  /**
   * Creates a new Notion database entry strictly as properties without page body clutter
   */
  async createNonFoodEntry(
    ticket: LidlTicketDetail,
    item: LidlArticle,
    options?: CreateEntryOptions
  ): Promise<string> {
    await this.ensureDatabaseSchema();

    const enhancedName = enhanceProductName(item.cleanName, item.ian);
    const purchaseDate = ticket.date.split("T")[0];
    const warranty = calculateWarranty(purchaseDate, enhancedName);
    const links = getProductLinks(item.ian);

    const cleanStoreName = formatStoreName(ticket.store.name || "Lidl Üzlet");
    const storeAddress = ticket.store.address || ticket.store.name;
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Lidl " + storeAddress)}`;

    const properties: Record<string, unknown> = {
      "Termék neve": {
        title: [
          {
            text: {
              content: enhancedName,
            },
          },
        ],
      },
      "Cikkszám / IAN": {
        rich_text: [
          {
            text: {
              content: (item.ian || item.artId || "").replace(/^0+/, ""),
            },
          },
        ],
      },
      "Nyugta sor": {
        rich_text: [
          {
            text: {
              content: item.description || item.cleanName || "",
            },
          },
        ],
      },
      "Márka": {
        select: {
          name: this.brandFor(enhancedName),
        },
      },
      "Vásárlás dátuma": {
        date: {
          start: purchaseDate,
        },
      },
      "Garancia időtartama": this.buildWarrantyDurationProperty(warranty.warrantyYears),
      "Visszáru": {
        checkbox: !!item.isReturn,
      },
      Vételár: {
        number: item.unitPrice,
      },
      "Nyugta végösszeg": {
        number:
          ticket.totalAmount ||
          ticket.articles.reduce(
            (sum: number, a: LidlArticle) => sum + a.unitPrice,
            0
          ),
      },
      Üzlet: {
        select: {
          name: cleanStoreName.slice(0, 100),
        },
      },
      "Üzlet címe & Térkép": {
        url: mapUrl,
      },
      "Nyugta azonosító": {
        rich_text: [
          {
            text: {
              content: ticket.id,
            },
          },
        ],
      },
      "Google Keresés": {
        url: links.googleSearchUrl,
      },
    };

    // Attach Authentic Receipt PDF as database property
    const pdfFileObj = this.buildPdfFileObject(ticket.id, options);
    if (pdfFileObj) {
      properties["Eredeti Nyugta (PDF)"] = {
        files: [pdfFileObj],
      };
    }

    // Keep page body completely clean (no children blocks)
    const dataSourceId = await this.resolveDataSourceId();
    const pageEmoji = getProductEmoji(enhancedName, item.isReturn);
    const pageParams = {
      parent: { data_source_id: dataSourceId },
      icon: { type: "emoji", emoji: pageEmoji } as Parameters<typeof this.notion.pages.create>[0]["icon"],
      properties: Object.fromEntries(Object.entries(properties).map(([k, v]) => [this.p(k), v])) as unknown as Parameters<typeof this.notion.pages.create>[0]["properties"],
    };
    const res = await this.notion.pages.create(pageParams);
    return res.id;
  }

  /**
   * Updates an existing entry in Notion strictly as properties
   */
  async updateEntryWithMedia(
    pageId: string,
    ticket: LidlTicketDetail,
    item: LidlArticle,
    options?: CreateEntryOptions
  ): Promise<void> {
    await this.ensureDatabaseSchema();
    const enhancedName = enhanceProductName(item.cleanName, item.ian);
    const purchaseDate = ticket.date.split("T")[0];
    const warranty = calculateWarranty(purchaseDate, enhancedName);
    const cleanStoreName = formatStoreName(ticket.store.name || "Lidl Üzlet");
    const storeAddress = ticket.store.address || ticket.store.name;
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Lidl " + storeAddress)}`;
    const links = getProductLinks(item.ian);

    const properties: Record<string, unknown> = {
      "Termék neve": {
        title: [
          {
            text: {
              content: enhancedName,
            },
          },
        ],
      },
      "Cikkszám / IAN": {
        rich_text: [
          {
            text: {
              content: (item.ian || item.artId || "").replace(/^0+/, ""),
            },
          },
        ],
      },
      "Nyugta sor": {
        rich_text: [
          {
            text: {
              content: item.description || item.cleanName || "",
            },
          },
        ],
      },
      "Márka": {
        select: {
          name: this.brandFor(enhancedName),
        },
      },
      "Vásárlás dátuma": {
        date: {
          start: purchaseDate,
        },
      },
      "Garancia időtartama": this.buildWarrantyDurationProperty(warranty.warrantyYears),
      "Visszáru": {
        checkbox: !!item.isReturn,
      },
      Vételár: {
        number: item.unitPrice,
      },
      "Nyugta végösszeg": {
        number:
          ticket.totalAmount ||
          ticket.articles.reduce(
            (sum: number, a: LidlArticle) => sum + a.unitPrice,
            0
          ),
      },
      Üzlet: {
        select: {
          name: cleanStoreName.slice(0, 100),
        },
      },
      "Üzlet címe & Térkép": {
        url: mapUrl,
      },
      "Nyugta azonosító": {
        rich_text: [
          {
            text: {
              content: ticket.id,
            },
          },
        ],
      },
      "Google Keresés": {
        url: links.googleSearchUrl,
      },
    };

    const pdfFileObj = this.buildPdfFileObject(ticket.id, options);
    if (pdfFileObj) {
      properties["Eredeti Nyugta (PDF)"] = {
        files: [pdfFileObj],
      };
    }
    const pageEmoji = getProductEmoji(enhancedName, item.isReturn);
    await this.notion.pages.update({
      page_id: pageId,
      icon: { type: "emoji", emoji: pageEmoji } as Parameters<typeof this.notion.pages.update>[0]["icon"],
      properties: Object.fromEntries(Object.entries(properties).map(([k, v]) => [this.p(k), v])) as unknown as Parameters<typeof this.notion.pages.update>[0]["properties"],
      cover: null,
    });
  }

  /**
   * Updates an existing entry's return status if needed
   */
  async updateWarrantyStatusIfNeeded(
    pageId: string,
    _purchaseDateStr: string,
    _productName: string,
    _currentStatus?: string,
    isReturn?: boolean
  ): Promise<boolean> {
    if (isReturn) {
      await this.notion.pages.update({
        page_id: pageId,
        properties: {
          [this.p("Visszáru")]: {
            checkbox: true,
          },
        },
      });
      return true;
    }
    return false;
  }
}
