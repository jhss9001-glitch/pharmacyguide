import { ChevronRight, ShieldCheck } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { KIND_LABEL, type ProductSummary } from '@/data/types';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Badge } from './Badge';

type Props = {
  item: ProductSummary;
  onPress: () => void;
};

/**
 * DESIGN2 §9.5 Product List Item. The whole row is one button (no other buttons inside).
 * Names wrap instead of being cut off: picking between similar names is the point of the list.
 * A held-back product keeps working (opens the card, which explains it) and is marked with a "Checking" badge (계획 D7).
 */
export function ProductListItem({ item, onPress }: Props) {
  const t = useTheme();
  const checking = item.status === 'checking';
  // A few MFDS products have no English name: the data layer then puts the Korean name in nameEn. Show it once.
  const showKo = item.nameKo !== '' && item.nameKo !== item.nameEn;
  const meta = [item.company, item.form].filter(Boolean).join(' · ');
  const label = [item.nameEn, showKo ? item.nameKo : null, KIND_LABEL[item.kind], checking ? 'Checking' : null, meta].filter(Boolean).join(', ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: t.sizes.listItem,
          padding: t.layout.inset,
          gap: t.layout.gapInline,
          backgroundColor: pressed ? t.color.action.secondary.bgPressed : t.color.action.secondary.bg,
        },
      ]}
    >
      <View style={[styles.text, { gap: t.layout.tight }]}>
        <AppText variant="label">{item.nameEn}</AppText>
        {showKo ? (
          <AppText variant="body2Ko" color="secondary">
            {item.nameKo}
          </AppText>
        ) : null}
        {meta ? (
          <AppText variant="caption" color="secondary">
            {meta}
          </AppText>
        ) : null}
        <View style={[styles.badges, { gap: t.layout.tight, marginTop: t.layout.tight }]}>
          <Badge label={KIND_LABEL[item.kind]} />
          {checking ? <Badge label="Checking" tone="neutral" icon={ShieldCheck} /> : null}
        </View>
      </View>
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        <ChevronRight size={t.sizes.iconM} color={t.color.icon.secondary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap' },
});
