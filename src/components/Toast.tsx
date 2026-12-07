import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onHide: () => void;
  bottom: number;
};

/** DESIGN2 §9.11. 4 s, or 6 s with an action. Read politely by TalkBack; does not take focus. */
export function Toast({ message, actionLabel, onAction, onHide, bottom }: Props) {
  const t = useTheme();
  useEffect(() => {
    const id = setTimeout(onHide, actionLabel ? 6000 : 4000);
    return () => clearTimeout(id);
  }, [onHide, actionLabel]);

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        t.shadows.overlay,
        {
          left: t.layout.screenMargin,
          right: t.layout.screenMargin,
          bottom,
          minHeight: t.sizes.touchMin,
          paddingVertical: t.layout.insetCompact,
          paddingLeft: t.layout.insetControl,
          paddingRight: t.layout.tight,
          borderRadius: t.radii.pill,
          backgroundColor: t.color.bg.inverse,
        },
      ]}
    >
      <AppText variant="body2" color="inverse" style={styles.message}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.action, { minHeight: t.sizes.touchMin, paddingHorizontal: t.layout.insetControl, opacity: pressed ? t.opacities.pressed : 1 }]}
        >
          <AppText variant="label" color="inverse" style={styles.underline}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  message: { flex: 1 },
  action: { justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
});
