/* Shared data types. Field names match the tourist-pharmacy server (lib/card-types.ts `Card`). */

export type ProductKind = 'otc' | 'supplement';

/** One entry in "Recently viewed" (기획서2 S-8-1: product ID, names, kind, viewed time only). */
export interface RecentItem {
  itemSeq: string;
  nameEn: string;
  nameKo: string;
  kind: ProductKind;
  viewedAt: string; // ISO 8601
}

export type NewRecentItem = Omit<RecentItem, 'viewedAt'>;

export const KIND_LABEL: Record<ProductKind, string> = { otc: 'Medicine', supplement: 'Supplement' };

export const RECENT_MAX = 10;

/** getRecent() result. `readFailed` = device storage could not be read (list shown as empty, with a notice). */
export interface RecentResult {
  items: RecentItem[];
  readFailed: boolean;
}

/* ---------- Search results (계획_결과화면) ---------- */

/** One product row on the Results screen (기획서2 §5: names, company, dosage form, kind). */
export interface ProductSummary {
  itemSeq: string;
  nameEn: string;
  nameKo: string;
  kind: ProductKind;
  /** Manufacturer, English spelling (계획 D8). */
  company: string;
  /** Dosage form in English ("Ointment"). Missing for some products. */
  form?: string;
  /** checking = card held back for review (계획 D7, 기획서2 S-0-3). */
  status: 'ready' | 'checking';
}

/** GET /api/search result. `via` matches the server's SearchResult; the screen does not show it (계획 D6). */
export interface SearchResponse {
  query: string;
  via: 'korean' | 'alias' | 'guess' | 'none';
  items: ProductSummary[];
}

/** Search failure kinds (rule R08). offline/timeout → "No internet connection", quota/server → "Search isn't working". */
export type SearchErrorKind = 'offline' | 'timeout' | 'quota' | 'server';

export const MIN_QUERY = 2;
