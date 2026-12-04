export interface LidlTicketSummary {
  id: string;
  date: string;
  totalAmount: number;
  articlesCount: number;
  store: string;
  isHtml: boolean;
}

export interface LidlTicketsListResponse {
  page: number;
  size: number;
  totalCount: number;
  items: LidlTicketSummary[];
}

export interface LidlStore {
  id: string | null;
  name: string;
  address: string;
  postalCode: string;
  locality: string;
}

export interface LidlArticle {
  artId: string;
  description: string;
  cleanName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  taxType: string;
  isNonFood: boolean;
  ian: string | null;
  isReturn?: boolean;
}

export interface LidlReturnTicket {
  id?: string;
  date?: string;
  htmlPrintedReceipt?: string;
  [key: string]: unknown;
}

export interface LidlTicketDetail {
  id: string;
  date: string;
  totalAmount: number;
  store: LidlStore;
  htmlPrintedReceipt: string;
  articles: LidlArticle[];
  nonFoodArticles: LidlArticle[];
  returnTickets: LidlReturnTicket[];
}

export interface SyncResultItem {
  ticketId: string;
  date: string;
  storeName: string;
  ian: string;
  productName: string;
  price: number;
  totalAmount: number;
  notionPageId?: string;
  status: "synced" | "skipped_duplicate" | "return" | "error";
  error?: string;
}

export interface LidlSyncTaskResult {
  totalTicketsInspected: number;
  totalNonFoodItemsFound: number;
  newlySyncedCount: number;
  skippedDuplicateCount: number;
  syncedItems: SyncResultItem[];
}
