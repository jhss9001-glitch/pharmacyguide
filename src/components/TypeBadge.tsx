import { View } from 'react-native';
import { KIND_LABEL, type ProductKind } from '@/data/types';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

/** DESIGN2 §9.8 Type badge (Medicine / Supplement) on brand-subtle. */
export function TypeBadge({ kind }: { kind: ProductKind }) {
  const t = useTheme();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        minHeight: t.sizes.badge,
        justifyContent: 'center',
        paddingHorizontal: t.layout.insetCompact,
        borderRadius: t.radii.pill,
        backgroundColor: t.color.bg.brandSubtle,
      }}
    >
      <AppText variant="detail2" color="brand">
        {KIND_LABEL[kind]}
      </AppText>
    </View>
  );
}
