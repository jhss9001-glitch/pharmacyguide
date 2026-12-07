import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  label: string;
  /** DESIGN2 §9.8: neutral = held back ("Checking"), brand = product kind. */
  tone?: 'neutral' | 'brand';
  icon?: LucideIcon;
};

/** DESIGN2 §9.8 Badge. Not interactive; the icon is hidden from screen readers. */
export function Badge({ label, tone = 'brand', icon: Icon }: Props) {
  const t = useTheme();
  const look =
    tone === 'neutral'
      ? { bg: t.color.bg.subtle, fg: 'secondary', icon: t.color.icon.secondary }
      : { bg: t.color.bg.brandSubtle, fg: 'brand', icon: t.color.icon.brand };
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: t.layout.tight,
        minHeight: t.sizes.badge,
        paddingHorizontal: t.layout.insetCompact,
        borderRadius: t.radii.pill,
        backgroundColor: look.bg,
      }}
    >
      {Icon ? (
        <View accessible={false} importantForAccessibility="no-hide-descendants">
          <Icon size={t.sizes.iconS} color={look.icon} />
        </View>
      ) : null}
      <AppText variant="detail2" color={look.fg as 'secondary' | 'brand'}>
        {label}
      </AppText>
    </View>
  );
}
