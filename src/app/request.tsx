import { useLocalSearchParams } from 'expo-router';
import { Placeholder } from '@/components/Placeholder';

/** T-5 temporary "Request this product" screen until the Google Form exists (계획_결과화면 D3). */
export default function RequestScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  return <Placeholder title="Request" message={`Request form — coming soon. Your search: "${q ?? ''}"`} />;
}
