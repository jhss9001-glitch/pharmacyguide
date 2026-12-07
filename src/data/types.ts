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
