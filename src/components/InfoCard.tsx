import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  title: string;
  /** Lines of body text. One line → a paragraph; several → a bullet list. */
  lines?: string[];
  footnote?: string;
  children?: ReactNode;
};

/** DESIGN2 §9.6 Info Card: one topic per card. The title is a header so TalkBack can jump between sections. */
export function InfoCard({ title, lines = [], footnote, children }: Props) {
  const t = useTheme();
  const bullets = lines.length > 1;
  return (
    <View
      style={[
        {
          backgroundColor: t.color.bg.surface,
          borderWidth: t.strokes.default,
          borderColor: t.color.border.subtle,
          borderRadius: t.radii.card,
          padding: t.layout.inset,
          gap: t.layout.gapStack,
        },
        t.shadows.raised,
      ]}
    >
      <AppText variant="heading3" accessibilityRole="header">
        {title}
      </AppText>
      {lines.length ? (
        <View style={{ gap: t.layout.gapInline }}>
          {lines.map((line, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: t.layout.gapInline }}>
              {bullets ? <AppText accessibilityElementsHidden importantForAccessibility="no">•</AppText> : null}
              <AppText style={{ flex: 1 }}>{line}</AppText>
            </View>
          ))}
        </View>
      ) : null}
      {children}
      {footnote ? (
        <AppText variant="caption" color="secondary">
          {footnote}
        </AppText>
      ) : null}
    </View>
  );
}
