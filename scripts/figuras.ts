// Gera docs/figuras/paletas.svg a partir de src/theme.ts: 5 paletas em tema claro, escuro e com menos cor.
// Uso: bun run figuras (depois converta para PNG, ver README).
import { writeFileSync } from 'node:fs';
import { getColors, PRESET_NAMES, type Colors, type Level, type PresetId, type ThemeName } from '../src/theme';

const COLS: { title: string; theme: ThemeName; reduce: boolean }[] = [
  { title: 'Claro', theme: 'light', reduce: false },
  { title: 'Escuro', theme: 'dark', reduce: false },
  { title: 'Menos cor (claro)', theme: 'light', reduce: true },
];
const W = 280;
const H = 170;
const GAP = 16;
const LEFT = 150;
const TOP = 40;
const SHAPES = ['●', '▲', '■'];
const BORDER = [1.5, 2.5, 3.5];

const cell = (c: Colors, reduce: boolean, x: number, y: number): string => {
  const chips = ([1, 2, 3] as Level[])
    .map((l, i) => {
      const a = c.alert[l];
      return `<rect x="${x + 12 + i * 86}" y="${y + 122}" width="78" height="34" rx="6" fill="${a.bg}" stroke="${a.text}" stroke-width="${reduce ? BORDER[i] : 1.5}"/>
<text x="${x + 20 + i * 86}" y="${y + 144}" font-size="14" fill="${a.text}">${SHAPES[i]} Nível ${l}</text>`;
    })
    .join('\n');
  return `<g font-family="Atkinson Hyperlegible, Arial, sans-serif">
<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="10" fill="${c.bg}" stroke="${c.borderInput}" stroke-width="1.5"/>
<rect x="${x + 12}" y="${y + 12}" width="${W - 24}" height="62" rx="8" fill="${c.surface}"/>
<text x="${x + 24}" y="${y + 40}" font-size="18" font-weight="700" fill="${c.text}">Como você está?</text>
<text x="${x + 24}" y="${y + 62}" font-size="14" fill="${c.textMuted}">Responda quando puder.</text>
<rect x="${x + 12}" y="${y + 82}" width="120" height="30" rx="6" fill="${c.primary}"/>
<text x="${x + 24}" y="${y + 102}" font-size="14" font-weight="700" fill="${c.onPrimary}">Registrar</text>
${chips}
</g>`;
};

const ids = Object.keys(PRESET_NAMES) as PresetId[];
const width = LEFT + COLS.length * (W + GAP);
const height = TOP + ids.length * (H + GAP);
const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`, `<rect width="100%" height="100%" fill="#FFFFFF"/>`];
COLS.forEach((col, ci) =>
  parts.push(`<text x="${LEFT + ci * (W + GAP) + W / 2}" y="26" font-size="16" font-weight="700" text-anchor="middle" font-family="Arial, sans-serif" fill="#222">${col.title}</text>`),
);
ids.forEach((id, ri) => {
  const y = TOP + ri * (H + GAP);
  parts.push(`<text x="8" y="${y + H / 2}" font-size="15" font-family="Arial, sans-serif" fill="#222">${PRESET_NAMES[id]}</text>`);
  COLS.forEach((col, ci) => parts.push(cell(getColors(col.theme, col.reduce, id), col.reduce, LEFT + ci * (W + GAP), y)));
});
parts.push('</svg>');
writeFileSync('docs/figuras/paletas.svg', parts.join('\n'));
console.log('docs/figuras/paletas.svg');
