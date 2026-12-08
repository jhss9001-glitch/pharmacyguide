import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Hierarchy = 'cta' | 'primary' | 'secondary' | 'tertiary';

type Props = {
  label: string;
  onPress: () => void;
  hierarchy?: Hierarchy;
  size?: 'large' | 'medium';
  icon?: LucideIcon;
  accessibilityHint?: string;
};

/** DESIGN2 §9.1. CTA is used only for "Search by photo" on Home. Pressed = color swap, no ripple.
 * Tertiary = text button (brand color + underline, pressed = opacity) for light "go back" actions like "Search again". */
export function Button({ label, onPress, hierarchy = 'primary', size = 'large', icon: Icon, accessibilityHint }: Props) {
  const t = useTheme();
  const c = t.color;
  const look = {
    cta: { bg: c.action.cta.bg, bgPressed: c.action.cta.bgPressed, fg: 'onCta', icon: c.icon.onCta, border: undefined },
    primary: { bg: c.action.primary.bg, bgPressed: c.action.primary.bgPressed, fg: 'inverse', icon: c.icon.inverse, border: undefined },
    secondary: { bg: c.action.secondary.bg, bgPressed: c.action.secondary.bgPressed, fg: 'primary', icon: c.icon.primary, border: c.border.default },
  } as const;
  if (hierarchy === 'tertiary') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityHint={accessibilityHint}
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          {
            minHeight: size === 'large' ? t.sizes.controlLarge : t.sizes.touchMin,
            paddingHorizontal: t.layout.insetControl,
            gap: t.layout.gapInline,
            opacity: pressed ? t.opacities.pressed : 1,
          },
        ]}
      >
        {Icon ? (
          <View accessible={false} importantForAccessibility="no">
            <Icon size={t.sizes.iconM} color={t.color.icon.brand} />
          </View>
        ) : null}
        <AppText variant="label" color="brand" style={styles.underline}>
          {label}
        </AppText>
      </Pressable>
    );
  }
  const v = look[hierarchy];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: size === 'large' ? t.sizes.controlLarge : t.sizes.controlMedium,
          paddingHorizontal: t.layout.insetControl,
          gap: t.layout.gapInline,
          borderRadius: t.radii.control,
          backgroundColor: pressed ? v.bgPressed : v.bg,
          borderWidth: v.border ? t.strokes.default : 0,
          borderColor: v.border,
        },
      ]}
    >
      {Icon ? (
        <View accessible={false} importantForAccessibility="no">
          <Icon size={t.sizes.iconM} color={v.icon} />
        </View>
      ) : null}
      <AppText variant="label" color={v.fg}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  underline: { textDecorationLine: 'underline' },
});
