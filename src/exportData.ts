import type { Data } from './store';

/** Tira o que identifica a pessoa (nome e contatos); o estudo usa só o pseudônimo. */
export function buildExport(data: Data, now = new Date()): string {
  const { name: _name, contacts: _contacts, ...config } = data.config;
  const { participantId, configChanges, pauses, meta, prompts, entries } = data;
  return JSON.stringify({ exportedAt: now.toISOString(), participantId, config, configChanges, pauses, meta, prompts, entries }, null, 2);
}
