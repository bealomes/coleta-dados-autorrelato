import type { TextStyle } from 'react-native';

export type ThemeName = 'light' | 'dark';
export type Level = 1 | 2 | 3;

export type Colors = {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  brand: string;
  brandWeak: string;
  accent: string;
  borderInput: string;
  focus: string;
  /** Anel interno (estabilidade) do símbolo Halo. */
  ringInner: string;
  alert: Record<Level, { bg: string; text: string }>;
};

/** Tokens da especificação de design (docs/design-spec.md, seção 4.1). */
export const palettes: Record<ThemeName, Colors> = {
  light: {
    bg: '#F1EBDD',
    surface: '#DCE8E6',
    text: '#2B3A39',
    textMuted: '#4A5F5D',
    primary: '#4A726D',
    onPrimary: '#F1EBDD',
    brand: '#5B8580',
    brandWeak: '#A9C4BF',
    accent: '#AA7A38',
    borderInput: '#6F8985',
    focus: '#4A726D',
    ringInner: '#4A726D',
    alert: {
      1: { bg: '#EFE3C8', text: '#5A4218' },
      2: { bg: '#EBCFB4', text: '#5A3320' },
      3: { bg: '#E3B8AA', text: '#5A2A24' },
    },
  },
  dark: {
    bg: '#2F4B4B',
    surface: '#3A5757',
    text: '#E8EFEC',
    textMuted: '#B7CBC6',
    primary: '#9CC2BA',
    onPrimary: '#2F4B4B',
    brand: '#9CC2BA',
    brandWeak: '#6E9690',
    accent: '#E0B97B',
    borderInput: '#7FA19B',
    focus: '#CFE0DB',
    ringInner: '#CFE0DB',
    alert: {
      1: { bg: '#5A5033', text: '#F0E4C4' },
      2: { bg: '#6B4A38', text: '#F2DCCB' },
      3: { bg: '#70403C', text: '#F4D8D2' },
    },
  },
};

/** Modo "reduzir cor" (seção 4.4): sem âmbar e sem tons de alerta, só a família esverdeada. */
export function getColors(theme: ThemeName, reduceColor: boolean): Colors {
  const c = palettes[theme];
  if (!reduceColor) return c;
  const neutral = { bg: c.surface, text: c.text };
  return { ...c, accent: c.textMuted, alert: { 1: neutral, 2: neutral, 3: neutral } };
}

const FONT = 'AtkinsonHyperlegible_400Regular';
const FONT_BOLD = 'AtkinsonHyperlegible_700Bold';

/** Escala tipográfica (seção 5.2). React Native usa entrelinha absoluta. */
export const type = {
  h1: { fontFamily: FONT_BOLD, fontSize: 28, lineHeight: 36 },
  h2: { fontFamily: FONT_BOLD, fontSize: 22, lineHeight: 30 },
  h3: { fontFamily: FONT_BOLD, fontSize: 18, lineHeight: 25 },
  body: { fontFamily: FONT, fontSize: 16, lineHeight: 26 },
  bodyBold: { fontFamily: FONT_BOLD, fontSize: 16, lineHeight: 26 },
  caption: { fontFamily: FONT, fontSize: 14, lineHeight: 21 },
  wordmark: { fontFamily: 'Nunito_600SemiBold', fontSize: 22, lineHeight: 28 },
} satisfies Record<string, TextStyle>;

export const MIN_TOUCH = 44;
export const MAX_TEXT_WIDTH = 560; // cerca de 70 caracteres em corpo 16
