import { describe, expect, test } from 'bun:test';
import { alertBorderWidth, canAsk, crisisUntil, delayMinutes, diffConfig, isQuiet, logPause, planDays, reviewDue, canResume, splitDue, toMinutes, withIcon, type AskRules, type PlanRules } from './logic';

const at = (h: number, m = 0) => new Date(2026, 11, 3, h, m);

describe('toMinutes', () => {
  test('aceita HH:MM e rejeita lixo', () => {
    expect(toMinutes('07:30')).toBe(450);
    expect(Number.isNaN(toMinutes('24:00'))).toBe(true);
    expect(Number.isNaN(toMinutes('abc'))).toBe(true);
  });
});

describe('isQuiet', () => {
  test('janela no mesmo dia', () => {
    expect(isQuiet(at(13), '12:00', '14:00')).toBe(true);
    expect(isQuiet(at(14), '12:00', '14:00')).toBe(false);
  });
  test('janela que atravessa a meia-noite', () => {
    expect(isQuiet(at(23), '22:00', '07:00')).toBe(true);
    expect(isQuiet(at(6, 59), '22:00', '07:00')).toBe(true);
    expect(isQuiet(at(12), '22:00', '07:00')).toBe(false);
  });
  test('horário inválido nunca silencia', () => {
    expect(isQuiet(at(23), 'x', '07:00')).toBe(false);
  });
});

test('delayMinutes conta até a resposta ou até agora', () => {
  const sent = at(10).getTime();
  expect(delayMinutes(sent, at(10, 45).getTime())).toBe(45);
  expect(delayMinutes(sent, undefined, at(12).getTime())).toBe(120);
});

test('alertBorderWidth só varia no modo reduzir cor', () => {
  expect([1, 2, 3].map((l) => alertBorderWidth(l as 1 | 2 | 3, false))).toEqual([1.5, 1.5, 1.5]);
  expect([1, 2, 3].map((l) => alertBorderWidth(l as 1 | 2 | 3, true))).toEqual([1.5, 2.5, 3.5]);
});

describe('canAsk', () => {
  const rules: AskRules = { paused: false, quietStart: '22:00', quietEnd: '07:00', minIntervalMin: 60, maxPerDay: 2 };
  test('permite quando nada bloqueia', () => {
    expect(canAsk(at(10), rules, []).ok).toBe(true);
  });
  test('bloqueia em pausa, silêncio, intervalo e limite diário', () => {
    expect(canAsk(at(10), { ...rules, paused: true }, []).ok).toBe(false);
    expect(canAsk(at(23), rules, []).ok).toBe(false);
    expect(canAsk(at(10, 30), rules, [at(10).getTime()]).ok).toBe(false);
    expect(canAsk(at(15), rules, [at(8).getTime(), at(12).getTime()]).ok).toBe(false);
  });
  test('perguntas de ontem não contam no limite de hoje', () => {
    const yesterday = new Date(2026, 11, 2, 15).getTime();
    expect(canAsk(at(15), rules, [yesterday, yesterday]).ok).toBe(true);
  });
});

describe('diffConfig', () => {
  test('registra só o que mudou, com valor antigo e novo', () => {
    const prev = { a: 1, b: ['x'], c: 'k' };
    expect(diffConfig(prev, { a: 1, b: ['x', 'y'], c: 'k' })).toEqual([{ key: 'b', from: ['x'], to: ['x', 'y'] }]);
    expect(diffConfig(prev, { a: 1 })).toEqual([]);
  });
});

describe('logPause', () => {
  test('abre ao pausar e fecha ao retomar', () => {
    const open = logPause([], true, 10);
    expect(open).toEqual([{ from: 10 }]);
    expect(logPause(open, true, 11)).toEqual(open);
    expect(logPause(open, false, 20)).toEqual([{ from: 10, to: 20 }]);
    expect(logPause([], false, 20)).toEqual([]);
  });
});

describe('reviewDue', () => {
  const day = 86400000;
  test('só pede revisão depois do prazo e nunca sem base', () => {
    expect(reviewDue(undefined, undefined, 100 * day)).toBe(false);
    expect(reviewDue(day, undefined, 10 * day)).toBe(false);
    expect(reviewDue(day, undefined, 15 * day)).toBe(true);
    expect(reviewDue(day, 14 * day, 15 * day)).toBe(false);
  });
});

describe('planDays', () => {
  const rules: PlanRules = {
    quietStart: '22:00',
    quietEnd: '07:00',
    minIntervalMin: 90,
    maxPerDay: 4,
    temporalTimes: ['12:00', '18:00'],
    randomCount: 3,
    randomStart: '09:00',
    randomEnd: '20:00',
  };
  const now = at(8).getTime();
  const slots = planDays(now, 3, rules, [], 42);
  const min = (t: number) => new Date(t).getHours() * 60 + new Date(t).getMinutes();

  test('é determinístico para a mesma semente', () => {
    expect(planDays(now, 3, rules, [], 42)).toEqual(slots);
  });
  test('respeita silêncio, janela, intervalo e máximo por dia', () => {
    for (const s of slots) {
      expect(isQuiet(new Date(s.at), '22:00', '07:00')).toBe(false);
      if (s.trigger === 'aleatorio') expect(min(s.at) >= 540 && min(s.at) < 1200).toBe(true);
    }
    for (let i = 1; i < slots.length; i++) expect(slots[i].at - slots[i - 1].at).toBeGreaterThanOrEqual(90 * 60000);
    const perDay = new Map<number, number>();
    for (const s of slots) perDay.set(new Date(s.at).getDate(), (perDay.get(new Date(s.at).getDate()) ?? 0) + 1);
    for (const n of perDay.values()) expect(n).toBeLessThanOrEqual(4);
  });
  test('nada antes de notBefore e perguntas já enviadas contam', () => {
    const late = planDays(now, 1, rules, [], 42, at(19).getTime());
    expect(late.every((s) => s.at >= at(19).getTime())).toBe(true);
    expect(planDays(now, 1, { ...rules, maxPerDay: 1 }, [at(10).getTime()], 42)).toEqual([]);
  });
});

describe('canResume', () => {
  test('pedido de saída impede retomar', () => {
    expect(canResume(undefined)).toBe(true);
    expect(canResume(123)).toBe(false);
  });
});

describe('withIcon', () => {
  test('o texto do estado nunca some', () => {
    expect(withIcon('Calma', { Calma: '☾' })).toBe('☾ Calma');
    expect(withIcon('Calma', {})).toBe('Calma');
  });
});

describe('splitDue e crisisUntil', () => {
  test('separa vencidas das futuras', () => {
    const s = [{ at: 1, trigger: 'temporal' as const }, { at: 9, trigger: 'aleatorio' as const }];
    expect(splitDue(s, 5)).toEqual({ due: [s[0]], rest: [s[1]] });
  });
  test('crise só vale por 2 horas e só com intensidade 3', () => {
    const now = 10 * 3600000;
    const ep = (at: number, intensidade: number) => ({ kind: 'episodio', at, data: { intensidade } });
    expect(crisisUntil([ep(now - 3600000, 3)], now)).toBe(now + 3600000);
    expect(crisisUntil([ep(now - 3 * 3600000, 3)], now)).toBeUndefined();
    expect(crisisUntil([ep(now - 60000, 2)], now)).toBeUndefined();
  });
});
