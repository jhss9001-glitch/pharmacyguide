/* Text styles (DESIGN2.md v3.1.0 §4.3). */
import type { TextStyle } from 'react-native';
import { fontFamily as f, fontSize as fs, lineHeight as lh } from './primitives';

const style = (fontFamily: string, fontSize: number, lineHeight: number): TextStyle => ({ fontFamily, fontSize, lineHeight });

export const textStyles = {
  heading1: style(f.uiBold, fs.xxl, lh.xxxl),
  heading2: style(f.uiBold, fs.xl, lh.xxl),
  heading3: style(f.uiBold, fs.l, lh.xl),
  heading4: style(f.uiBold, fs.m, lh.l),
  body1: style(f.uiRegular, fs.s, lh.m),
  body2: style(f.uiRegular, fs.xs, lh.s),
  body2Ko: style(f.ko, fs.xs, lh.s),
  /** Korean privacy policy (계획_개인정보): Pretendard Regular only, so headings are larger, not bold. */
  heading4Ko: style(f.ko, fs.m, lh.l),
  body1Ko: style(f.ko, fs.s, lh.m),
  label: style(f.uiMedium, fs.s, lh.m),
  detail1: style(f.uiMedium, fs.xs, lh.xs),
  detail2: style(f.uiMedium, fs.xxs, lh.xxs),
  caption: style(f.uiRegular, fs.xxs, lh.xxs),
  /** v3.1.0: uppercase section label ("RECENTLY VIEWED"). */
  overline: { ...style(f.uiBold, fs.xxs, lh.xxs), letterSpacing: 1 },
} as const;

/** DESIGN2 §4.3: follow the system font scale up to 200%. */
export const MAX_FONT_SCALE = 2;
