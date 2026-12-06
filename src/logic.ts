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

/** Estado com o ícone escolhido pela pessoa, se houver. O texto vem sempre junto. */
export function withIcon(state: string, icons: Record<string, string>): string {
  return icons[state] ? `${icons[state]} ${state}` : state;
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

/** Pedido de saída é definitivo: depois dele a pausa não pode ser desligada. */
export function canResume(exitRequestedAt?: number): boolean {
  return exitRequestedAt === undefined;
}

export type Slot = { at: number; trigger: 'temporal' | 'aleatorio' };

export type PlanRules = {
  quietStart: string;
  quietEnd: string;
  minIntervalMin: number;
  maxPerDay: number;
  /** Horários fixos (gatilho temporal), "HH:MM". */
  temporalTimes: string[];
  /** Quantas perguntas sorteadas por dia, dentro de randomStart a randomEnd. */
  randomCount: number;
  randomStart: string;
  randomEnd: string;
};

/** PRNG pequeno com semente: o mesmo plano sai igual até a configuração mudar. */
function rng(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string): number {
  let h = 0;
  for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
  return h;
}

/**
 * Planeja perguntas temporais e aleatórias para os próximos `days` dias.
 * Respeita silêncio, intervalo mínimo e máximo por dia; nada antes de `notBefore`.
 * `taken` são perguntas já enviadas (contam para o intervalo e o máximo do dia).
 */
export function planDays(now: number, days: number, rules: PlanRules, taken: number[], seed: number, notBefore = now): Slot[] {
  const from = Math.max(now, notBefore);
  const rand = rng(seed);
  const gap = rules.minIntervalMin * 60000;
  const occupied = [...taken];
  const slots: Slot[] = [];
  const rs = toMinutes(rules.randomStart);
  const re = toMinutes(rules.randomEnd);

  for (let d = 0; d < days; d++) {
    const base = new Date(now);
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() + d);
    const start = base.getTime();
    const end = new Date(base).setDate(base.getDate() + 1);
    const at = (min: number) => new Date(base).setHours(0, min, 0, 0);
    const count = () => occupied.filter((o) => o >= start && o < end).length;
    const fits = (t: number) =>
      t >= from && count() < rules.maxPerDay && !isQuiet(new Date(t), rules.quietStart, rules.quietEnd) && occupied.every((o) => Math.abs(o - t) >= gap);
    const add = (t: number, trigger: Slot['trigger']) => {
      occupied.push(t);
      slots.push({ at: t, trigger });
    };

    for (const time of [...rules.temporalTimes].sort()) {
      const t = at(toMinutes(time));
      if (fits(t)) add(t, 'temporal');
    }
    if (re > rs) {
      for (let i = 0; i < rules.randomCount; i++) {
        for (let tries = 0; tries < 20; tries++) {
          const t = at(rs + Math.floor(rand() * (re - rs)));
          if (fits(t)) {
            add(t, 'aleatorio');
            break;
          }
        }
      }
    }
  }
  return slots.sort((a, b) => a.at - b.at);
}

/** Separa o que já venceu do que ainda vai chegar. */
export function splitDue(slots: Slot[], now: number): { due: Slot[]; rest: Slot[] } {
  return { due: slots.filter((s) => s.at <= now), rest: slots.filter((s) => s.at > now) };
}

export const CRISIS_HOURS = 2;

/** Depois de um episódio de intensidade 3 não há perguntas por CRISIS_HOURS; devolve até quando, se ainda vale. */
export function crisisUntil(
  entries: { kind: string; at: number; data: Record<string, string | number> }[],
  now: number,
): number | undefined {
  const last = entries.filter((e) => e.kind === 'episodio' && e.data.intensidade === 3).at(-1);
  const until = last ? last.at + CRISIS_HOURS * 3600000 : 0;
  return until > now ? until : undefined;
}
