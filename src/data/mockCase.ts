/* Dev-only switch for mock cases: `?mock=empty` on web, or EXPO_PUBLIC_MOCK_CASE=empty.
 * Returns null (= real data) unless a case is asked for. Always null in production builds.
 * Recent list cases: normal, many, empty, error, slow. Search cases start with "search-". */
import { Platform } from 'react-native';
import { MOCK_CASES, type MockCase } from '@/mocks/recent';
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
