import { useLocalSearchParams, useRouter } from 'expo-router';
import { FileText, ServerCrash, ShieldCheck, Sparkles, WifiOff } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Badge } from '@/components/Badge';
import { Banner, type BannerTone } from '@/components/Banner';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { InfoCard } from '@/components/InfoCard';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { OriginalSheet } from '@/components/OriginalSheet';
import { TopAppBar } from '@/components/TopAppBar';
import { CardError, getCard } from '@/data/card';
import { addRecent } from '@/data/recent';
import {
  KIND_LABEL,
  PERSONAL_NOTE,
  SOURCE_LINE,
  type CardErrorKind,
  type CardGroup,
  type CardResult,
  type ProductCard,
  type ProductKind,
} from '@/data/types';
import { useTheme } from '@/theme';

/** Loading shows after 0.3 s; the long message after 5 s (계획 C10). */
const LOADING_DELAY_MS = 300;
const LONG_WAIT_MS = 5000;

type Params = { itemSeq: string; nameEn?: string; nameKo?: string; kind?: string };
type State = { status: 'loading' } | CardResult | { status: 'error'; kind: CardErrorKind };
type Answer = { key: string } & State;

/** Group lines; a group title is put in front of its lines ("Adults: …"). */
const linesOf = (groups: CardGroup[]) =>
  groups.flatMap((g) => g.items.map((i) => i.en).filter(Boolean).map((en) => (g.titleEn ? `${g.titleEn}: ${en}` : en)));

/** 계획 C4: which banner tone and status title each warning group gets. */
function bannerFor(g: CardGroup): { tone: BannerTone; title: string } {
  if (g.kind === 'doNot') return { tone: 'negative', title: `Warning: ${g.titleEn || 'Do not use if'}` };
  if (g.kind === 'stop') return { tone: 'negative', title: `Warning: ${g.titleEn || 'Stop using and ask a doctor if'}` };
  return { tone: 'caution', title: g.titleEn ? `Caution: ${g.titleEn}` : 'Caution' };
}

/** C-1 Card (기획서2 §5 카드 구성 순서, S-5-1~S-5-6 / 계획_카드화면). */
export default function CardScreen() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<Params>();
  const itemSeq = params.itemSeq;
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const requestKey = `${attempt}:${itemSeq}`;
  const state: State = answer && answer.key === requestKey ? answer : { status: 'loading' };

  // Sync with the card server (data layer). A card that is actually shown goes to "Recently viewed" (계획 C12).
  useEffect(() => {
    const ctrl = new AbortController();
    const key = `${attempt}:${itemSeq}`;
    getCard(itemSeq, ctrl.signal)
      .then((r) => {
        if (ctrl.signal.aborted) return;
        setAnswer({ key, ...r });
        if (r.status === 'ok') {
          const { nameEn, nameKo, kind } = r.card;
          void addRecent({ itemSeq: r.card.itemSeq, nameEn, nameKo, kind }).catch(() => undefined);
        }
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setAnswer({ key, status: 'error', kind: e instanceof CardError ? e.kind : 'server' });
      });
    return () => ctrl.abort();
  }, [itemSeq, attempt]);

  const retry = () => setAttempt((n) => n + 1);
  const searchAgain = () => router.dismissTo('/');
  const bottom = insets.bottom + t.layout.safeBottomExtra;

  let body;
  if (state.status === 'loading') {
    const kind: ProductKind | null = params.kind === 'supplement' ? 'supplement' : params.kind === 'otc' ? 'otc' : null;
    body = (
      <ScrollView contentContainerStyle={{ padding: t.layout.screenMargin, gap: t.layout.section }}>
        {params.nameEn ? <Header nameEn={params.nameEn} nameKo={params.nameKo ?? ''} kind={kind} reviewed /> : null}
        <LoadingIndicator
          message="Loading the card…"
          delayMs={LOADING_DELAY_MS}
          laterMessage="Translating this label for the first time. This can take up to 30 seconds."
          laterMs={LONG_WAIT_MS}
        />
      </ScrollView>
    );
  } else if (state.status === 'checking') {
    body = (
      <EmptyState
        icon={ShieldCheck}
        title="We're checking this product"
        body="For your safety, we're double-checking this translation before showing it."
        primary={{ label: 'Search again', onPress: searchAgain }}
      />
    );
  } else if (state.status === 'error') {
    const offline = state.kind === 'offline' || state.kind === 'timeout';
    body = (
      <EmptyState
        icon={offline ? WifiOff : ServerCrash}
        title={offline ? 'No internet connection' : "We couldn't load this card"}
        body={offline ? 'Check your network and try again.' : 'Please try again in a moment.'}
        primary={{ label: 'Try again', onPress: retry }}
      />
    );
  } else {
    body = <CardBody card={state.card} bottom={bottom} onOpenOriginal={() => setSheetOpen(true)} />;
  }

  return (
    <View style={[styles.flex, { backgroundColor: t.color.bg.canvas }]}>
      <TopAppBar divider={false} />
      <View style={styles.flex}>{body}</View>
      {state.status === 'ok' ? (
        <OriginalSheet
          visible={sheetOpen}
          onClose={() => setSheetOpen(false)}
          sourceLine={state.card.kind === 'supplement' ? 'MFDS-registered label, Korean' : 'MFDS-approved label, Korean'}
          sections={state.card.original}
        />
      ) : null}
    </View>
  );
}

function Header({ nameEn, nameKo, kind, reviewed }: { nameEn: string; nameKo: string; kind: ProductKind | null; reviewed: boolean }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.layout.gapInline }}>
      <AppText variant="heading1" accessibilityRole="header">
        {nameEn}
      </AppText>
      {nameKo && nameKo !== nameEn ? (
        <AppText variant="body2Ko" color="secondary">
          {nameKo}
        </AppText>
      ) : null}
      {kind || !reviewed ? (
        <View style={[styles.wrap, { gap: t.layout.tight }]}>
          {kind ? <Badge label={KIND_LABEL[kind]} /> : null}
          {!reviewed ? <Badge label="Auto-translated" tone="info" icon={Sparkles} /> : null}
        </View>
      ) : null}
    </View>
  );
}

function CardBody({ card, bottom, onOpenOriginal }: { card: ProductCard; bottom: number; onOpenOriginal: () => void }) {
  const t = useTheme();
  const warnings = card.warnings.filter((g) => g.kind !== 'storage' && g.items.some((i) => i.en));
  const storage = linesOf(card.warnings.filter((g) => g.kind === 'storage').map((g) => ({ ...g, titleEn: '' })));
  const uses = linesOf(card.uses);
  // The personal-variance note always ends the last Caution banner (S-5-4, DESIGN2 §9.7); if there is none, it gets its own.
  const lastCaution = warnings.map((g) => bannerFor(g).tone).lastIndexOf('caution');
  return (
    <ScrollView contentContainerStyle={{ padding: t.layout.screenMargin, paddingBottom: bottom, gap: t.layout.gapStack }}>
      <View style={{ marginBottom: t.layout.gapInline }}>
        <Header nameEn={card.nameEn} nameKo={card.nameKo} kind={card.kind} reviewed={card.reviewed} />
      </View>

      {card.summary ? <InfoCard title="What it's for" lines={[card.summary]} /> : null}
      <InfoCard title="How to take" lines={linesOf(card.directions)} />

      {warnings.map((g, i) => {
        const b = bannerFor(g);
        return (
          <Banner
            key={`${g.kind}-${i}`}
            tone={b.tone}
            title={b.title}
            lines={g.items.map((x) => x.en).filter(Boolean)}
            note={i === lastCaution ? PERSONAL_NOTE : undefined}
          />
        );
      })}
      {lastCaution === -1 ? <Banner tone="caution" title="Caution" note={PERSONAL_NOTE} /> : null}

      {card.ingredients ? (
        <InfoCard title="Ingredients" lines={[card.ingredients]} footnote={storage.length ? `Storage: ${storage.join(' ')}` : undefined} />
      ) : null}
      {uses.length ? <InfoCard title="Uses" lines={uses} /> : null}

      <Banner
        tone="info"
        title={SOURCE_LINE[card.kind]}
        action={
          <View style={{ alignSelf: 'flex-start', marginLeft: -t.layout.insetControl }}>
            <Button label="View Korean original" hierarchy="tertiary" size="medium" icon={FileText} onPress={onOpenOriginal} />
          </View>
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
});
