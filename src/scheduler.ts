import { useEffect, useRef, useState } from 'react';
import { crisisUntil, hashString, planDays } from './logic';
import { syncNotifications } from './notifications';
import { useStore } from './store';

const HORIZON_DAYS = 3;
const TICK_MS = 30000;

/**
 * Mantém o plano de perguntas em dia: transforma o que venceu em pergunta,
 * replaneja quando as regras mudam e agenda os avisos do sistema.
 * Chamar uma vez, no layout raiz.
 */
export function useScheduler(): void {
  const store = useStore();
  const latest = useRef(store);
  latest.current = store;
  const [now, setNow] = useState(() => Date.now());
  const { config, paused, entries, plan, prompts } = store;

  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      latest.current.receiveSlots(Date.now());
    };
    tick();
    const id = setInterval(tick, TICK_MS);
    return () => clearInterval(id);
  }, []);

  const until = crisisUntil(entries, now);
  const rules = {
    quietStart: config.quietStart,
    quietEnd: config.quietEnd,
    minIntervalMin: config.minIntervalMin,
    maxPerDay: config.maxPerDay,
    temporalTimes: config.temporalTimes,
    randomCount: config.randomCount,
    randomStart: config.randomStart,
    randomEnd: config.randomEnd,
  };
  const day = new Date(now).toDateString();
  const key = JSON.stringify([config.setupDone, paused, until ?? null, day, rules]);

  useEffect(() => {
    if (plan.key === key) return;
    const slots =
      config.setupDone && !paused
        ? planDays(Date.now(), HORIZON_DAYS, rules, prompts.map((p) => p.sentAt), hashString(key), until)
        : [];
    latest.current.setPlan({ key, slots });
    // `rules` e `prompts` entram na chave ou só importam ao replanejar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, plan.key]);

  useEffect(() => {
    syncNotifications(plan.slots, config).catch(() => {});
  }, [plan.slots, config.channel, config.sound, config.vibration]);
}
