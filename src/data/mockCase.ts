/* Dev-only switch for mock cases: `?mock=empty` on web, or EXPO_PUBLIC_MOCK_CASE=empty.
 * Returns null (= real device storage) unless a case is asked for. Always null in production builds. */
import { Platform } from 'react-native';
import { MOCK_CASES, type MockCase } from '@/mocks/recent';

const isMockCase = (v: string | null | undefined): v is MockCase => !!v && (MOCK_CASES as string[]).includes(v);

export function currentMockCase(): MockCase | null {
  if (!__DEV__) return null;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('mock');
    if (isMockCase(q)) return q;
  }
  const env = process.env.EXPO_PUBLIC_MOCK_CASE;
  return isMockCase(env) ? env : null;
}
