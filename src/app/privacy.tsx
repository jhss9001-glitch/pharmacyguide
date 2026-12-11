import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { TopAppBar } from '@/components/TopAppBar';
import { getPrivacyPolicy, otherLang } from '@/data/privacy';
import type { PolicyLang } from '@/data/types';
import { useTheme } from '@/theme';

/** P-1 Privacy policy (계획_개인정보): English by default, Korean on request. Text is bundled, so no loading or error state. */
export default function PrivacyScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  const [lang, setLang] = useState<PolicyLang>('en');
  const [scrolled, setScrolled] = useState(false);
  const p = getPrivacyPolicy(lang);
  const ko = lang === 'ko';
  const heading = ko ? 'heading4Ko' : 'heading4';
  const body = ko ? 'body1Ko' : 'body1';
  const langProps = ko ? ({ accessibilityLanguage: 'ko' } as const) : {};

  const switchLang = () => {
    setLang(otherLang(lang));
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const bullets = (items: string[]) =>
    items.map((b, i) => (
      <View key={i} style={[styles.row, { gap: t.layout.gapInline }]}>
        <AppText variant={body} color="secondary" importantForAccessibility="no">
          •
        </AppText>
        <AppText variant={body} style={styles.flex} {...langProps}>
          {b}
        </AppText>
      </View>
    ));

  return (
    <View style={[styles.flex, { backgroundColor: t.color.bg.canvas }]}>
      <TopAppBar title="Privacy policy" divider={scrolled} />
      <ScrollView
        ref={scroll}
        onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 0)}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingHorizontal: t.layout.screenMargin,
          paddingTop: t.layout.gapStack,
          paddingBottom: insets.bottom + t.layout.safeBottomExtra,
          gap: t.layout.gapStack,
        }}
      >
        <View style={[styles.row, styles.between]}>
          <AppText variant="caption" color="secondary" style={styles.flex} {...langProps}>
            {`${p.effectiveLabel} ${p.effectiveDate} · v${p.version}`}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={p.switchA11y}
            onPress={switchLang}
            style={({ pressed }) => [styles.switch, { minHeight: t.sizes.touchMin, paddingLeft: t.layout.gapInline, opacity: pressed ? t.opacities.pressed : 1 }]}
          >
            <AppText variant={ko ? 'label' : 'body1Ko'} color="link" style={styles.underline}>
              {p.switchLabel}
            </AppText>
          </Pressable>
        </View>

        {ko ? (
          <AppText variant="heading4Ko" accessibilityRole="header" {...langProps}>
            {p.title}
          </AppText>
        ) : null}

        {p.intro.map((para, i) => (
          <AppText key={i} variant={body} {...langProps}>
            {para}
          </AppText>
        ))}

        {p.sections.map((s) => (
          <View key={s.heading} style={{ gap: t.layout.gapInline, marginTop: t.layout.gapStack }}>
            <AppText variant={heading} accessibilityRole="header" {...langProps}>
              {s.heading}
            </AppText>
            {s.paragraphs.map((para, i) => (
              <AppText key={i} variant={body} {...langProps}>
                {para}
              </AppText>
            ))}
            {s.bullets ? bullets(s.bullets) : null}
          </View>
        ))}

        <View style={{ gap: t.layout.gapInline, marginTop: t.layout.gapStack }}>
          <AppText variant={heading} accessibilityRole="header" {...langProps}>
            {p.contactHeading}
          </AppText>
          {p.contact.map((c) => (
            <AppText key={c} variant={body} {...langProps}>
              {c}
            </AppText>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row' },
  between: { justifyContent: 'space-between', alignItems: 'center' },
  switch: { justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
});
