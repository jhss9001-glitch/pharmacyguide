/* Product search data layer (기획서2 S-4-1, 계획_결과화면). Screens call only these.
 * Real data: GET {EXPO_PUBLIC_API_BASE}/api/search?q= on the tourist-pharmacy server (the app never calls MFDS or Gemini).
 * Dev only: `?mock=search-…` on web or EXPO_PUBLIC_MOCK_CASE=search-… answers from src/mocks/search.ts (see mockCase.ts). */
import { lookupMock, SEARCH_MOCK_ERROR, SEARCH_MOCK_ITEMS, SEARCH_MOCK_MS, SEARCH_MOCK_SLOW_MS, type SearchMockCase } from '@/mocks/search';
import { currentSearchMockCase } from './mockCase';
import { MIN_QUERY, type ProductKind, type ProductSummary, type SearchErrorKind, type SearchResponse } from './types';

/** Give up after this long and show "No internet connection" (계획 D10, rule R08). */
export const SEARCH_TIMEOUT_MS = 15000;

export class SearchError extends Error {
  readonly kind: SearchErrorKind;
  constructor(kind: SearchErrorKind) {
    super(`Search failed: ${kind}`);
    this.name = 'SearchError';
    this.kind = kind;
  }
}

const abortError = () => Object.assign(new Error('Aborted'), { name: 'AbortError' });

/** Waits `ms`, or rejects early with an AbortError when the screen goes away. */
const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const id = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(id);
      reject(abortError());
    });
  });

const KINDS: readonly ProductKind[] = ['otc', 'supplement'];
const VIAS: readonly SearchResponse['via'][] = ['korean', 'alias', 'guess', 'none'];
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** One server item → ProductSummary, or null if it lacks an ID or any name. */
function toSummary(v: unknown): ProductSummary | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const itemSeq = str(o.itemSeq);
  const nameKo = str(o.nameKo);
  const nameEn = str(o.nameEn) || nameKo; // a few MFDS products have no English name
  if (!itemSeq || !nameEn) return null;
  const form = str(o.form);
  return {
    itemSeq,
    nameEn,
    nameKo,
    kind: KINDS.includes(o.kind as ProductKind) ? (o.kind as ProductKind) : 'otc',
    company: str(o.company),
    ...(form ? { form } : {}),
    status: o.status === 'checking' ? 'checking' : 'ready',
  };
}

/** Checks the response shape; anything unexpected counts as a server problem. */
export function parseSearchResponse(data: unknown, query: string): SearchResponse {
  if (!data || typeof data !== 'object' || !Array.isArray((data as { items?: unknown }).items)) throw new SearchError('server');
  const o = data as { items: unknown[]; via?: unknown };
  const seen = new Set<string>();
  const items = o.items
    .map(toSummary)
    .filter((x): x is ProductSummary => x !== null && !seen.has(x.itemSeq) && !!seen.add(x.itemSeq));
  return { query, via: VIAS.includes(o.via as SearchResponse['via']) ? (o.via as SearchResponse['via']) : 'none', items };
}

async function fromServer(query: string, signal?: AbortSignal): Promise<SearchResponse> {
  const base = process.env.EXPO_PUBLIC_API_BASE?.replace(/\/+$/, '');
  if (!base) throw new SearchError('server'); // app misconfigured: no server address

  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, SEARCH_TIMEOUT_MS);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener('abort', onAbort);

  try {
    let res: Response;
    try {
      res = await fetch(`${base}/api/search?q=${encodeURIComponent(query)}`, { signal: ctrl.signal });
    } catch {
      if (signal?.aborted) throw abortError();
      throw new SearchError(timedOut ? 'timeout' : 'offline');
    }
    if (res.status === 429) throw new SearchError('quota');
    if (!res.ok) throw new SearchError('server');
    let data: unknown;
    try {
      data = await res.json();
    } catch {
      if (signal?.aborted) throw abortError();
      throw new SearchError(timedOut ? 'timeout' : 'server');
    }
    return parseSearchResponse(data, query);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

async function fromMock(mockCase: SearchMockCase, query: string, signal?: AbortSignal): Promise<SearchResponse> {
  await wait(mockCase === 'search-slow' ? SEARCH_MOCK_SLOW_MS : SEARCH_MOCK_MS, signal);
  const errorKind = SEARCH_MOCK_ERROR[mockCase];
  if (errorKind) throw new SearchError(errorKind);
  const items = SEARCH_MOCK_ITEMS[mockCase] ?? lookupMock(query);
  return { query, via: /[가-힣]/.test(query) ? 'korean' : items.length ? 'alias' : 'none', items };
}

/**
 * Searches by English name, Korean name or nickname. Results come in the server's order (계획 D11).
 * Throws SearchError (offline / timeout / quota / server), or an AbortError when `signal` aborts.
 * Queries shorter than 2 letters return no items without calling the server.
 */
export async function searchProducts(q: string, signal?: AbortSignal): Promise<SearchResponse> {
  const query = q.trim();
  if (query.length < MIN_QUERY) return { query, via: 'none', items: [] };
  const mockCase = currentSearchMockCase();
  return mockCase ? fromMock(mockCase, query, signal) : fromServer(query, signal);
}
