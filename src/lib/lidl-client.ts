import { LidlAuthHelper } from "./auth-helper.js";
import {
  LidlArticle,
  LidlReturnTicket,
  LidlStore,
  LidlTicketDetail,
  LidlTicketsListResponse,
} from "./types.js";

export interface LidlClientConfig {
  refreshToken?: string;
  cookie?: string;
  country?: string;
  languageCode?: string;
}

interface RawTicketResponse {
  ticket?: {
    id: string;
    date: string;
    totalAmount?: number;
    htmlPrintedReceipt?: string;
  };
  returnTickets?: LidlReturnTicket[];
}

function decodeHtmlEntities(str: string): string {
  if (!str) return "";
  return str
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

export class LidlClient {
  private refreshToken?: string;
  private accessToken?: string;
  private cookie?: string;
  private country: string;
  private languageCode: string;
  private baseUrl = "https://www.lidl.hu";

  constructor(config: LidlClientConfig) {
    this.refreshToken = config.refreshToken;
    this.cookie = config.cookie;
    this.country = config.country || "HU";
    this.languageCode = config.languageCode || "hu-HU";
  }

  async ensureValidToken(): Promise<void> {
    if (this.refreshToken && !this.accessToken) {
      const tokens = await LidlAuthHelper.refreshTokens(this.refreshToken);
      this.accessToken = tokens.access_token;
      if (tokens.refresh_token) {
        this.refreshToken = tokens.refresh_token;
      }
    }
  }

  private getHeaders(referrer?: string): Record<string, string> {
    const headers: Record<string, string> = {
      accept: "application/json",
      "accept-language": `${this.languageCode},hu;q=0.9,en;q=0.8`,
      "content-type": "application/json",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    };

    if (this.accessToken) {
      headers["Authorization"] = `Bearer ${this.accessToken}`;
      headers["Cookie"] = `authToken=${this.accessToken}; i18n_redirected=${this.country.toLowerCase()}_${this.country.toUpperCase()}`;
    } else if (this.cookie) {
      headers["Cookie"] = this.cookie;
    }

    if (referrer) {
      headers["referrer"] = referrer;
    }

    return headers;
  }

  /**
   * Extracts clean store number and full address from receipt HTML header
   */
  extractStoreFromHtml(html: string): LidlStore {
    let storeNum = "";
    let address = "";

    const line4Match = html.match(/id=["']header_line_4["'][^>]*>([\s\S]*?)<\/span>/i);
    if (line4Match) {
      const line4 = decodeHtmlEntities(line4Match[1]).trim();
      const numMatch = line4.match(/ÜZLET:\s*[_]?(\d+)/i);
      if (numMatch) {
        storeNum = numMatch[1];
      }
    }

    const line5Match = html.match(/id=["']header_line_5["'][^>]*>([\s\S]*?)<\/span>/i);
    if (line5Match) {
      address = decodeHtmlEntities(line5Match[1]).replace(/\s+/g, " ").trim();
    }

    const name = address
      ? `Lidl - ${address}`
      : storeNum
      ? `Lidl Üzlet ${storeNum}`
      : "Lidl Üzlet";

    return {
      id: storeNum || null,
      name,
      address: address || "Magyarország",
      postalCode: "",
      locality: "",
    };
  }

  async getTicketsList(page = 1): Promise<LidlTicketsListResponse> {
    await this.ensureValidToken();

    const url = `${this.baseUrl}/mre/api/v1/tickets?country=${this.country}&page=${page}`;
    let res = await fetch(url, {
      headers: this.getHeaders(
        `${this.baseUrl}/mre/purchase-history?client_id=HungaryRetailClient&country_code=${this.country.toLowerCase()}&language=${this.languageCode}&page=${page}`
      ),
    });

    if (res.status === 401 && this.refreshToken) {
      this.accessToken = undefined;
      await this.ensureValidToken();
      res = await fetch(url, {
        headers: this.getHeaders(
          `${this.baseUrl}/mre/purchase-history?client_id=HungaryRetailClient&country_code=${this.country.toLowerCase()}&language=${this.languageCode}&page=${page}`
        ),
      });
    }

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      throw new Error(
        `Failed to fetch Lidl tickets list (status ${res.status}): ${errorText}`
      );
    }

    return (await res.json()) as LidlTicketsListResponse;
  }

  async getTicketDetail(ticketId: string): Promise<LidlTicketDetail> {
    await this.ensureValidToken();

    const url = `${this.baseUrl}/mre/api/v1/tickets/${ticketId}?country=${this.country}&languageCode=${this.languageCode}`;
    let res = await fetch(url, {
      headers: this.getHeaders(
        `${this.baseUrl}/mre/purchase-detail?client_id=HungaryRetailClient&country_code=${this.country.toLowerCase()}&language=${this.languageCode}&t=${ticketId}`
      ),
    });

    if (res.status === 401 && this.refreshToken) {
      this.accessToken = undefined;
      await this.ensureValidToken();
      res = await fetch(url, {
        headers: this.getHeaders(
          `${this.baseUrl}/mre/purchase-detail?client_id=HungaryRetailClient&country_code=${this.country.toLowerCase()}&language=${this.languageCode}&t=${ticketId}`
        ),
      });
    }

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      throw new Error(
        `Failed to fetch Lidl ticket ${ticketId} (status ${res.status}): ${errorText}`
      );
    }

    const data = (await res.json()) as RawTicketResponse;
    const ticket = data.ticket;

    if (!ticket) {
      throw new Error(
        `Invalid ticket response for ${ticketId}: missing 'ticket' object`
      );
    }

    const rawHtml = ticket.htmlPrintedReceipt || "";
    const store = this.extractStoreFromHtml(rawHtml);
    const returnTickets = data.returnTickets || [];

    // Parse returned articles from return tickets
    const returnedItemIds = new Set<string>();
    for (const ret of returnTickets) {
      const retHtml = ret.htmlPrintedReceipt || "";
      const retArticles = this.parseReceiptArticles(retHtml);
      for (const ra of retArticles) {
        if (ra.artId) {
          returnedItemIds.add(ra.artId);
          returnedItemIds.add(ra.artId.replace(/^0+/, ""));
        }
        if (ra.ian) {
          returnedItemIds.add(ra.ian);
          returnedItemIds.add(ra.ian.replace(/^0+/, ""));
        }
      }
    }

    const articles = this.parseReceiptArticles(rawHtml);

    // Flag returned items
    for (const art of articles) {
      const cleanArtIan = art.ian ? art.ian.replace(/^0+/, "") : null;
      const cleanArtId = art.artId.replace(/^0+/, "");
      if (
        returnedItemIds.has(art.artId) ||
        returnedItemIds.has(cleanArtId) ||
        (art.ian && returnedItemIds.has(art.ian)) ||
        (cleanArtIan && returnedItemIds.has(cleanArtIan)) ||
        art.totalPrice < 0
      ) {
        art.isReturn = true;
      }
    }

    const nonFoodArticles = articles.filter((a) => a.isNonFood);

    return {
      id: ticket.id,
      date: ticket.date,
      totalAmount: ticket.totalAmount || 0,
      store,
      htmlPrintedReceipt: rawHtml,
      articles,
      nonFoodArticles,
      returnTickets,
    };
  }

  parseReceiptArticles(html: string): LidlArticle[] {
    const articles: LidlArticle[] = [];

    const matches = [
      ...html.matchAll(
        /<span[^>]*class=["']article["'][^>]*data-art-id=["']([^"']+)["'][^>]*data-unit-price=["']([^"']+)["'][^>]*data-tax-type=["']([^"']+)["'][^>]*data-art-description=["']([^"']+)["'][^>]*>(.*?)<\/span>/gi
      ),
    ];

    for (const m of matches) {
      const artId = m[1];
      const unitPriceStr = m[2].replace(",", ".").replace(/\s/g, "");
      const taxType = m[3];
      const rawDescription = decodeHtmlEntities(m[4]);
      const innerText = decodeHtmlEntities(m[5]).trim();

      const unitPrice = parseFloat(unitPriceStr) || 0;

      let ian: string | null = null;
      let cleanName = rawDescription;

      const ianInDescMatch = rawDescription.match(
        /(.+?)[\s']+(?:IAN[:\s]*)?0?(\d{5,7})\s*$/i
      );
      if (ianInDescMatch) {
        cleanName = ianInDescMatch[1].trim();
        ian = ianInDescMatch[2];
      } else if (/^0?[3456789]\d{5}$/.test(artId)) {
        ian = artId.replace(/^0+/, "");
      }

      const isNonFood =
        ian !== null &&
        parseInt(ian, 10) >= 100000 &&
        parseInt(ian, 10) <= 999999;

      // Price portion check only - do not check product name for hyphen
      const priceTextPortion = innerText.slice(rawDescription.length);
      const isReturn =
        unitPrice < 0 ||
        /-\s*\d+/.test(priceTextPortion) ||
        /data-art-quantity=["']-\d+/.test(m[0]);

      articles.push({
        artId,
        description: rawDescription,
        cleanName,
        unitPrice: Math.abs(unitPrice),
        quantity: 1,
        totalPrice: isReturn ? -Math.abs(unitPrice) : Math.abs(unitPrice),
        taxType,
        isNonFood,
        ian,
        isReturn,
      });
    }

    const uniqueArticles: LidlArticle[] = [];
    const seen = new Set<string>();

    for (const a of articles) {
      const key = `${a.artId}-${a.description}-${a.unitPrice}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueArticles.push(a);
      }
    }

    return uniqueArticles;
  }
}
