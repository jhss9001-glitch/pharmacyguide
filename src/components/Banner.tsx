import { Info, OctagonAlert, TriangleAlert, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export type BannerTone = 'negative' | 'caution' | 'info';

type Props = {
  tone: BannerTone;
  /** Starts with the status word, e.g. "Warning: Do not use if" (DESIGN2 §9.7). */
  title: string;
  lines?: string[];
  /** Extra sentence after the lines (the personal-variance note goes here). */
  note?: string;
  /** Text button, kept outside the read-together group. */
  action?: ReactNode;
};

const ICONS: Record<BannerTone, LucideIcon> = { negative: OctagonAlert, caution: TriangleAlert, info: Info };

/** DESIGN2 §9.7 Banner. Title and body are read as one item; the icon is hidden; the action stays separate.
 * 계획 C14: a 1dp border in the tone color, because the subtle backgrounds match the v3.1.0 sand canvas (contrast 1.00). */
export function Banner({ tone, title, lines = [], note, action }: Props) {
  const t = useTheme();
  const Icon = ICONS[tone];
  const bg = { negative: t.color.bg.negativeSubtle, caution: t.color.bg.cautionSubtle, info: t.color.bg.infoSubtle }[tone];
  const iconColor = { negative: t.color.icon.negative, caution: t.color.icon.caution, info: t.color.icon.info }[tone];
  const bullets = lines.length > 1;
  return (
    <View
      style={{
        backgroundColor: bg,
        borderWidth: t.strokes.default,
        borderColor: iconColor,
        borderRadius: t.radii.banner,
        padding: t.layout.inset,
        gap: t.layout.gapInline,
      }}
    >
      <View accessible style={{ flexDirection: 'row', gap: t.layout.gapInline }}>
        <View accessible={false} importantForAccessibility="no-hide-descendants">
          <Icon size={t.sizes.iconM} color={iconColor} />
        </View>
        <View style={{ flex: 1, gap: t.layout.gapInline }}>
          <AppText variant="heading4" color={tone}>
            {title}
          </AppText>
          {lines.map((line, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: t.layout.gapInline }}>
              {bullets ? <AppText variant="body2">•</AppText> : null}
              <AppText variant="body2" style={{ flex: 1 }}>
                {line}
              </AppText>
            </View>
          ))}
          {note ? <AppText variant="body2">{note}</AppText> : null}
        </View>
      </View>
      {action}
    </View>
  );
}
