/* Photo search data layer (기획서2 S-3-1, S-4-2 / 계획_카메라). The camera screen calls only these.
 * Real data: POST {EXPO_PUBLIC_API_BASE}/api/photo-search { image } — the server reads the name (Gemini) and searches.
 * The app never calls Gemini, and photos are not kept (계획 K5).
 * Dev only: `?mock=photo-…` on web or EXPO_PUBLIC_MOCK_CASE=photo-… answers from src/mocks/photo.ts. */
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { PHOTO_MOCK_ANSWER, PHOTO_MOCK_ERROR, PHOTO_MOCK_MS, PHOTO_MOCK_SLOW_MS, type PhotoMockCase } from '@/mocks/photo';
import { currentPhotoMockCase } from './mockCase';
import { abortError, wait } from './net';
import { putResult } from './resultCache';
import { parseSearchResponse } from './search';
import type { PhotoErrorKind, PhotoSearchResponse } from './types';

/** Reading the name can take up to 10 s (기획서2 S-4-2); allow time for the upload too (계획 K8). */
export const PHOTO_TIMEOUT_MS = 15000;
/** Longest side sent to the server, and JPEG quality (계획 K4). */
export const PHOTO_MAX_SIDE = 1280;
const JPEG_QUALITY = 0.7;

export class PhotoError extends Error {
  readonly kind: PhotoErrorKind;
  constructor(kind: PhotoErrorKind) {
    super(`Photo search failed: ${kind}`);
    this.name = 'PhotoError';
    this.kind = kind;
  }
}

/** A photo ready to send: small JPEG as base64. `uri` is the file to delete afterwards. */
export interface PreparedPhoto {
  base64: string;
  uri: string;
}

/** Shrinks the photo so its longest side is at most PHOTO_MAX_SIDE (계획 K4). */
export async function preparePhoto(uri: string): Promise<PreparedPhoto> {
  if (currentPhotoMockCase()) return { base64: 'mock', uri: '' };
  try {
    const original = await ImageManipulator.manipulate(uri).renderAsync();
    const { width, height } = original;
    const ctx = ImageManipulator.manipulate(uri);
    if (Math.max(width, height) > PHOTO_MAX_SIDE) ctx.resize(width >= height ? { width: PHOTO_MAX_SIDE } : { height: PHOTO_MAX_SIDE });
    const image = await ctx.renderAsync();
    const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY, base64: true });
    if (!saved.base64) throw new Error('No image data');
    discardPhoto(uri);
    return { base64: saved.base64, uri: saved.uri };
  } catch {
    throw new PhotoError('server');
  }
}

/** Deletes a photo file from the app cache (계획 K5). Web and mock photos have no file. Never throws. */
export function discardPhoto(uri: string) {
  if (!uri.startsWith('file:')) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // The cache folder is cleared by the system anyway
  }
}

/** Checks the response shape; anything unexpected counts as a server problem. */
export function parsePhotoResponse(data: unknown): PhotoSearchResponse {
  if (!data || typeof data !== 'object') throw new PhotoError('server');
  const o = data as { status?: unknown; extracted?: unknown };
  if (o.status === 'unreadable') return { status: 'unreadable' };
  const extracted = typeof o.extracted === 'string' ? o.extracted.trim() : '';
  if (o.status !== 'ok' || !extracted) throw new PhotoError('server');
  try {
    return { status: 'ok', extracted, ...parseSearchResponse(data, extracted) };
  } catch {
    throw new PhotoError('server');
  }
}

async function fromServer(base64: string, signal?: AbortSignal): Promise<PhotoSearchResponse> {
  const base = process.env.EXPO_PUBLIC_API_BASE?.replace(/\/+$/, '');
  if (!base) throw new PhotoError('server');

  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, PHOTO_TIMEOUT_MS);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener('abort', onAbort);

  try {
    let res: Response;
    try {
      res = await fetch(`${base}/api/photo-search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64 }),
        signal: ctrl.signal,
      });
    } catch {
      if (signal?.aborted) throw abortError();
      throw new PhotoError(timedOut ? 'timeout' : 'offline');
    }
    if (res.status === 429) throw new PhotoError('quota');
    if (!res.ok) throw new PhotoError('server');
    let data: unknown;
    try {
      data = await res.json();
    } catch {
      if (signal?.aborted) throw abortError();
      throw new PhotoError(timedOut ? 'timeout' : 'server');
    }
    return parsePhotoResponse(data);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

async function fromMock(mockCase: PhotoMockCase, signal?: AbortSignal): Promise<PhotoSearchResponse> {
  await wait(mockCase === 'photo-slow' ? PHOTO_MOCK_SLOW_MS : PHOTO_MOCK_MS, signal);
  const errorKind = PHOTO_MOCK_ERROR[mockCase];
  if (errorKind) throw new PhotoError(errorKind);
  return PHOTO_MOCK_ANSWER[mockCase] ?? (PHOTO_MOCK_ANSWER['photo-many'] as PhotoSearchResponse);
}

/**
 * Sends the photo, gets the name read from it and the search result for that name.
 * A found result is also handed to the Results screen (no second search).
 * Throws PhotoError (offline / timeout / quota / server), or an AbortError when `signal` aborts.
 */
export async function searchByPhoto(photo: PreparedPhoto, signal?: AbortSignal): Promise<PhotoSearchResponse> {
  const mockCase = currentPhotoMockCase();
  const result = mockCase ? await fromMock(mockCase, signal) : await fromServer(photo.base64, signal);
  if (result.status === 'ok') putResult(result.extracted, { query: result.query, via: result.via, items: result.items });
  return result;
}
