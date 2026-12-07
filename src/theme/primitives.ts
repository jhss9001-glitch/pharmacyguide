/* Primitive tokens (DESIGN2.md v3.1.0 §3.2, §4.2, §5.1, §6). Only semantic.ts may import this file. */

export const palette = {
  teal: { 50: '#E7FCFA', 100: '#D4F7F4', 200: '#B2EDE8', 300: '#8BE1DB', 400: '#62D1CB', 500: '#1DBCB5', 600: '#009993', 700: '#007C77', 800: '#00635F', 900: '#004A47' },
  gray: { 50: '#F6FBFB', 100: '#EFF5F4', 200: '#E2E7E7', 300: '#D0D5D5', 400: '#B3B9B8', 500: '#909594', 600: '#787D7C', 700: '#5A5F5E', 800: '#3C4140', 900: '#202423' },
  positive: { 50: '#E9FDEF', 100: '#D8F8E2', 200: '#B9EFCA', 300: '#96E4B1', 400: '#73D498', 500: '#32B36E', 600: '#129757', 700: '#0C814A', 800: '#086639', 900: '#084D2A' },
  info: { 50: '#F2F7FF', 100: '#E4F0FF', 200: '#CBE2FF', 300: '#B0D2FF', 400: '#8EBFFF', 500: '#4C99F8', 600: '#377FD7', 700: '#2D6CB8', 800: '#225593', 900: '#19406F' },
  negative: { 50: '#FFF4F4', 100: '#FFE8E9', 200: '#FFD3D5', 300: '#FFBBBF', 400: '#FF9BA3', 500: '#FB4C6A', 600: '#DB3757', 700: '#BC2D49', 800: '#972239', 900: '#72192A' },
  caution: { 50: '#FFF5E9', 100: '#FFEBD3', 200: '#FFD8AA', 300: '#FEC377', 400: '#F3AC49', 500: '#FEA91E', 600: '#B67700', 700: '#945F00', 800: '#764B00', 900: '#593800' },
  /* v3.1.0 supporting colors (scripts/design/palette.mjs) */
  navy: { 50: '#F0F8FF', 100: '#E3F0FD', 200: '#CDE3F8', 300: '#B5D3F1', 400: '#9CC0E4', 500: '#79A3CB', 600: '#6289AE', 700: '#4E6F8F', 800: '#3D5872', 900: '#1B3043' },
  coral: { 50: '#FFF4F1', 100: '#FFE9E3', 200: '#FFD5C9', 300: '#FFBDAB', 400: '#FF9F85', 500: '#FE7551', 600: '#D55735', 700: '#B14426', 800: '#8D351D', 900: '#6B2715' },
  sand: { 50: '#FCF6ED', 100: '#F3EEE4', 200: '#E5DFD6', 300: '#D4CFC5', 400: '#C1BBB2', 500: '#A39E95', 600: '#89847B', 700: '#706B63', 800: '#59554D', 900: '#443F38' },
  base: { white: '#FFFFFF' },
  overlay: { 48: 'rgba(32,36,35,0.48)' },
} as const;

export const space = { xxxs: 2, xxs: 4, xs: 8, s: 16, m: 24, l: 32, xl: 40, xxl: 48, xxxl: 64 } as const;
export const size = { xxs: 16, xs: 20, s: 24, m: 32, l: 40, xl: 48, xxl: 56, xxxl: 64 } as const;
export const radius = { xs: 4, s: 8, m: 12, l: 16, xl: 24, full: 9999 } as const;
export const stroke = { xs: 1, s: 2 } as const;
export const opacity = { 50: 0.5, 40: 0.4 } as const;

export const fontSize = { xxs: 12, xs: 14, s: 16, m: 18, l: 20, xl: 24, xxl: 28 } as const;
export const lineHeight = { xxs: 18, xs: 20, s: 22, m: 24, l: 26, xl: 28, xxl: 34, xxxl: 40 } as const;

/* Font family names as registered with expo-font in app/_layout.tsx. */
export const fontFamily = {
  uiRegular: 'Inter_400Regular',
  uiMedium: 'Inter_500Medium',
  uiBold: 'Inter_700Bold',
  ko: 'Pretendard-Regular',
} as const;
