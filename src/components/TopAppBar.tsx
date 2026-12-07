import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  /** Omit for the Plain bar (no title), e.g. No Results, where the body has its own heading. */
  title?: string;
  /** DESIGN2: show the divider once the content has scrolled. */
  divider?: boolean;
};

/** DESIGN2 §9.2 Top App Bar (back arrow + optional title). Not used on Home. */
export function TopAppBar({ title, divider = true }: Props) {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        {
          paddingTop: insets.top,
          minHeight: t.sizes.appBar + insets.top,
          paddingHorizontal: t.layout.tight,
          backgroundColor: t.color.bg.surface,
          borderBottomWidth: t.strokes.default,
          borderBottomColor: divider ? t.color.border.subtle : 'transparent',
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={({ pressed }) => [styles.back, { width: t.sizes.touchMin, height: t.sizes.touchMin, opacity: pressed ? t.opacities.pressed : 1 }]}
      >
        <ArrowLeft size={t.sizes.iconM} color={t.color.icon.primary} />
      </Pressable>
      {title ? (
        <AppText variant="heading3" accessibilityRole="header">
          {title}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center' },
  back: { alignItems: 'center', justifyContent: 'center' },
});
