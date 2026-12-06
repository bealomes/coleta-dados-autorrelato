import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { canResume, diffConfig, logPause, splitDue, type ConfigChange, type Pause, type Slot } from './logic';
import { getColors, getType, type Colors, type FontChoice, type PresetId, type TextSize, type ThemeName } from './theme';

export type Channel = 'relogio' | 'celular' | 'ambos';

export type Config = {
  setupDone: boolean;
  /** Como a pessoa quer ser chamada. Opcional. */
  name: string;
  palette: PresetId;
  theme: 'system' | ThemeName;
  reduceColor: boolean;
  /** Estados escolhidos pela pessoa. "Neutro", "Preciso de pausa" e "Prefiro não responder" são fixos. */
  states: string[];
  episodeLabels: string[];
  levelNames: [string, string, string];
  strategies: string[];
  contacts: string[];
  diaryMorningOn: boolean;
  diaryMorning: string;
  diaryEveningOn: boolean;
  diaryEvening: string;
  quietStart: string;
  quietEnd: string;
  minIntervalMin: number;
  maxPerDay: number;
  /** Gatilho temporal: horários fixos "HH:MM". */
  temporalTimes: string[];
  /** Gatilho aleatório: quantas por dia, dentro da janela permitida. */
  randomCount: number;
  randomStart: string;
  randomEnd: string;
  channel: Channel;
  sound: boolean;
  /** Qual som avisa. Só vale com `sound` ligado. */
  soundName: string;
  vibration: boolean;
  supporter: string;
  /** Ícone escolhido por estado. Opcional; o texto do estado sempre aparece. */
  stateIcons: Record<string, string>;
  /** O apoiador autorizado pode ver os registros. Desligado por padrão. */
  supporterCanSee: boolean;
  /** Pergunta "algo inesperado aconteceu?" em cada pergunta momentânea (um toque a mais). Desligado por padrão. */
  contextoMomento: boolean;
  /** Som curto ao registrar uma resposta na tela de pergunta. Desligado por padrão. */
  confirmSound: boolean;
  /** Volume do som de confirmação. */
  confirmVolume: ConfirmVolume;
  /** Início simples: só o essencial, com botão "Mostrar tudo" (GAIA G07 e G10). */
  homeSimple: boolean;
  /** Fonte do texto (GAIA G05). */
  font: FontChoice;
  /** Tamanho do texto, em cima do tamanho do sistema (GAIA G05). */
  textSize: TextSize;
  /** Modo leitura: tira ícones, símbolo e indicador de estado, deixando só o texto (GAIA G08). */
  readingMode: boolean;
};

export const FIXED_STATES = ['Neutro', 'Preciso de pausa', 'Prefiro não responder'] as const;
export const NEEDS_SUPPORT = 'Preciso de pausa';
/** Formas diferentes dos símbolos de alerta (● ▲ ■), para não confundir estado com nível. */
export const STATE_ICONS = ['◆', '★', '♥', '☾', '☀', '☁', '✿', '♪', '✦', '⌂'] as const;
/** Volume do som de confirmação (GAIA G06). */
export const CONFIRM_VOLUMES = { baixo: 0.3, medio: 0.6, alto: 1 } as const;
export type ConfirmVolume = keyof typeof CONFIRM_VOLUMES;
export const SOUNDS = ['Sino suave', 'Gota de água', 'Toque curto', 'Tom grave'] as const;

export const defaultConfig: Config = {
  setupDone: false,
  name: '',
  palette: 'salvia',
  theme: 'system',
  reduceColor: false,
  states: ['Calma', 'Cansaço', 'Sobrecarga'],
  episodeLabels: ['Meltdown', 'Shutdown', 'Meltdown interno', 'Outro', 'Não sei'],
  levelNames: ['Nível 1', 'Nível 2', 'Nível 3'],
  strategies: ['Fone com cancelamento de ruído', 'Ir para um lugar quieto'],
  contacts: [],
  diaryMorningOn: true,
  diaryMorning: '08:00',
  diaryEveningOn: true,
  diaryEvening: '21:00',
  quietStart: '22:00',
  quietEnd: '07:00',
  minIntervalMin: 90,
  maxPerDay: 4,
  temporalTimes: ['12:00', '18:00'],
  randomCount: 2,
  randomStart: '09:00',
  randomEnd: '20:00',
  channel: 'ambos',
  sound: false,
  soundName: 'Sino suave',
  vibration: false,
  supporter: '',
  stateIcons: {},
  supporterCanSee: false,
  contextoMomento: false,
  confirmSound: false,
  confirmVolume: 'medio',
  homeSimple: false,
  font: 'atkinson',
  textSize: 'normal',
  readingMode: false,
};

export const CONSENT_VERSION = 'rascunho-2026-12';

export type Trigger = 'pessoa' | 'temporal' | 'aleatorio' | 'demo';
export type Prompt = { id: string; trigger: Trigger; sentAt: number; answeredAt?: number; answer?: string };

export type EntryKind = 'momentanea' | 'diario-manha' | 'diario-noite' | 'episodio' | 'retrospectiva';
export type Entry = {
  id: string;
  kind: EntryKind;
  at: number;
  by: 'pessoa' | 'apoiador';
  data: Record<string, string | number>;
  /** Versão da configuração vigente quando a resposta foi dada. */
  configVersion: number;
};

/** Eventos de ética e controle da pessoa; tudo aparece na exportação. */
export type Meta = {
  consent?: { acceptedAt: number; version: string };
  exitRequestedAt?: number;
  deletionRequestedAt?: number;
  supporterTermAt?: number;
  lastReviewAt?: number;
  endOfStudy?: { load: number; at: number };
};

export type Data = {
  /** Pseudônimo; o mesmo em todos os instrumentos e dispositivos. */
  participantId: string;
  config: Config;
  configChanges: { at: number; changes: ConfigChange[] }[];
  pauses: Pause[];
  meta: Meta;
  /** Perguntas planejadas; viram `prompts` quando chega a hora. `key` identifica as regras usadas. */
  plan: { key: string; slots: Slot[] };
  prompts: Prompt[];
  entries: Entry[];
  paused: boolean;
};

const KEY = 'halo:v1';
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const fresh = (): Data => ({
  participantId: `P-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
  config: defaultConfig,
  configChanges: [],
  pauses: [],
  meta: {},
  plan: { key: '', slots: [] },
  prompts: [],
  entries: [],
  paused: false,
});

type Store = Data & {
  colors: Colors;
  /** Escala tipográfica com a fonte e o tamanho escolhidos. */
  type: ReturnType<typeof getType>;
  themeName: ThemeName;
  updateConfig: (patch: Partial<Config>) => void;
  addPrompt: (trigger: Trigger) => void;
  answerPrompt: (id: string, answer: string) => void;
  /** Devolve o id do registro, para permitir desfazer logo depois. */
  addEntry: (kind: EntryKind, data: Entry['data'], by?: Entry['by']) => string;
  /** Desfaz um registro recém-feito e, se ele respondeu uma pergunta, a pergunta volta a ficar pendente. */
  undoEntry: (entryId: string, promptId?: string) => void;
  setPaused: (paused: boolean) => void;
  setMeta: (patch: Partial<Meta>) => void;
  setPlan: (plan: Data['plan']) => void;
  /** Transforma em pergunta o que já venceu no plano. O atraso conta desde a hora planejada. */
  receiveSlots: (now: number) => void;
  resetAll: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const scheme = useColorScheme();

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return setData(fresh());
        const saved = JSON.parse(raw) as Data;
        setData({
          ...fresh(),
          ...saved,
          config: { ...defaultConfig, ...saved.config },
          // Log antigo guardava só as chaves.
          configChanges: saved.configChanges.map((c) => ({ at: c.at, changes: c.changes ?? [] })),
        });
      })
      .catch(() => setData(fresh()));
  }, []);

  useEffect(() => {
    if (data) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const update = useCallback((fn: (d: Data) => Data) => setData((d) => (d ? fn(d) : d)), []);

  const store = useMemo<Store | null>(() => {
    if (!data) return null;
    const themeName: ThemeName = data.config.theme === 'system' ? (scheme === 'dark' ? 'dark' : 'light') : data.config.theme;
    return {
      ...data,
      themeName,
      colors: getColors(themeName, data.config.reduceColor, data.config.palette),
      type: getType(data.config.font, data.config.textSize),
      updateConfig: (patch) =>
        update((d) => {
          const changes = diffConfig(d.config, patch);
          if (changes.length === 0) return d;
          return {
            ...d,
            config: { ...d.config, ...patch },
            configChanges: [...d.configChanges, { at: Date.now(), changes }],
          };
        }),
      addPrompt: (trigger) =>
        update((d) => ({ ...d, prompts: [...d.prompts, { id: newId(), trigger, sentAt: Date.now() }] })),
      answerPrompt: (id, answer) =>
        update((d) => ({
          ...d,
          prompts: d.prompts.map((p) => (p.id === id ? { ...p, answer, answeredAt: Date.now() } : p)),
        })),
      addEntry: (kind, entryData, by = 'pessoa') => {
        const id = newId();
        update((d) => ({
          ...d,
          entries: [...d.entries, { id, kind, at: Date.now(), by, data: entryData, configVersion: d.configChanges.length }],
        }));
        return id;
      },
      undoEntry: (entryId, promptId) =>
        update((d) => ({
          ...d,
          entries: d.entries.filter((e) => e.id !== entryId),
          prompts: promptId
            ? d.prompts.map((p) => (p.id === promptId ? { ...p, answer: undefined, answeredAt: undefined } : p))
            : d.prompts,
        })),
      // Pedido de saída é definitivo: não dá para retomar depois dele.
      setPaused: (paused) =>
        update((d) =>
          !paused && !canResume(d.meta.exitRequestedAt) ? d : { ...d, paused, pauses: logPause(d.pauses, paused, Date.now()) },
        ),
      setPlan: (plan) => update((d) => ({ ...d, plan })),
      receiveSlots: (now) =>
        update((d) => {
          const { due, rest } = splitDue(d.plan.slots, now);
          if (due.length === 0) return d;
          const prompts = due.map((s) => ({ id: newId(), trigger: s.trigger, sentAt: s.at }));
          return { ...d, plan: { ...d.plan, slots: rest }, prompts: [...d.prompts, ...prompts] };
        }),
      setMeta: (patch) => update((d) => ({ ...d, meta: { ...d.meta, ...patch } })),
      resetAll: () => setData(fresh()),
    };
  }, [data, scheme, update]);

  return store ? <Ctx.Provider value={store}>{children}</Ctx.Provider> : null;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fora do StoreProvider');
  return s;
}
