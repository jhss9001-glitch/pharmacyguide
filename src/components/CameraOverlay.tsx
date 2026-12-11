import { Images, X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { LoadingIndicator } from './LoadingIndicator';

type Props = {
  /** The live camera, or a stand-in (web preview, mock). Drawn under the frame. */
  preview: ReactNode;
  onClose: () => void;
  onShutter: () => void;
  onGallery: () => void;
  /** Sending the photo: shutter and gallery disabled, "Reading the package…" shown (DESIGN2 §9.10). */
  busy?: boolean;
  /** No camera yet (asking for permission): only the shutter is off. */
  shutterDisabled?: boolean;
};

/** Reading the name can take up to 10 s; after 5 s the message changes (DESIGN2 §9.13 Reading Photo, Long Wait). */
const LONG_WAIT_MS = 5000;

/** Icon Button on the dark control area: 48dp, white icon, pressed = opacity (DESIGN2 §9.10 Spec). */
function MediaIconButton({ icon: Icon, label, onPress, disabled }: { icon: typeof X; label: string; onPress: () => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.center,
        {
          width: t.sizes.touchMin,
          height: t.sizes.touchMin,
          opacity: disabled ? t.opacities.disabled : pressed ? t.opacities.pressed : 1,
        },
      ]}
    >
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        <Icon size={t.sizes.iconM} color={t.color.icon.onMedia} />
      </View>
    </Pressable>
  );
}

/**
 * DESIGN2 §9.10 Camera Overlay: close on top, the preview with a frame for the box front,
 * and below it the guide, the privacy note, the shutter and the gallery button.
 * Text sits on the dark control areas, never on the moving preview.
 */
export function CameraOverlay({ preview, onClose, onShutter, onGallery, busy = false, shutterDisabled = false }: Props) {
  const shutterOff = busy || shutterDisabled;
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, { backgroundColor: t.color.bg.media }]}>
      {/* ① Top control area */}
      <View style={{ paddingTop: insets.top, paddingHorizontal: t.layout.tight }}>
        <MediaIconButton icon={X} label="Close camera" onPress={onClose} />
      </View>

      {/* ② Preview + ③ frame (decoration, hidden from screen readers) */}
      <View style={[styles.flex, styles.clip]}>
        {preview}
        <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, styles.center]}>
          <View
            style={{
              width: '80%',
              aspectRatio: 4 / 3,
              borderRadius: t.radii.card,
              borderWidth: t.strokes.strong,
              borderColor: t.color.icon.onMedia,
            }}
          />
        </View>
      </View>

      {/* ④ Bottom control area */}
      <View
        style={{
          paddingTop: t.layout.insetSheet,
          paddingBottom: insets.bottom + t.layout.safeBottomExtra,
          paddingHorizontal: t.layout.screenMargin,
          gap: t.layout.gapStack,
        }}
      >
        {busy ? (
          <LoadingIndicator
            tone="onMedia"
            message="Reading the package…"
            laterMessage="Almost there. This can take up to 10 seconds."
            laterMs={LONG_WAIT_MS}
          />
        ) : (
          <>
            {/* ⑤ guide: read first when the screen opens */}
            <AppText color="onMedia" accessibilityLiveRegion="polite" style={styles.centerText}>
              Fit the front of the box in the frame
            </AppText>
            {/* ⑥ privacy note (기획서2 §8) */}
            <AppText variant="caption" color="onMedia" style={styles.centerText}>
              Only the package, please. No faces or prescriptions.
            </AppText>
          </>
        )}

        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          {/* ⑧ gallery */}
          <MediaIconButton icon={Images} label="Choose from gallery" onPress={onGallery} disabled={busy} />
          {/* ⑦ shutter */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take photo"
            accessibilityState={{ disabled: shutterOff }}
            disabled={shutterOff}
            onPress={onShutter}
            style={({ pressed }) => ({
              width: t.sizes.shutter,
              height: t.sizes.shutter,
              borderRadius: t.radii.pill,
              backgroundColor: pressed ? t.color.action.shutter.bgPressed : t.color.action.shutter.bg,
              opacity: shutterOff ? t.opacities.disabled : 1,
            })}
          />
          {/* keeps the shutter centred */}
          <View style={{ width: t.sizes.touchMin }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  clip: { overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  centerText: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
});
