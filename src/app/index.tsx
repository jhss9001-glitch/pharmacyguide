import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { Camera, Pill, ShieldCheck, TriangleAlert } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { CtaIconButton } from '@/components/CtaIconButton';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { RecentListItem } from '@/components/RecentListItem';
import { SearchField } from '@/components/SearchField';
import { SuggestionChip } from '@/components/SuggestionChip';
import { Toast } from '@/components/Toast';
import { getExampleQueries } from '@/data/examples';
import { getRecent, removeRecent, restoreRecent } from '@/data/recent';
import type { RecentItem } from '@/data/types';
import { useTheme } from '@/theme';

const MIN_QUERY = 2;
/** Show the loading indicator only if reading takes longer than this (계획 D5, 사용자 결정). */
const LOADING_DELAY_MS = 300;
/** The app has no name yet (기획서2): a plain description stands in for the wordmark. */
const WORDMARK = 'Korean Pharmacy Guide';

/** H-1 Search (Home). 기획서2 §5, S-2-1, S-4-1, S-8-1 / DESIGN2 v3.1.0 §9.16 (A+C 조합, 2026-12-07). */
export default function HomeScreen() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [recent, setRecent] = useState<RecentItem[] | null>(null); // null = still reading
  const [readFailed, setReadFailed] = useState(false);
  const [removed, setRemoved] = useState<RecentItem | null>(null);
  const inputRef = useRef<TextInputInstance>(null);
  // Camera "Type the name" (Can't Read Photo) comes back here with focus=1 (계획_카메라 K6)
  const { focus } = useLocalSearchParams<{ focus?: string }>();

  // Re-read when Home comes back into view (a card may have been opened).
  // The navy hero runs under the status bar, so Home uses light status bar icons.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setStatusBarStyle('light');
      void getRecent().then((r) => {
        if (!active) return;
        setRecent(r.items);
        setReadFailed(r.readFailed);
      });
      if (focus === '1') {
        router.setParams({ focus: undefined });
        setTimeout(() => inputRef.current?.focus(), 0);
      }
      return () => {
        active = false;
        setStatusBarStyle('dark');
      };
    }, [focus, router]),
  );

  const search = (raw: string) => {
    const q = raw.trim();
    if (q.length < MIN_QUERY) {
      setError('Type at least 2 letters.');
      return;
    }
    setError(undefined);
    router.push({ pathname: '/results', params: { q } });
  };

  const onChangeQuery = (v: string) => {
    setQuery(v);
    if (error) setError(undefined);
  };

  const remove = async (item: RecentItem) => {
    setRecent(await removeRecent(item.itemSeq));
    setRemoved(item);
  };

  const undo = async () => {
    if (!removed) return;
    setRecent(await restoreRecent(removed));
    setRemoved(null);
  };

  const hideToast = useCallback(() => setRemoved(null), []);
  const bottomSpace = insets.bottom + t.layout.safeBottomExtra;
  const overlap = t.sizes.controlLarge / 2; // search row sits half over the hero edge

  return (
    <View style={[styles.flex, { backgroundColor: t.color.bg.canvas }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: bottomSpace + t.sizes.touchMin + t.layout.gapStack, // room for the toast
          flexGrow: 1,
        }}
      >
        {/* Hero */}
        <View
          style={{
            backgroundColor: t.color.bg.hero,
            paddingTop: insets.top + t.layout.section,
            paddingBottom: t.layout.section + overlap,
            paddingHorizontal: t.layout.screenMargin,
            borderBottomLeftRadius: t.radii.hero,
            borderBottomRightRadius: t.radii.hero,
            gap: t.layout.gapStack,
          }}
        >
          <View style={[styles.row, { gap: t.layout.gapInline }]}>
            <View
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              style={[
                styles.center,
                { width: t.sizes.brandMark, height: t.sizes.brandMark, borderRadius: t.radii.brandMark, backgroundColor: t.color.action.cta.bg },
              ]}
            >
              <Pill size={t.sizes.iconS} color={t.color.icon.onCta} />
            </View>
            <AppText variant="label" color="onHero">
              {WORDMARK}
            </AppText>
          </View>
          <View style={{ gap: t.layout.gapInline }}>
            <AppText variant="heading1" color="onHero" accessibilityRole="header">
              Look up Korean{'\n'}
              <AppText variant="heading1" color="onHeroAccent">
                pharmacy
              </AppText>{' '}
              products
            </AppText>
            <AppText variant="body2" color="onHeroSecondary">
              Search by name in English or Korean, or snap the package.
            </AppText>
          </View>
        </View>

        {/* Search row over the hero edge */}
        <View style={{ marginTop: -overlap, paddingHorizontal: t.layout.screenMargin }}>
          <View style={[styles.searchRow, { gap: t.layout.gapInline }]}>
            <View style={styles.flex}>
              <SearchField shape="pill" inputRef={inputRef} value={query} onChangeText={onChangeQuery} onSubmit={() => search(query)} error={error} />
            </View>
            <CtaIconButton icon={Camera} accessibilityLabel="Search by photo" onPress={() => router.push('/camera')} />
          </View>

          <View style={[styles.wrap, { gap: t.layout.gapInline, marginTop: t.layout.gapStack }]}>
            {getExampleQueries().map((q) => (
              <SuggestionChip key={q} label={q} onPress={() => search(q)} />
            ))}
          </View>

          <View style={{ marginTop: t.layout.section }}>
            {recent === null ? (
              <LoadingIndicator message="Loading your recent cards…" delayMs={LOADING_DELAY_MS} />
            ) : (
              <>
                {readFailed ? (
                  <View accessibilityLiveRegion="polite" style={[styles.row, { gap: t.layout.tight }]}>
                    <View accessible={false} importantForAccessibility="no-hide-descendants">
                      <TriangleAlert size={t.sizes.iconS} color={t.color.icon.secondary} />
                    </View>
                    <AppText variant="caption" color="secondary">
                      Couldn&apos;t load your recent cards.
                    </AppText>
                  </View>
                ) : null}
                {recent.length > 0 ? (
                  <>
                    <View
                      style={[
                        styles.row,
                        styles.between,
                        { paddingBottom: t.layout.gapInline, borderBottomWidth: t.strokes.strong, borderBottomColor: t.color.border.strong },
                      ]}
                    >
                      <View style={[styles.row, { gap: t.layout.gapInline }]}>
                        <View style={{ width: t.sizes.iconS, height: t.strokes.strong, borderRadius: t.radii.pill, backgroundColor: t.color.mark.accent }} />
                        <AppText variant="overline" accessibilityRole="header" style={styles.upper}>
                          Recently viewed
                        </AppText>
                      </View>
                      <AppText variant="caption" color="secondary" accessibilityLabel={`${recent.length} cards`}>
                        {recent.length}
                      </AppText>
                    </View>
                    {recent.map((item) => (
                      <RecentListItem
                        key={item.itemSeq}
                        item={item}
                        onOpen={() =>
                          router.push({
                            pathname: '/card/[itemSeq]',
                            params: { itemSeq: item.itemSeq, nameEn: item.nameEn, nameKo: item.nameKo, kind: item.kind },
                          })
                        }
                        onRemove={() => void remove(item)}
                      />
                    ))}
                  </>
                ) : null}
              </>
            )}
          </View>
        </View>

        <View style={[styles.footer, { marginTop: t.layout.section, paddingHorizontal: t.layout.screenMargin }]}>
          <View style={[styles.row, styles.between]}>
            <View style={[styles.row, { gap: t.layout.tight }]}>
              <View accessible={false} importantForAccessibility="no-hide-descendants">
                <ShieldCheck size={t.sizes.iconS} color={t.color.icon.brand} />
              </View>
              <AppText variant="caption" color="secondary">
                Source: MFDS (Korea)
              </AppText>
            </View>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push('/privacy')}
              style={({ pressed }) => [styles.link, { minHeight: t.sizes.touchMin, paddingLeft: t.layout.gapInline, opacity: pressed ? t.opacities.pressed : 1 }]}
            >
              <AppText variant="caption" color="link" style={styles.underline}>
                Privacy policy
              </AppText>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {removed ? (
        <Toast
          key={removed.itemSeq}
          message="Removed from recent"
          actionLabel="Undo"
          onAction={() => void undo()}
          onHide={hideToast}
          bottom={bottomSpace}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { justifyContent: 'space-between' },
  center: { alignItems: 'center', justifyContent: 'center' },
  searchRow: { flexDirection: 'row', alignItems: 'flex-start' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  footer: { flex: 1, justifyContent: 'flex-end' },
  link: { justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
  upper: { textTransform: 'uppercase' },
});
