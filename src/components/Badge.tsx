import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  label: string;
  /** DESIGN2 §9.8: neutral = held back ("Checking"), info = "Auto-translated", brand = product kind. */
  tone?: 'neutral' | 'info' | 'brand';
  icon?: LucideIcon;
};

/** DESIGN2 §9.8 Badge. Not interactive; the icon is hidden from screen readers. */
export function Badge({ label, tone = 'brand', icon: Icon }: Props) {
  const t = useTheme();
  const look = {
    neutral: { bg: t.color.bg.subtle, fg: 'secondary', icon: t.color.icon.secondary },
    info: { bg: t.color.bg.infoSubtle, fg: 'info', icon: t.color.icon.info },
    brand: { bg: t.color.bg.brandSubtle, fg: 'brand', icon: t.color.icon.brand },
  }[tone];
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
      <AppText variant="detail2" color={look.fg as 'secondary' | 'info' | 'brand'}>
        {label}
      </AppText>
    </View>
  );
}
