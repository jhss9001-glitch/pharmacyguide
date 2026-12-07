import type { LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme';

type Props = {
  icon: LucideIcon;
  /** Read by TalkBack; there is no visible label. */
  accessibilityLabel: string;
  onPress: () => void;
};

/**
 * DESIGN2 §9.1 CTA, round icon-only form (v3.1.0, 2026-12-07): Home "Search by photo" beside the search field.
 * 56dp circle (controlLarge), teal 500 with a navy 900 icon. Pressed = color swap, no ripple.
 */
export function CtaIconButton({ icon: Icon, accessibilityLabel, onPress }: Props) {
  const t = useTheme();
  const d = t.sizes.controlLarge;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        t.shadows.float,
        {
          width: d,
          height: d,
          borderRadius: t.radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed ? t.color.action.cta.bgPressed : t.color.action.cta.bg,
        },
      ]}
    >
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        <Icon size={t.sizes.iconM} color={t.color.icon.onCta} />
      </View>
    </Pressable>
  );
}
