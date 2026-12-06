import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertBanner } from '../components/AlertBanner';
import { Halo } from '../components/Halo';
import { IconPicker } from '../components/IconPicker';
import { PresetPicker } from '../components/PresetPicker';
import { Button, Card, ChoiceList, Field, Screen, T, Toggle } from '../components/ui';
import { isValidTime } from '../logic';
import { FIXED_STATES, SOUNDS, useStore, type Channel, type Config } from '../store';

const MAX_PER_DAY_CEILING = 8;
const MIN_INTERVAL_FLOOR = 30;

const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

const THEMES = { 'Seguir o sistema': 'system', Claro: 'light', Escuro: 'dark' } as const;
const FONTS = { 'Atkinson Hyperlegible': 'atkinson', 'Fonte do sistema': 'sistema' } as const;
const TEXT_SIZES = { Normal: 'normal', Grande: 'grande', 'Muito grande': 'muito-grande' } as const;
const VOLUMES = { Baixo: 'baixo', Médio: 'medio', Alto: 'alto' } as const;
const CHANNELS: Record<string, Channel> = { Relógio: 'relogio', Celular: 'celular', 'Os dois': 'ambos' };
const nameOf = <V,>(m: Record<string, V>, v: V) => Object.keys(m).find((k) => m[k] === v);

export default function Setup() {
  const { config, updateConfig } = useStore();
  const [f, setF] = useState({
    name: config.name,
    states: config.states.join(', '),
    episodeLabels: config.episodeLabels.join(', '),
    levelNames: config.levelNames.join(', '),
    strategies: config.strategies.join(', '),
    contacts: config.contacts.join(', '),
    diaryMorning: config.diaryMorning,
    diaryEvening: config.diaryEvening,
    quietStart: config.quietStart,
    quietEnd: config.quietEnd,
    minIntervalMin: String(config.minIntervalMin),
    maxPerDay: String(config.maxPerDay),
    temporalTimes: config.temporalTimes.join(', '),
    randomCount: String(config.randomCount),
    randomStart: config.randomStart,
    randomEnd: config.randomEnd,
    supporter: config.supporter,
  });
  const [o, setO] = useState({
    diaryMorningOn: config.diaryMorningOn,
    diaryEveningOn: config.diaryEveningOn,
    channel: config.channel,
    sound: config.sound,
    soundName: config.soundName,
    vibration: config.vibration,
    stateIcons: config.stateIcons,
    supporterCanSee: config.supporterCanSee,
    contextoMomento: config.contextoMomento,
    confirmSound: config.confirmSound,
    confirmVolume: config.confirmVolume,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof f, string>>>({});
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const allStates = [...list(f.states), ...FIXED_STATES];
  const save = () => {
    const e: typeof errors = {};
    const timed = [
      ...(o.diaryMorningOn ? (['diaryMorning'] as const) : []),
      ...(o.diaryEveningOn ? (['diaryEvening'] as const) : []),
      'quietStart',
      'quietEnd',
      'randomStart',
      'randomEnd',
    ] as const;
    for (const k of timed) {
      if (!isValidTime(f[k])) e[k] = 'Use o formato HH:MM, por exemplo 08:30.';
    }
    const interval = Number(f.minIntervalMin);
    if (!Number.isInteger(interval) || interval < MIN_INTERVAL_FLOOR) e.minIntervalMin = `Use um número inteiro de ${MIN_INTERVAL_FLOOR} ou mais.`;
    const max = Number(f.maxPerDay);
    if (!Number.isInteger(max) || max < 0 || max > MAX_PER_DAY_CEILING) e.maxPerDay = `Use um número de 0 a ${MAX_PER_DAY_CEILING}.`;
    const times = list(f.temporalTimes);
    if (!times.every(isValidTime)) e.temporalTimes = 'Use horários HH:MM separados por vírgula, por exemplo 12:00, 18:00.';
    const count = Number(f.randomCount);
    if (!Number.isInteger(count) || count < 0 || count > MAX_PER_DAY_CEILING) e.randomCount = `Use um número de 0 a ${MAX_PER_DAY_CEILING}.`;
    const levels = list(f.levelNames);
    if (levels.length !== 3) e.levelNames = 'Escreva três nomes separados por vírgula.';
    if (list(f.episodeLabels).length === 0) e.episodeLabels = 'Escreva pelo menos um nome.';
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const patch: Partial<Config> = {
      setupDone: true,
      name: f.name.trim(),
      states: list(f.states).filter((s) => !(FIXED_STATES as readonly string[]).includes(s)),
      episodeLabels: list(f.episodeLabels),
      levelNames: levels as Config['levelNames'],
      strategies: list(f.strategies),
      contacts: list(f.contacts),
      diaryMorning: f.diaryMorning,
      diaryEvening: f.diaryEvening,
      quietStart: f.quietStart,
      quietEnd: f.quietEnd,
      minIntervalMin: interval,
      maxPerDay: max,
      temporalTimes: times,
      randomCount: count,
      randomStart: f.randomStart,
      randomEnd: f.randomEnd,
      supporter: f.supporter.trim(),
      ...o,
      stateIcons: Object.fromEntries(Object.entries(o.stateIcons).filter(([s]) => allStates.includes(s))),
    };
    updateConfig(patch);
    setSaved(true);
  };

  // Navega só depois do render com a config nova; antes disso o Início ainda redireciona para cá.
  useEffect(() => {
    if (!saved) return;
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [saved]);

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <Screen alert={hasErrors ? <AlertBanner level={3} message="Alguns campos precisam de ajuste. Veja as mensagens abaixo." /> : undefined}>
      {!config.setupDone && (
        <View style={styles.brand}>
          <Halo size={48} />
          <T variant="wordmark">Halo</T>
        </View>
      )}
      <T variant="h1">{config.setupDone ? 'Ajustes' : 'Boas-vindas'}</T>
      <T muted>
        {config.setupDone
          ? 'Aqui você muda tudo o que respondeu no início. Cada mudança fica registrada.'
          : 'Vamos configurar o app do seu jeito. Você pode mudar tudo depois, no botão "Ajustes".'}
      </T>

      <Card>
        <T variant="h2">Seu nome</T>
        <Field
          label="Como você quer ser chamada(o)?"
          hint="Opcional. Aparece só no seu aparelho."
          value={f.name}
          onChangeText={set('name')}
        />
      </Card>

      <Card>
        <T variant="h2">Aparência</T>
        <T variant="caption" muted>A aparência muda na hora. O resto só vale ao salvar.</T>
        <T variant="bodyBold">Paleta de cores</T>
        <PresetPicker />
        <T variant="bodyBold">Tema</T>
        <ChoiceList
          options={Object.keys(THEMES)}
          value={nameOf(THEMES, config.theme)}
          onChange={(v) => updateConfig({ theme: THEMES[v as keyof typeof THEMES] })}
        />
        <Toggle label="Reduzir cor" value={config.reduceColor} onChange={(v) => updateConfig({ reduceColor: v })} />
        <T variant="bodyBold">Fonte do texto</T>
        <ChoiceList
          options={Object.keys(FONTS)}
          value={nameOf(FONTS, config.font)}
          onChange={(v) => updateConfig({ font: FONTS[v as keyof typeof FONTS] })}
        />
        <T variant="bodyBold">Tamanho do texto</T>
        <ChoiceList
          options={Object.keys(TEXT_SIZES)}
          value={nameOf(TEXT_SIZES, config.textSize)}
          onChange={(v) => updateConfig({ textSize: TEXT_SIZES[v as keyof typeof TEXT_SIZES] })}
        />
        <Toggle label="Modo leitura (só texto, sem ícones)" value={config.readingMode} onChange={(v) => updateConfig({ readingMode: v })} />
        <Toggle label="Início simples (menos blocos)" value={config.homeSimple} onChange={(v) => updateConfig({ homeSimple: v })} />
      </Card>

      <Card>
        <T variant="h2">Palavras</T>
        <Field
          label="Seus estados"
          hint={`Separe por vírgula. Sempre aparecem também: ${FIXED_STATES.join(', ')}.`}
          value={f.states}
          onChangeText={set('states')}
        />
        <T variant="bodyBold">Ícone de cada estado (opcional)</T>
        {allStates.map((s) => (
          <IconPicker
            key={s}
            label={s}
            value={o.stateIcons[s]}
            onChange={(icon) => {
              const { [s]: _old, ...rest } = o.stateIcons;
              setO({ ...o, stateIcons: icon ? { ...rest, [s]: icon } : rest });
            }}
          />
        ))}
        <Field label="Nomes para episódios" hint="Separe por vírgula." value={f.episodeLabels} onChangeText={set('episodeLabels')} error={errors.episodeLabels} />
        <Field label="Nomes dos três níveis de alerta" hint="Três nomes, separados por vírgula." value={f.levelNames} onChangeText={set('levelNames')} error={errors.levelNames} />
      </Card>

      <Card>
        <T variant="h2">Horários</T>
        <Toggle label="Diário da manhã" value={o.diaryMorningOn} onChange={(v) => setO({ ...o, diaryMorningOn: v })} />
        {o.diaryMorningOn && (
          <Field label="Horário do diário da manhã" value={f.diaryMorning} onChangeText={set('diaryMorning')} error={errors.diaryMorning} />
        )}
        <Toggle label="Diário da noite" value={o.diaryEveningOn} onChange={(v) => setO({ ...o, diaryEveningOn: v })} />
        {o.diaryEveningOn && (
          <Field label="Horário do diário da noite" value={f.diaryEvening} onChangeText={set('diaryEvening')} error={errors.diaryEvening} />
        )}
        <Field label="Silêncio começa" value={f.quietStart} onChangeText={set('quietStart')} error={errors.quietStart} />
        <Field label="Silêncio termina" value={f.quietEnd} onChangeText={set('quietEnd')} error={errors.quietEnd} />
        <Field label="Perguntas em horários fixos" hint="Horários separados por vírgula. Vazio para nenhuma." value={f.temporalTimes} onChangeText={set('temporalTimes')} error={errors.temporalTimes} />
        <Field label="Perguntas em horários sorteados, por dia" value={f.randomCount} onChangeText={set('randomCount')} error={errors.randomCount} />
        <Field label="Sorteio começa" hint="As sorteadas só chegam entre os dois horários, fora do silêncio." value={f.randomStart} onChangeText={set('randomStart')} error={errors.randomStart} />
        <Field label="Sorteio termina" value={f.randomEnd} onChangeText={set('randomEnd')} error={errors.randomEnd} />
        <Field label="Intervalo mínimo entre perguntas (minutos)" value={f.minIntervalMin} onChangeText={set('minIntervalMin')} error={errors.minIntervalMin} />
        <Field label="Máximo de perguntas por dia" hint={`De 0 a ${MAX_PER_DAY_CEILING}.`} value={f.maxPerDay} onChangeText={set('maxPerDay')} error={errors.maxPerDay} />
        <Toggle label="Perguntar sobre algo inesperado em cada pergunta (um toque a mais)" value={o.contextoMomento} onChange={(v) => setO({ ...o, contextoMomento: v })} />
      </Card>

      <Card>
        <T variant="h2">Avisos</T>
        <T variant="bodyBold">Onde avisar</T>
        <ChoiceList options={Object.keys(CHANNELS)} value={nameOf(CHANNELS, o.channel)} onChange={(v) => setO({ ...o, channel: CHANNELS[v] })} />
        <Toggle label="Som" value={o.sound} onChange={(v) => setO({ ...o, sound: v })} />
        {o.sound && (
          <>
            <T variant="bodyBold">Qual som</T>
            <ChoiceList options={SOUNDS} value={o.soundName} onChange={(v) => setO({ ...o, soundName: v })} />
          </>
        )}
        <Toggle label="Vibração" value={o.vibration} onChange={(v) => setO({ ...o, vibration: v })} />
        <Toggle label="Som curto ao registrar uma resposta" value={o.confirmSound} onChange={(v) => setO({ ...o, confirmSound: v })} />
        {o.confirmSound && (
          <>
            <T variant="bodyBold">Volume do som curto</T>
            <ChoiceList
              options={Object.keys(VOLUMES)}
              value={nameOf(VOLUMES, o.confirmVolume)}
              onChange={(v) => setO({ ...o, confirmVolume: VOLUMES[v as keyof typeof VOLUMES] })}
            />
          </>
        )}
        <T variant="caption" muted>O aviso visual está sempre ligado. No celular, o som e a vibração valem para os avisos do sistema; o Android usa o som padrão do aparelho, então o nome do som ainda não troca o som real.</T>
      </Card>

      <Card>
        <T variant="h2">Para momentos difíceis</T>
        <Field label="Suas estratégias" hint="Separe por vírgula." value={f.strategies} onChangeText={set('strategies')} />
        <Field label="Seus contatos" hint="Separe por vírgula. Ninguém recebe aviso automático." value={f.contacts} onChangeText={set('contacts')} />
        <Field label="Apoiador autorizado (opcional)" hint="Pode registrar em seu nome. Deixe vazio para nenhum." value={f.supporter} onChangeText={set('supporter')} />
        {f.supporter.trim() !== '' && (
          <Toggle label="O apoiador pode ver meus registros" value={o.supporterCanSee} onChange={(v) => setO({ ...o, supporterCanSee: v })} />
        )}
      </Card>

      <Button label={config.setupDone ? 'Salvar ajustes' : 'Salvar e começar'} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
