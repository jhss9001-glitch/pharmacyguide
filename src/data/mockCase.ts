/* Dev-only switch for mock cases: `?mock=empty` on web, or EXPO_PUBLIC_MOCK_CASE=empty.
 * Returns null (= real data) unless a case is asked for. Always null in production builds.
 * Recent list cases: normal, many, empty, error, slow. Search cases start with "search-", card cases with "card-", camera cases with "photo-". */
import { Platform } from 'react-native';
import { MOCK_CASES, type MockCase } from '@/mocks/recent';
import { CARD_MOCK_CASES, type CardMockCase } from '@/mocks/card';
import { PHOTO_MOCK_CASES, type PhotoMockCase } from '@/mocks/photo';
import { SEARCH_MOCK_CASES, type SearchMockCase } from '@/mocks/search';

function requestedCase(): string | null {
  if (!__DEV__) return null;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('mock');
    if (q) return q;
  }
  return process.env.EXPO_PUBLIC_MOCK_CASE ?? null;
}

const pick = <T extends string>(cases: readonly T[]): T | null => {
  const v = requestedCase();
  return v && (cases as readonly string[]).includes(v) ? (v as T) : null;
};

export const currentMockCase = (): MockCase | null => pick(MOCK_CASES);
export const currentSearchMockCase = (): SearchMockCase | null => pick(SEARCH_MOCK_CASES);
export const currentCardMockCase = (): CardMockCase | null => pick(CARD_MOCK_CASES);
export const currentPhotoMockCase = (): PhotoMockCase | null => pick(PHOTO_MOCK_CASES);
