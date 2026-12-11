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

/* ---------- Product card (계획_카드화면) ---------- */

/** One translated line. Back-translations and check details stay on the server (계획 C13). */
export interface CardItem {
  en: string;
}

export type CardGroupKind = 'uses' | 'directions' | 'warning' | 'doNot' | 'notWith' | 'askBefore' | 'stop' | 'other' | 'storage' | 'plain';

export interface CardGroup {
  kind: CardGroupKind;
  /** English heading from the label ("Do not use if"); '' when the label has none. */
  titleEn: string;
  items: CardItem[];
}

/** One part of the MFDS Korean original, shown as-is in the sheet (계획 C6). */
export interface OriginalSection {
  title: string;
  text: string;
}

/** GET /api/card result when the card is public (기획서2 §5 카드 구성). */
export interface ProductCard {
  itemSeq: string;
  kind: ProductKind;
  nameEn: string;
  nameKo: string;
  company: string;
  /** Main ingredients in English. */
  ingredients: string;
  /** One-line "what it's for" in English. */
  summary: string | null;
  directions: CardGroup[];
  /** Includes a 'storage' group, shown with the ingredients (계획 C5). */
  warnings: CardGroup[];
  uses: CardGroup[];
  /** false → "Auto-translated" badge (S-5-6). */
  reviewed: boolean;
  original: OriginalSection[];
}

/** checking = held back for review, missing, or could not be made (S-0-3, S-8-1, 계획 C8). */
export type CardResult = { status: 'ok'; card: ProductCard } | { status: 'checking' };

export type CardErrorKind = 'offline' | 'timeout' | 'quota' | 'server';

/** 기획서2 §3: source line by kind. */
export const SOURCE_LINE: Record<ProductKind, string> = {
  otc: 'Translated from the MFDS-approved label',
  supplement: 'Translated from the MFDS-registered label',
};
export const PERSONAL_NOTE = 'This may vary by person. Talk to a pharmacist or doctor before use.';

/* ---------- Photo search (계획_카메라) ---------- */

/** POST /api/photo-search: the name read from the package + the usual search result (계획 K1, K3). */
export interface PhotoSearchFound extends SearchResponse {
  status: 'ok';
  /** The product name Gemini read on the package (shown as the search term). */
  extracted: string;
}

/** `unreadable` = no product name could be read from the photo (Can't Read Photo). */
export type PhotoSearchResponse = PhotoSearchFound | { status: 'unreadable' };

/** Same kinds as search (rule R08): offline/timeout → No internet, quota/server → isn't working. */
export type PhotoErrorKind = SearchErrorKind;

/** Camera permission as the camera screen needs it (계획 K7). */
export type CameraAccess = 'checking' | 'undetermined' | 'granted' | 'denied';

/** Privacy policy (계획_개인정보 P5): the same JSON is served by the server's /privacy page. */
export type PolicyLang = 'en' | 'ko';

export interface PolicySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface PolicyDoc {
  title: string;
  effectiveLabel: string;
  intro: string[];
  sections: PolicySection[];
  contactHeading: string;
  contact: string[];
  /** Label of the button that switches to the other language, and its accessible name. */
  switchLabel: string;
  switchA11y: string;
}

export interface PrivacyPolicy {
  version: string;
  effectiveDate: string;
  languages: Record<PolicyLang, PolicyDoc>;
}
