import type { TextStyle } from 'react-native';

export type ThemeName = 'light' | 'dark';
export type Level = 1 | 2 | 3;

type AlertColors = Record<Level, { bg: string; text: string }>;

/** Cores que mudam de uma paleta para outra. Os alertas e o âmbar não mudam (ver `alerts`). */
export type Base = {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  brand: string;
  brandWeak: string;
  borderInput: string;
  focus: string;
  /** Anel interno (estabilidade) do símbolo Halo. */
  ringInner: string;
};

export type Colors = Base & { accent: string; alert: AlertColors };

export type PresetId = 'salvia' | 'azul' | 'lavanda' | 'argila' | 'grafite';

export const PRESET_NAMES: Record<PresetId, string> = {
  salvia: 'Sálvia (padrão)',
  azul: 'Azul acinzentado',
  lavanda: 'Lavanda',
  argila: 'Argila',
  grafite: 'Grafite',
};

/**
 * Paletas prontas. "salvia" segue docs/design-spec.md, seção 4.1. As outras seguem as mesmas
 * regras (sem preto nem branco puros, baixa saturação) e têm o contraste conferido em theme.test.ts.
 */
export const presets: Record<PresetId, Record<ThemeName, Base>> = {
  salvia: {
    light: {
      bg: '#F1EBDD', surface: '#DCE8E6', text: '#2B3A39', textMuted: '#4A5F5D',
      primary: '#4A726D', onPrimary: '#F1EBDD', brand: '#5B8580', brandWeak: '#A9C4BF',
      borderInput: '#6F8985', focus: '#4A726D', ringInner: '#4A726D',
    },
    dark: {
      bg: '#2F4B4B', surface: '#3A5757', text: '#E8EFEC', textMuted: '#B7CBC6',
      primary: '#9CC2BA', onPrimary: '#2F4B4B', brand: '#9CC2BA', brandWeak: '#6E9690',
      borderInput: '#7FA19B', focus: '#CFE0DB', ringInner: '#CFE0DB',
    },
  },
  azul: {
    light: {
      bg: '#E9EDF2', surface: '#D6E0EA', text: '#26323F', textMuted: '#475768',
      primary: '#3F6A8F', onPrimary: '#E9EDF2', brand: '#5580A6', brandWeak: '#A5BDD3',
      borderInput: '#6A86A0', focus: '#3F6A8F', ringInner: '#3F6A8F',
    },
    dark: {
      bg: '#2A3F52', surface: '#364C60', text: '#E6EDF3', textMuted: '#B5C6D5',
      primary: '#9DBFE0', onPrimary: '#2A3F52', brand: '#9DBFE0', brandWeak: '#6A8DAE',
      borderInput: '#7F9DB9', focus: '#D2E2F0', ringInner: '#D2E2F0',
    },
  },
  lavanda: {
    light: {
      bg: '#EEEAF2', surface: '#E0DBEA', text: '#33303F', textMuted: '#554F66',
      primary: '#675A8A', onPrimary: '#EEEAF2', brand: '#7F72A3', brandWeak: '#BDB4D3',
      borderInput: '#877DA3', focus: '#675A8A', ringInner: '#675A8A',
    },
    dark: {
      bg: '#3A3450', surface: '#474060', text: '#EDEAF3', textMuted: '#C4BDD6',
      primary: '#BDB2E0', onPrimary: '#3A3450', brand: '#BDB2E0', brandWeak: '#8A80AD',
      borderInput: '#9A90BC', focus: '#DDD6EF', ringInner: '#DDD6EF',
    },
  },
  argila: {
    light: {
      bg: '#F3EAE2', surface: '#EAD9CC', text: '#3B2F2A', textMuted: '#5F4E45',
      primary: '#8A5A44', onPrimary: '#F3EAE2', brand: '#A0705A', brandWeak: '#D3B5A5',
      borderInput: '#9A7767', focus: '#8A5A44', ringInner: '#8A5A44',
    },
    dark: {
      bg: '#4A3A34', surface: '#594740', text: '#F0E6DF', textMuted: '#D2BFB4',
      primary: '#E0B8A3', onPrimary: '#4A3A34', brand: '#E0B8A3', brandWeak: '#A38577',
      borderInput: '#B8978A', focus: '#F0DACC', ringInner: '#F0DACC',
    },
  },
  grafite: {
    light: {
      bg: '#ECECEA', surface: '#DDDEDC', text: '#2E3130', textMuted: '#505554',
      primary: '#4B5858', onPrimary: '#ECECEA', brand: '#6A7878', brandWeak: '#B3BCBC',
      borderInput: '#7C8888', focus: '#4B5858', ringInner: '#4B5858',
    },
    dark: {
      bg: '#353A3A', surface: '#424848', text: '#E9ECEB', textMuted: '#BCC4C3',
      primary: '#B4C4C3', onPrimary: '#353A3A', brand: '#B4C4C3', brandWeak: '#7C8A89',
      borderInput: '#8E9B9A', focus: '#DCE4E3', ringInner: '#DCE4E3',
    },
  },
};

/** Alertas e âmbar iguais em todas as paletas: o significado do nível não depende da paleta escolhida. */
export const alerts: Record<ThemeName, { accent: string; alert: AlertColors }> = {
  light: {
    accent: '#AA7A38',
    alert: {
      1: { bg: '#EFE3C8', text: '#5A4218' },
      2: { bg: '#EBCFB4', text: '#5A3320' },
      3: { bg: '#E3B8AA', text: '#5A2A24' },
    },
  },
  dark: {
    accent: '#E0B97B',
    alert: {
      1: { bg: '#5A5033', text: '#F0E4C4' },
      2: { bg: '#6B4A38', text: '#F2DCCB' },
      3: { bg: '#70403C', text: '#F4D8D2' },
    },
  },
};

/** Modo "reduzir cor" (seção 4.4): sem âmbar e sem tons de alerta, só a família da paleta escolhida. */
export function getColors(theme: ThemeName, reduceColor: boolean, preset: PresetId = 'salvia'): Colors {
  const base = presets[preset][theme];
  if (!reduceColor) return { ...base, ...alerts[theme] };
  const neutral = { bg: base.surface, text: base.text };
  return { ...base, accent: base.textMuted, alert: { 1: neutral, 2: neutral, 3: neutral } };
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

export type TypeVariant = keyof typeof type;

/** Fonte do texto: Atkinson Hyperlegible (padrão) ou a fonte do sistema (GAIA G05). */
export type FontChoice = 'atkinson' | 'sistema';
/** Tamanho do texto, em cima do tamanho do sistema (GAIA G05). */
export type TextSize = 'normal' | 'grande' | 'muito-grande';
export const TEXT_SCALE: Record<TextSize, number> = { normal: 1, grande: 1.15, 'muito-grande': 1.3 };

/** Escala tipográfica com a fonte e o tamanho escolhidos pela pessoa. O wordmark mantém a Nunito. */
export function getType(font: FontChoice = 'atkinson', size: TextSize = 'normal'): Record<keyof typeof type, TextStyle> {
  const k = TEXT_SCALE[size];
  const entries = (Object.keys(type) as (keyof typeof type)[]).map((name) => {
    const s = type[name];
    const family: TextStyle =
      font === 'atkinson' || name === 'wordmark' ? { fontFamily: s.fontFamily } : s.fontFamily === FONT_BOLD ? { fontWeight: '700' } : {};
    return [name, { ...family, fontSize: Math.round(s.fontSize * k), lineHeight: Math.round(s.lineHeight * k) }] as const;
  });
  return Object.fromEntries(entries) as Record<keyof typeof type, TextStyle>;
}

export const MIN_TOUCH = 44;
export const MAX_TEXT_WIDTH = 560; // cerca de 70 caracteres em corpo 16
