import { useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

type Props = {
  message: string;
  /** Show nothing until this many ms have passed, so quick loads don't flicker (계획 D5). */
  delayMs?: number;
  /** After `laterMs`, switch to this message (DESIGN2 §9.13 Long Wait). It is read out again. */
  laterMessage?: string;
  laterMs?: number;
  /** `onMedia` = on the dark camera control area (DESIGN2 §9.10). */
  tone?: 'default' | 'onMedia';
};

/** DESIGN2 §9.13. Spinner hidden from screen readers; message read politely. Reduce motion → message only. */
export function LoadingIndicator({ message, delayMs = 0, laterMessage, laterMs = 5000, tone = 'default' }: Props) {
  const t = useTheme();
  const [visible, setVisible] = useState(delayMs === 0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [late, setLate] = useState(false);

  useEffect(() => {
    if (!laterMessage) return;
    const id = setTimeout(() => setLate(true), laterMs);
    return () => clearTimeout(id);
  }, [laterMessage, laterMs]);

  useEffect(() => {
    if (delayMs === 0) return;
    const id = setTimeout(() => setVisible(true), delayMs);
    return () => clearTimeout(id);
  }, [delayMs]);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (active) setReduceMotion(v);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!visible) return null;
  return (
    <View style={{ alignItems: 'center', gap: t.layout.gapStack, paddingHorizontal: t.layout.screenMargin }}>
      {reduceMotion ? null : (
        <View accessible={false} importantForAccessibility="no-hide-descendants">
          <ActivityIndicator size={t.sizes.progress} color={tone === 'onMedia' ? t.color.icon.onMedia : t.color.icon.secondary} />
        </View>
      )}
      <AppText color={tone === 'onMedia' ? 'onMedia' : 'secondary'} accessibilityLiveRegion="polite" style={{ textAlign: 'center' }}>
        {late && laterMessage ? laterMessage : message}
      </AppText>
    </View>
  );
}
