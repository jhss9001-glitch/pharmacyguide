import { X } from 'lucide-react-native';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { OriginalSection } from '@/data/types';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** "MFDS-approved label, Korean" / "MFDS-registered label, Korean" */
  sourceLine: string;
  sections: OriginalSection[];
};

/**
 * DESIGN2 §9.9 Bottom Sheet (Content) with the MFDS Korean original (기획서2 S-5-3, 계획 C6·C7).
 * Close: ✕ button, tapping the scrim, or the system Back button. The text is unchanged and selectable.
 * RN Modal keeps the screen behind it away from screen readers while open.
 */
export function OriginalSheet({ visible, onClose, sourceLine, sections }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={[styles.fill, { backgroundColor: t.color.bg.scrim }]}>
        {/* Tapping the scrim closes too; hidden from screen readers (the ✕ button is the accessible way). */}
        <Pressable accessible={false} importantForAccessibility="no" style={styles.fill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: t.color.bg.surface,
              borderTopLeftRadius: t.radii.sheet,
              borderTopRightRadius: t.radii.sheet,
              paddingHorizontal: t.layout.insetSheet,
            },
            t.shadows.overlay,
          ]}
        >
          <View
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            style={{
              alignSelf: 'center',
              marginTop: t.layout.gapInline,
              width: t.sizes.sheetHandleWidth,
              height: t.sizes.sheetHandleHeight,
              borderRadius: t.radii.handle,
              backgroundColor: t.color.bg.subtle,
            }}
          />
          <View style={[styles.header, { marginTop: t.layout.gapInline }]}>
            <AppText variant="heading3" accessibilityRole="header">
              Korean original
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={({ pressed }) => [
                styles.center,
                { width: t.sizes.touchMin, height: t.sizes.touchMin, marginRight: -t.layout.gapInline, opacity: pressed ? t.opacities.pressed : 1 },
              ]}
            >
              <X size={t.sizes.iconM} color={t.color.icon.primary} />
            </Pressable>
          </View>
          <AppText variant="caption" color="secondary">
            {sourceLine}
          </AppText>
          <ScrollView
            style={{ marginTop: t.layout.gapStack }}
            contentContainerStyle={{ gap: t.layout.gapStack, paddingBottom: insets.bottom + t.layout.safeBottomExtra }}
          >
            {sections.map((s) => (
              <View key={s.title} style={{ gap: t.layout.tight }}>
                <AppText variant="heading4" accessibilityRole="header" style={{ fontFamily: t.text.body2Ko.fontFamily }}>
                  {s.title}
                </AppText>
                <AppText variant="body2Ko" selectable>
                  {s.text}
                </AppText>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  sheet: { maxHeight: '90%' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
