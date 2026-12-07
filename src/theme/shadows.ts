/* Shadows (DESIGN2.md v3.0.0 §8). boxShadow works on Android with the New Architecture. */
import type { ViewStyle } from 'react-native';

export const shadows = {
  raised: { boxShadow: '0 1px 2px rgba(32,36,35,0.06), 0 2px 8px rgba(32,36,35,0.06)' },
  overlay: { boxShadow: '0 8px 24px rgba(32,36,35,0.16)' },
  /** v3.1.0: controls that sit over the edge of the home hero (navy 900 tint). */
  float: { boxShadow: '0 4px 16px rgba(27,48,67,0.16)' },
} satisfies Record<string, ViewStyle>;
