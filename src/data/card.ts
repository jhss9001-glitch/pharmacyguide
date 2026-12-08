/* Product card data layer (기획서2 S-5-x, 계획_카드화면). Screens call only these.
 * Real data: GET {EXPO_PUBLIC_API_BASE}/api/card?itemSeq= on the tourist-pharmacy server (the app never calls MFDS or Gemini).
 * Dev only: `?mock=card-…` on web or EXPO_PUBLIC_MOCK_CASE=card-… answers from src/mocks/card.ts (see mockCase.ts). */
import { CARD_MOCK_ERROR, CARD_MOCK_FIXED, CARD_MOCK_MS, CARD_MOCK_SLOW_MS, lookupMockCard, type CardMockCase } from '@/mocks/card';
import { currentCardMockCase } from './mockCase';
import { abortError, wait } from './net';
import type { CardErrorKind, CardGroup, CardGroupKind, CardResult, OriginalSection, ProductCard, ProductKind } from './types';

/** Same as the server's maxDuration: the first request for a product translates it (계획 C11). */
export const CARD_TIMEOUT_MS = 60000;

export class CardError extends Error {
  readonly kind: CardErrorKind;
  constructor(kind: CardErrorKind) {
    super(`Card failed: ${kind}`);
    this.name = 'CardError';
    this.kind = kind;
  }
}

const GROUP_KINDS: readonly CardGroupKind[] = ['uses', 'directions', 'warning', 'doNot', 'notWith', 'askBefore', 'stop', 'other', 'storage', 'plain'];
const KINDS: readonly ProductKind[] = ['otc', 'supplement'];
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** One server group → CardGroup. A warning that is only a heading ("Do not use in the eyes.") has no items:
 * its heading becomes the item, so the screen shows it like any other warning (S-5-2: nothing left out). */
function toGroup(v: unknown): CardGroup | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const kind = GROUP_KINDS.includes(o.kind as CardGroupKind) ? (o.kind as CardGroupKind) : 'other';
  const titleEn = str(o.titleEn);
  const items = list(o.items)
    .map((i) => str((i as { en?: unknown } | null)?.en))
    .filter(Boolean)
    .map((en) => ({ en }));
  if (items.length) return { kind, titleEn, items };
  return titleEn ? { kind, titleEn: '', items: [{ en: titleEn }] } : null;
}

const groups = (v: unknown) => list(v).map(toGroup).filter((g): g is CardGroup => g !== null);

function toOriginal(v: unknown): OriginalSection | null {
  const o = (v ?? {}) as Record<string, unknown>;
  const title = str(o.title);
  const text = typeof o.text === 'string' ? o.text.trim() : '';
  return title && text ? { title, text } : null;
}

/** Checks the response shape; anything unexpected counts as a server problem. */
export function parseCardResponse(data: unknown, itemSeq: string): CardResult {
  if (!data || typeof data !== 'object') throw new CardError('server');
  const o = data as Record<string, unknown>;
  if (o.status === 'held') return { status: 'checking' };
  if (o.status !== 'ok') throw new CardError('server');

  const nameKo = str(o.nameKo);
  const card: ProductCard = {
    itemSeq: str(o.itemSeq) || itemSeq,
    kind: KINDS.includes(o.kind as ProductKind) ? (o.kind as ProductKind) : 'otc',
    nameEn: str(o.nameEn) || nameKo, // a few MFDS products have no English name
    nameKo,
    company: str(o.company),
    ingredients: str(o.ingredients),
    summary: str(o.summary) || null,
    directions: groups(o.directions),
    warnings: groups(o.warnings),
    uses: groups(o.uses),
    reviewed: o.reviewed === true,
    original: list(o.original).map(toOriginal).filter((s): s is OriginalSection => s !== null),
  };
  // A card without a name or directions must not be shown (the server holds those; this is a second guard).
  if (!card.nameEn || !card.directions.length) return { status: 'checking' };
  return { status: 'ok', card };
}

async function fromServer(itemSeq: string, signal?: AbortSignal): Promise<CardResult> {
  const base = process.env.EXPO_PUBLIC_API_BASE?.replace(/\/+$/, '');
  if (!base) throw new CardError('server'); // app misconfigured: no server address

  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, CARD_TIMEOUT_MS);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener('abort', onAbort);

  try {
    let res: Response;
    try {
      res = await fetch(`${base}/api/card?itemSeq=${encodeURIComponent(itemSeq)}`, { signal: ctrl.signal });
    } catch {
      if (signal?.aborted) throw abortError();
      throw new CardError(timedOut ? 'timeout' : 'offline');
    }
    // 404: no such product. 429 / 503: translation quota ran out or translation failed while making the card
    // (기획서2 §7 ③, 계획 C8). Other 5xx (MFDS down etc.) can pass on a retry, so they show Try again.
    if ([400, 404, 429, 503].includes(res.status)) return { status: 'checking' };
    if (!res.ok) throw new CardError('server');
    let data: unknown;
    try {
      data = await res.json();
    } catch {
      if (signal?.aborted) throw abortError();
      throw new CardError(timedOut ? 'timeout' : 'server');
    }
    return parseCardResponse(data, itemSeq);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

async function fromMock(mockCase: CardMockCase, itemSeq: string, signal?: AbortSignal): Promise<CardResult> {
  await wait(mockCase === 'card-slow' ? CARD_MOCK_SLOW_MS : CARD_MOCK_MS, signal);
  if (mockCase === 'card-checking') return { status: 'checking' };
  const errorKind = CARD_MOCK_ERROR[mockCase];
  if (errorKind) throw new CardError(errorKind);
  const card = CARD_MOCK_FIXED[mockCase] ?? lookupMockCard(itemSeq);
  return card ? { status: 'ok', card } : { status: 'checking' };
}

/**
 * The public card for one product, or `checking` when it is held back, missing, or could not be made (계획 C8).
 * Throws CardError (offline / timeout / server), or an AbortError when `signal` aborts.
 */
export async function getCard(itemSeq: string, signal?: AbortSignal): Promise<CardResult> {
  const mockCase = currentCardMockCase();
  return mockCase ? fromMock(mockCase, itemSeq, signal) : fromServer(itemSeq, signal);
}
