/* Hands a photo search result to the Results screen, so the photo is not sent twice (계획_카메라 화면 연결).
 * Kept for a short time (not taken once): React may run the Results effect twice in development. */
import type { SearchResponse } from './types';

const KEEP_MS = 2 * 60 * 1000;
const cache = new Map<string, { at: number; data: SearchResponse }>();

export function putResult(query: string, data: SearchResponse) {
  cache.set(query, { at: Date.now(), data });
}

export function cachedResult(query: string): SearchResponse | undefined {
  const hit = cache.get(query);
  if (!hit) return undefined;
  if (Date.now() - hit.at > KEEP_MS) {
    cache.delete(query);
    return undefined;
  }
  return hit.data;
}
