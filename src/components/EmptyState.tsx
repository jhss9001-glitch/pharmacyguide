import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';

type Action = { label: string; onPress: () => void; hint?: string };

type Props = {
  icon: LucideIcon;
  title: string;
  /** No Results repeats the user's search term (DESIGN2 §9.12). */
  query?: string;
  body?: string;
  primary: Action;
  /** Secondary or Tertiary ("Search again") action. */
  secondary?: Action & { hierarchy: 'secondary' | 'tertiary' };
};

/** DESIGN2 §9.12 Empty State: why there is nothing to show, and one next step. Title is read out when it appears. */
export function EmptyState({ icon: Icon, title, query, body, primary, secondary }: Props) {
  const t = useTheme();
  return (
    <View style={{ paddingVertical: t.layout.section, paddingHorizontal: t.layout.screenMargin, gap: t.layout.gapStack, alignItems: 'center' }}>
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        <Icon size={t.sizes.iconXl} color={t.color.icon.secondary} />
      </View>
      <AppText variant="heading2" accessibilityRole="header" accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      {query ? (
        <AppText variant="body2" color="secondary" style={{ textAlign: 'center' }}>
          No results for &ldquo;{query}&rdquo;
        </AppText>
      ) : null}
      {body ? (
        <AppText color="secondary" style={{ textAlign: 'center' }}>
          {body}
        </AppText>
      ) : null}
      <View style={{ alignSelf: 'stretch', gap: t.layout.gapButton, marginTop: t.layout.gapInline }}>
        <Button label={primary.label} onPress={primary.onPress} accessibilityHint={primary.hint} />
        {secondary ? (
          <Button label={secondary.label} onPress={secondary.onPress} hierarchy={secondary.hierarchy} accessibilityHint={secondary.hint} />
        ) : null}
      </View>
    </View>
  );
}
