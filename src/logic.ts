import type { Level } from './theme';

/** "HH:MM" -> minutos desde a meia-noite. */
export function toMinutes(hhmm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return NaN;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : NaN;
}

export function isValidTime(hhmm: string): boolean {
  return !Number.isNaN(toMinutes(hhmm));
}

/** Horário de silêncio; aceita janelas que atravessam a meia-noite (ex.: 22:00 a 07:00). */
export function isQuiet(now: Date, start: string, end: string): boolean {
  const s = toMinutes(start);
  const e = toMinutes(end);
  if (Number.isNaN(s) || Number.isNaN(e) || s === e) return false;
  const n = now.getHours() * 60 + now.getMinutes();
  return s < e ? n >= s && n < e : n >= s || n < e;
}

/** Nada expira: o atraso é contado até a resposta ou até agora. */
export function delayMinutes(sentAt: number, answeredAt: number | undefined, now = Date.now()): number {
  return Math.max(0, Math.round(((answeredAt ?? now) - sentAt) / 60000));
}

/** Espessura da borda do alerta. Em "reduzir cor" a borda também distingue o nível. */
export function alertBorderWidth(level: Level, reduceColor: boolean): number {
  return reduceColor ? [1.5, 2.5, 3.5][level - 1] : 1.5;
}

export type ConfigChange = { key: string; from: unknown; to: unknown };

/** Só o que mudou de fato; assim o log de configuração não enche de gravações iguais. */
export function diffConfig<T extends Record<string, unknown>>(prev: T, patch: Partial<T>): ConfigChange[] {
  return Object.entries(patch)
    .filter(([k, v]) => JSON.stringify(prev[k]) !== JSON.stringify(v))
    .map(([key, to]) => ({ key, from: prev[key], to }));
}

export type Pause = { from: number; to?: number };

/** Abre um período ao pausar e fecha o aberto ao retomar. */
export function logPause(pauses: Pause[], paused: boolean, now: number): Pause[] {
  const open = pauses.findIndex((p) => p.to === undefined);
  if (paused) return open === -1 ? [...pauses, { from: now }] : pauses;
  return pauses.map((p, i) => (i === open ? { ...p, to: now } : p));
}

export const REVIEW_DAYS = 14;

/** Pede revisão dos ajustes se a última mudança ou conferência foi há `days` dias ou mais. */
export function reviewDue(lastChange: number | undefined, lastReview: number | undefined, now = Date.now(), days = REVIEW_DAYS): boolean {
  const base = Math.max(lastChange ?? 0, lastReview ?? 0);
  return base > 0 && now - base >= days * 86400000;
}

export type AskRules = {
  paused: boolean;
  quietStart: string;
  quietEnd: string;
  minIntervalMin: number;
  maxPerDay: number;
};

export type AskDecision = { ok: true } | { ok: false; reason: string };

/** Regras de segurança do Quadro de regras do Cap. 7 aplicadas antes de enviar uma pergunta. */
export function canAsk(now: Date, rules: AskRules, sentTimes: number[]): AskDecision {
  if (rules.paused) return { ok: false, reason: 'Estudo em pausa.' };
  if (isQuiet(now, rules.quietStart, rules.quietEnd)) return { ok: false, reason: 'Horário de silêncio.' };
  const t = now.getTime();
  const last = Math.max(-Infinity, ...sentTimes);
  if (t - last < rules.minIntervalMin * 60000) {
    return { ok: false, reason: `Intervalo mínimo de ${rules.minIntervalMin} min.` };
  }
  const dayStart = new Date(now).setHours(0, 0, 0, 0);
  if (sentTimes.filter((s) => s >= dayStart).length >= rules.maxPerDay) {
    return { ok: false, reason: `Limite de ${rules.maxPerDay} perguntas por dia.` };
  }
  return { ok: true };
}
