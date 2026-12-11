/* Semantic tokens (DESIGN2.md v3.1.0 §3.5, §5.2, §6). Light mode only for the MVP (§11.2). */
import { palette as p, radius as r, size as z, space as s, stroke as st, opacity as o } from './primitives';

export const color = {
  text: {
    primary: p.navy[900],
    secondary: p.gray[700],
    disabled: p.gray[400],
    inverse: p.base.white,
    onCta: p.navy[900],
    onHero: p.base.white,
    onHeroSecondary: p.teal[200],
    onHeroAccent: p.teal[500],
    supplement: p.coral[700],
    brand: p.teal[700],
    link: p.info[700],
    info: p.info[700],
    negative: p.negative[700],
    caution: p.caution[800],
    /** Camera screen text on bg.media (DESIGN2 §3.5). */
    onMedia: p.base.white,
  },
  bg: {
    canvas: p.sand[50],
    hero: p.navy[900],
    surface: p.base.white,
    subtle: p.gray[100],
    inverse: p.gray[900],
    brandSubtle: p.teal[50],
    infoSubtle: p.info[50],
    negativeSubtle: p.negative[50],
    cautionSubtle: p.caution[50],
    scrim: p.overlay[48],
    /** Camera screen control areas, dark in every mode. */
    media: p.gray[900],
  },
  border: {
    subtle: p.sand[100],
    default: p.gray[600],
    strong: p.navy[900],
    focus: p.info[600],
    negative: p.negative[600],
  },
  icon: {
    primary: p.navy[900],
    secondary: p.gray[700],
    disabled: p.gray[400],
    inverse: p.base.white,
    onCta: p.navy[900],
    brand: p.teal[600],
    negative: p.negative[600],
    caution: p.caution[600],
    info: p.info[600],
    onMedia: p.base.white,
  },
  /** Decorative marks (kind dot, section rule). The kind is always also written as text (WCAG 1.4.1). */
  mark: {
    medicine: p.teal[500],
    supplement: p.coral[500],
    accent: p.coral[500],
  },
  action: {
    cta: { bg: p.teal[500], bgPressed: p.teal[400] },
    primary: { bg: p.gray[900], bgPressed: p.gray[700] },
    secondary: { bg: p.base.white, bgPressed: p.gray[100] },
    disabled: { bg: p.gray[100] },
    /** Camera shutter: a plain circle, so its edge contrast on bg.media counts (WCAG 1.4.11). */
    shutter: { bg: p.base.white, bgPressed: p.gray[300] },
  },
} as const;

export const layout = {
  screenMargin: s.s,
  gapInline: s.xs,
  gapStack: s.s,
  gapButton: s.xs,
  inset: s.s,
  insetSheet: s.m,
  insetControl: s.s,
  insetCompact: s.xs,
  section: s.l,
  focusOffset: s.xxxs,
  /** Extra space added on top of the device bottom inset (layout/safe-bottom). */
  safeBottomExtra: s.s,
  tight: s.xxs,
} as const;

export const sizes = {
  iconS: z.xs,
  iconM: z.s,
  iconXl: z.xl,
  badge: z.s,
  chip: z.l,
  touchMin: z.xl,
  controlMedium: z.xl,
  controlLarge: z.xxl,
  appBar: z.xxl,
  listItem: z.xxxl,
  progress: z.m,
  /** v3.1.0: app mark tile in the Home hero. */
  brandMark: z.m,
  /** Bottom sheet handle: width size/l 40, height space/xxs 4 (DESIGN2 §6.1). */
  sheetHandleWidth: z.l,
  sheetHandleHeight: s.xxs,
  /** Camera shutter diameter (DESIGN2 §9.10). */
  shutter: z.xxxl,
} as const;

export const radii = {
  control: r.m,
  banner: r.m,
  card: r.l,
  sheet: r.xl,
  chip: r.full,
  pill: r.full,
  /** v3.1.0: Home hero bottom corners and the app mark tile. */
  hero: r.xl,
  brandMark: r.s,
  handle: r.full,
} as const;

export const strokes = { default: st.xs, strong: st.s } as const;
export const opacities = { pressed: o[50], disabled: o[40] } as const;
