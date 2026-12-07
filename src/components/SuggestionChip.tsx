import { Pressable } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

/** DESIGN2 §9.4 (v3.1.0: filled brand-subtle, no border). Visible height 40, hitSlop brings the touch area to 48. */
export function SuggestionChip({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  const extra = (t.sizes.touchMin - t.sizes.chip) / 2;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Search ${label}`}
      onPress={onPress}
      hitSlop={{ top: extra, bottom: extra }}
      style={({ pressed }) => ({
        minHeight: t.sizes.chip,
        justifyContent: 'center',
        paddingHorizontal: t.layout.insetControl,
        borderRadius: t.radii.chip,
        backgroundColor: t.color.bg.brandSubtle,
        opacity: pressed ? t.opacities.pressed : 1,
      })}
    >
      <AppText variant="detail1" color="brand">
        {label}
      </AppText>
    </Pressable>
  );
}
