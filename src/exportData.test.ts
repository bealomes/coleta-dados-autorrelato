import { expect, test } from 'bun:test';
import { buildExport } from './exportData';
import type { Data } from './store';

test('exportação não leva nome nem contatos', () => {
  const data: Data = {
    participantId: 'P-1',
    config: { name: 'Bea', contacts: ['Ana 9999'], supporter: 'Joao Apoio' } as Data['config'],
    configChanges: [],
    pauses: [],
    meta: {},
    plan: { key: '', slots: [] },
    prompts: [],
    entries: [],
    paused: false,
  };
  const out = buildExport(data);
  expect(out).not.toContain('Bea');
  expect(out).not.toContain('Ana 9999');
  expect(out).not.toContain('Joao Apoio');
  expect(JSON.parse(out).participantId).toBe('P-1');
});
