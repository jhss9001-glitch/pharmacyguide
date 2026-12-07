/* Public theme API. Screens and components import tokens from here only (never primitives.ts). */
import { color, layout, opacities, radii, sizes, strokes } from './semantic';
import { MAX_FONT_SCALE, textStyles } from './textStyles';
import { shadows } from './shadows';

export const theme = { color, layout, sizes, radii, strokes, opacities, text: textStyles, shadows, maxFontScale: MAX_FONT_SCALE } as const;
export type Theme = typeof theme;

/** Light mode only in the MVP; switch objects here when dark mode is turned on. */
export function useTheme(): Theme {
  return theme;
}
