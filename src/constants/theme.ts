/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import "@/global.css";

import { Platform } from "react-native";

export const displayFont = "Cormorant Garamond";

export const palette = {
  background: "#F7F9F8",
  panel: "#FFFFFF",
  border: "#DDE6E2",
  text: "#162520",
  muted: "#53645D",
  accent: "#116E58",
  accentText: "#FFFFFF",
  danger: "#A62935",
  tint: "#E4F2EC",
  tile: "#E4F2EC",
  pressedAccent: "#0D5746",
  scrim: "rgba(0, 0, 0, 0.72)",
};

export const borders = {
  thin: 1,
  card: 1.5,
  focus: 2,
  radiusCard: 18,
  radiusFrame: 28,
  radiusTile: 12,
  radiusAdd: 14,
  radiusPill: 999,
  shadow: "0px 2px 6px rgba(22, 37, 32, 0.08)",
} as const;

export const cardSurface = {
  backgroundColor: palette.panel,
  borderColor: palette.border,
  borderWidth: borders.card,
  borderRadius: borders.radiusCard,
  boxShadow: borders.shadow,
};

const themeColors = {
  text: palette.text,
  background: palette.background,
  backgroundElement: palette.panel,
  backgroundSelected: palette.tint,
  textSecondary: palette.muted,
};

export const Colors = { light: themeColors, dark: themeColors } as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "var(--font-display)",
    serif: "var(--font-serif)",
    rounded: "var(--font-rounded)",
    mono: "var(--font-mono)",
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
