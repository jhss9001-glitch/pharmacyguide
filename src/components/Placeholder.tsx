import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { TopAppBar } from './TopAppBar';

/** Temporary screen body used until the real screen is built (계획_홈화면 D1). */
export function Placeholder({ title, message, children }: { title: string; message: string; children?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.color.bg.canvas }}>
      <TopAppBar title={title} />
      <View style={{ padding: t.layout.screenMargin, gap: t.layout.gapStack }}>
        <AppText color="secondary">{message}</AppText>
        {children}
      </View>
    </View>
  );
}
