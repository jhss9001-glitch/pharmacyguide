/* "Recently viewed" data layer (기획서2 S-8-1). Screens call only these functions.
 * Stored on the device only (AsyncStorage): product ID, names, kind, viewed time. No server, no account.
 * Dev only: `?mock=<case>` on web or EXPO_PUBLIC_MOCK_CASE=<case> swaps in the mock list (see mockCase.ts). */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MOCK_RECENT, MOCK_SLOW_MS } from '@/mocks/recent';
import { currentMockCase } from './mockCase';
import { RECENT_MAX, type NewRecentItem, type ProductKind, type RecentItem, type RecentResult } from './types';

/** Versioned so a future shape change can migrate or drop old data. */
export const STORAGE_KEY = 'recent:v1';

const KINDS: readonly ProductKind[] = ['otc', 'supplement'];

/** Memory copy of the list after the first successful read (or after a write). */
let cache: RecentItem[] | null = null;
/** Writes run one after another so a fast add + remove can't overwrite each other. */
let writeChain: Promise<unknown> = Promise.resolve();

const sortNewest = (items: RecentItem[]) => [...items].sort((a, b) => b.viewedAt.localeCompare(a.viewedAt));

const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/** Keeps only the fields S-8-1 allows; returns null for anything that doesn't have the right shape (R09). */
function toItem(v: unknown): RecentItem | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (!isStr(o.itemSeq) || typeof o.nameEn !== 'string' || typeof o.nameKo !== 'string') return null;
  if (!KINDS.includes(o.kind as ProductKind)) return null;
  if (!isStr(o.viewedAt) || Number.isNaN(Date.parse(o.viewedAt))) return null;
  return { itemSeq: o.itemSeq, nameEn: o.nameEn, nameKo: o.nameKo, kind: o.kind as ProductKind, viewedAt: o.viewedAt };
}

/**
 * Parses the stored text. Missing value = empty list. Broken JSON or a non-array = read failure (shown on Home).
 * Single bad entries inside a good array are dropped quietly; duplicates keep the newest.
 */
export function parseStored(raw: string | null): RecentResult {
  if (raw == null) return { items: [], readFailed: false };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { items: [], readFailed: true };
  }
  if (!Array.isArray(data)) return { items: [], readFailed: true };
  const seen = new Set<string>();
  const items = sortNewest(data.map(toItem).filter((x): x is RecentItem => x !== null)).filter((x) => {
    if (seen.has(x.itemSeq)) return false;
    seen.add(x.itemSeq);
    return true;
  });
  return { items: items.slice(0, RECENT_MAX), readFailed: false };
}

async function readStorage(): Promise<RecentResult> {
  const mockCase = currentMockCase();
  if (mockCase) {
    if (mockCase === 'slow') await new Promise((r) => setTimeout(r, MOCK_SLOW_MS));
    if (mockCase === 'error') return { items: [], readFailed: true };
    return { items: sortNewest(MOCK_RECENT[mockCase]).slice(0, RECENT_MAX), readFailed: false };
  }
  try {
    return parseStored(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return { items: [], readFailed: true };
  }
}

/** Saves the list. A failed save keeps the in-memory list so the current session still works. */
function persist(items: RecentItem[]): Promise<void> {
  cache = items;
  if (currentMockCase()) return Promise.resolve(); // mock mode never touches the device storage
  const job = writeChain.then(() => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items))).catch(() => undefined);
  writeChain = job;
  return job;
}

/** Newest first, at most RECENT_MAX. Never throws: a failed read gives { items: [], readFailed: true }. */
export async function getRecent(): Promise<RecentResult> {
  if (cache) return { items: cache, readFailed: false };
  const result = await readStorage();
  if (!result.readFailed) cache = result.items;
  return result;
}

const current = async () => (await getRecent()).items;

/** Adds or moves the item to the top; drops the oldest beyond RECENT_MAX. */
export async function addRecent(item: NewRecentItem): Promise<RecentItem[]> {
  const entry: RecentItem = {
    itemSeq: item.itemSeq,
    nameEn: item.nameEn,
    nameKo: item.nameKo,
    kind: item.kind,
    viewedAt: new Date().toISOString(),
  };
  const next = [entry, ...(await current()).filter((r) => r.itemSeq !== item.itemSeq)].slice(0, RECENT_MAX);
  await persist(next);
  return next;
}

export async function removeRecent(itemSeq: string): Promise<RecentItem[]> {
  const next = (await current()).filter((r) => r.itemSeq !== itemSeq);
  await persist(next);
  return next;
}

/** Undo for removeRecent: puts the item back in its original place (by viewedAt). */
export async function restoreRecent(item: RecentItem): Promise<RecentItem[]> {
  const next = sortNewest([item, ...(await current()).filter((r) => r.itemSeq !== item.itemSeq)]).slice(0, RECENT_MAX);
  await persist(next);
  return next;
}

/** Test helper: forget the memory copy so the next read goes to storage again. */
export function resetRecentCacheForTests() {
  cache = null;
  writeChain = Promise.resolve();
}
