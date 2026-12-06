import { describe, expect, test } from 'bun:test';
import { alerts, getColors, getType, presets, type, type PresetId, type ThemeName } from './theme';

// Contraste WCAG 2.x entre duas cores "#RRGGBB".
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const themes: ThemeName[] = ['light', 'dark'];

for (const [id, byTheme] of Object.entries(presets)) {
  for (const theme of themes) {
    const c = byTheme[theme];
    describe(`${id} ${theme}`, () => {
      test('texto com pelo menos 4,5:1', () => {
        expect(ratio(c.text, c.bg)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(c.text, c.surface)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(c.textMuted, c.bg)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(c.textMuted, c.surface)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(c.onPrimary, c.primary)).toBeGreaterThanOrEqual(4.5);
      });
      test('componentes e símbolo com pelo menos 3:1', () => {
        for (const k of ['primary', 'borderInput', 'focus', 'brand', 'ringInner'] as const) {
          expect(ratio(c[k], c.bg)).toBeGreaterThanOrEqual(3);
        }
      });
      test('modo reduzir cor: alerta legível e com borda visível sobre a tela', () => {
        const r = getColors(theme, true, id as PresetId);
        for (const a of Object.values(r.alert)) {
          expect(ratio(a.text, a.bg)).toBeGreaterThanOrEqual(4.5);
          expect(ratio(a.text, r.bg)).toBeGreaterThanOrEqual(3);
        }
        expect(ratio(r.accent, r.bg)).toBeGreaterThanOrEqual(3);
      });
      test('alertas legíveis sobre a tela', () => {
        for (const a of Object.values(alerts[theme].alert)) {
          expect(ratio(a.text, a.bg)).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }
}

describe('getType (fonte e tamanho do texto)', () => {
  test('padrão mantém a escala original', () => {
    const t = getType();
    expect(t.body).toEqual({ fontFamily: type.body.fontFamily, fontSize: 16, lineHeight: 26 });
    expect(t.h1.fontFamily).toBe(type.h1.fontFamily);
  });

  test('tamanho escala fonte e entrelinha', () => {
    const t = getType('atkinson', 'muito-grande');
    expect(t.body.fontSize).toBe(Math.round(16 * 1.3));
    expect(t.body.lineHeight).toBe(Math.round(26 * 1.3));
  });

  test('fonte do sistema tira a família e usa negrito por peso', () => {
    const t = getType('sistema');
    expect(t.body.fontFamily).toBeUndefined();
    expect(t.bodyBold.fontFamily).toBeUndefined();
    expect(t.bodyBold.fontWeight).toBe('700');
    expect(t.wordmark.fontFamily).toBe(type.wordmark.fontFamily);
  });
});
