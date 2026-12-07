import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

/** DESIGN2 §9.2 Top App Bar (back arrow + title). Not used on Home. */
export function TopAppBar({ title }: { title: string }) {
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
          borderBottomColor: t.color.border.subtle,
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
      <AppText variant="heading3" accessibilityRole="header">
        {title}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center' },
  back: { alignItems: 'center', justifyContent: 'center' },
});
