import { Text, type TextProps } from 'react-native';
import { useTheme, type Theme } from '@/theme';

type Props = TextProps & {
  variant?: keyof Theme['text'];
  color?: keyof Theme['color']['text'];
};

/** Text with a DESIGN2 text style and a text color token. Follows the system font scale (R17). */
export function AppText({ variant = 'body1', color = 'primary', style, ...rest }: Props) {
  const t = useTheme();
  return <Text maxFontSizeMultiplier={t.maxFontScale} style={[t.text[variant], { color: t.color.text[color] }, style]} {...rest} />;
}
