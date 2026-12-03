import { describe, expect, test } from 'bun:test';
import { alertBorderWidth, canAsk, delayMinutes, isQuiet, toMinutes, type AskRules } from './logic';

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
