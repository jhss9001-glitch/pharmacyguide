import { useLocalSearchParams } from 'expo-router';
import { Placeholder } from '@/components/Placeholder';

/** T-1 temporary Results screen (replaced by the Results feature). */
export default function ResultsScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  return <Placeholder title="Results" message={`Results for "${q ?? ''}" — coming next.`} />;
}
