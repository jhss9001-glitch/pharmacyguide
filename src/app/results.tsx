import { useLocalSearchParams, useRouter } from 'expo-router';
import { PackageSearch, ServerCrash, WifiOff } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { FlatList, Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { ProductListItem } from '@/components/ProductListItem';
import { TopAppBar } from '@/components/TopAppBar';
import { requestFormUrl } from '@/data/request';
import { SearchError, searchProducts } from '@/data/search';
import type { ProductSummary, SearchErrorKind, SearchResponse } from '@/data/types';
import { useTheme } from '@/theme';

/** Loading shows only after this, and "Almost there" after LONG_WAIT_MS (계획 D9). */
const LOADING_DELAY_MS = 300;
const LONG_WAIT_MS = 5000;

type State =
  | { status: 'loading' }
  | { status: 'done'; data: SearchResponse }
  | { status: 'error'; kind: SearchErrorKind };

/** The answer for one request (query + attempt). An answer for an older request counts as still loading. */
type Answer = { key: string } & State;

const cardRoute = (item: ProductSummary) =>
  ({
    pathname: '/card/[itemSeq]',
    params: { itemSeq: item.itemSeq, nameEn: item.nameEn, nameKo: item.nameKo, kind: item.kind },
  }) as const;

/**
 * R-1 Results (기획서2 §5 결과 목록 + 결과 없음, S-4-1, S-4-3 / 계획_결과화면).
 * One screen, several states: searching, list (2+), one result → card, no results, offline, server problem.
 */
export default function ResultsScreen() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { q = '' } = useLocalSearchParams<{ q?: string }>();
  const [attempt, setAttempt] = useState(0); // "Try again" bumps this to search again
  const [answer, setAnswer] = useState<Answer | null>(null);
  const requestKey = `${attempt}:${q}`;
  const state: State = answer && answer.key === requestKey ? answer : { status: 'loading' };
  const [scrolled, setScrolled] = useState(false);

  // Sync with the search server (data layer). Aborted when the query changes or the screen closes.
  useEffect(() => {
    const ctrl = new AbortController();
    const key = `${attempt}:${q}`;
    searchProducts(q, ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        // One result: go straight to its card, replacing this screen so Back returns Home (계획 D2).
        if (data.items.length === 1) router.replace(cardRoute(data.items[0]));
        else setAnswer({ key, status: 'done', data });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setAnswer({ key, status: 'error', kind: e instanceof SearchError ? e.kind : 'server' });
      });
    return () => ctrl.abort();
  }, [q, attempt, router]);

  const retry = () => setAttempt((n) => n + 1);
  const searchAgain = () => router.dismissTo('/');

  const requestProduct = () => {
    const url = requestFormUrl(q);
    if (url) void Linking.openURL(url);
    else router.push({ pathname: '/request', params: { q } });
  };

  const items = state.status === 'done' ? state.data.items : [];
  const showList = state.status === 'loading' || items.length > 1;
  const bottom = insets.bottom + t.layout.safeBottomExtra;

  let body;
  if (state.status === 'loading') {
    body = (
      <View style={{ paddingTop: t.layout.section }}>
        <LoadingIndicator
          message="Searching…"
          delayMs={LOADING_DELAY_MS}
          laterMessage="Almost there. This can take up to 10 seconds."
          laterMs={LONG_WAIT_MS}
        />
      </View>
    );
  } else if (state.status === 'error') {
    const offline = state.kind === 'offline' || state.kind === 'timeout';
    body = (
      <EmptyState
        icon={offline ? WifiOff : ServerCrash}
        title={offline ? 'No internet connection' : "Search isn't working right now"}
        body={offline ? 'Check your network and try again.' : 'Please try again in a moment.'}
        primary={{ label: 'Try again', onPress: retry }}
      />
    );
  } else if (items.length === 0) {
    body = (
      <EmptyState
        icon={PackageSearch}
        title="We don't have this product yet"
        query={q}
        body="Cosmetics are coming soon."
        primary={{
          label: 'Request this product',
          onPress: requestProduct,
          hint: requestFormUrl(q) ? 'Opens a form in your browser' : undefined,
        }}
        secondary={{ label: 'Search again', onPress: searchAgain, hierarchy: 'tertiary' }}
      />
    );
  } else {
    body = (
      <FlatList
        data={items}
        keyExtractor={(item) => item.itemSeq}
        onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 0)}
        scrollEventThrottle={64}
        contentContainerStyle={{ paddingBottom: bottom }}
        ListHeaderComponent={
          <AppText
            variant="caption"
            color="secondary"
            accessibilityLiveRegion="polite"
            style={{ paddingHorizontal: t.layout.screenMargin, paddingVertical: t.layout.gapStack }}
          >
            {items.length} results for &ldquo;{q}&rdquo;
          </AppText>
        }
        ItemSeparatorComponent={() => (
          <View style={{ backgroundColor: t.color.action.secondary.bg, paddingLeft: t.layout.inset }}>
            <View style={{ height: t.strokes.default, backgroundColor: t.color.border.subtle }} />
          </View>
        )}
        renderItem={({ item }) => <ProductListItem item={item} onPress={() => router.push(cardRoute(item))} />}
      />
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: t.color.bg.canvas }]}>
      {/* DESIGN2 §9.2: "Results" title on the list; Plain bar when the body has its own heading. */}
      <TopAppBar title={showList ? 'Results' : undefined} divider={scrolled && showList} />
      <View style={styles.flex}>{body}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
