/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const MedosColors = {
  navy: '#1C2833',
  navyDeep: '#0B1F1B',
  teal: '#117A65',
  tealDark: '#0E6655',
  cyan: '#2FAF96',
  mint: '#E8F8F5',
  cloud: '#F2F4F4',
  mist: '#F7FAF9',
  frost: '#E8F8F5',
  ink: '#1C2833',
  slate: '#7F8C8D',
  line: '#E3ECEA',
  star: '#F1C40F',
  danger: '#D64545',
  success: '#1E9E6A',
  white: '#FFFFFF',
} as const;

export type ThemePalette = {
  text: string;
  background: string;
  backgroundElement: string;
  backgroundSelected: string;
  textSecondary: string;
  border: string;
  card: string;
};

export const Colors: { light: ThemePalette; dark: ThemePalette } = {
  light: {
    text: MedosColors.ink,
    background: '#FFFFFF',
    backgroundElement: MedosColors.cloud,
    backgroundSelected: MedosColors.mint,
    textSecondary: MedosColors.slate,
    border: MedosColors.line,
    card: '#FFFFFF',
  },
  dark: {
    text: '#F4FAF8',
    background: '#081714',
    backgroundElement: '#0F2420',
    backgroundSelected: '#15342D',
    textSecondary: '#9BB3AC',
    border: '#1D3A33',
    card: '#0F2420',
  },
};

export const Radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  pill: 999,
} as const;

export const Shadows = {
  card: {
    shadowColor: '#0E6655',
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 20,
    elevation: 3,
  },
  floating: {
    shadowColor: '#0E6655',
    shadowOpacity: 0.22,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 24,
    elevation: 8,
  },
  button: {
    shadowColor: '#117A65',
    shadowOpacity: 0.28,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 6,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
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
