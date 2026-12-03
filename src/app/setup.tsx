import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertBanner } from '../components/AlertBanner';
import { Halo } from '../components/Halo';
import { PresetPicker } from '../components/PresetPicker';
import { Button, Card, ChoiceList, Field, Screen, T } from '../components/ui';
import { isValidTime } from '../logic';
import { FIXED_STATES, useStore, type Channel, type Config } from '../store';

const MAX_PER_DAY_CEILING = 8;
const MIN_INTERVAL_FLOOR = 30;

const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

const THEMES = { 'Seguir o sistema': 'system', Claro: 'light', Escuro: 'dark' } as const;
const CHANNELS: Record<string, Channel> = { Relógio: 'relogio', Celular: 'celular', 'Os dois': 'ambos' };
const ONOFF = ['Desligado', 'Ligado'] as const;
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
    supporter: config.supporter,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof f, string>>>({});
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const save = () => {
    const e: typeof errors = {};
    for (const k of ['diaryMorning', 'diaryEvening', 'quietStart', 'quietEnd'] as const) {
      if (!isValidTime(f[k])) e[k] = 'Use o formato HH:MM, por exemplo 08:30.';
    }
    const interval = Number(f.minIntervalMin);
    if (!Number.isInteger(interval) || interval < MIN_INTERVAL_FLOOR) e.minIntervalMin = `Use um número inteiro de ${MIN_INTERVAL_FLOOR} ou mais.`;
    const max = Number(f.maxPerDay);
    if (!Number.isInteger(max) || max < 0 || max > MAX_PER_DAY_CEILING) e.maxPerDay = `Use um número de 0 a ${MAX_PER_DAY_CEILING}.`;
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
      supporter: f.supporter.trim(),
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
        <T variant="bodyBold">Reduzir cor</T>
        <ChoiceList
          options={ONOFF}
          value={ONOFF[config.reduceColor ? 1 : 0]}
          onChange={(v) => updateConfig({ reduceColor: v === 'Ligado' })}
        />
      </Card>

      <Card>
        <T variant="h2">Palavras</T>
        <Field
          label="Seus estados"
          hint={`Separe por vírgula. Sempre aparecem também: ${FIXED_STATES.join(', ')}.`}
          value={f.states}
          onChangeText={set('states')}
        />
        <Field label="Nomes para episódios" hint="Separe por vírgula." value={f.episodeLabels} onChangeText={set('episodeLabels')} error={errors.episodeLabels} />
        <Field label="Nomes dos três níveis de alerta" hint="Três nomes, separados por vírgula." value={f.levelNames} onChangeText={set('levelNames')} error={errors.levelNames} />
      </Card>

      <Card>
        <T variant="h2">Horários</T>
        <Field label="Diário da manhã" value={f.diaryMorning} onChangeText={set('diaryMorning')} error={errors.diaryMorning} />
        <Field label="Diário da noite" value={f.diaryEvening} onChangeText={set('diaryEvening')} error={errors.diaryEvening} />
        <Field label="Silêncio começa" value={f.quietStart} onChangeText={set('quietStart')} error={errors.quietStart} />
        <Field label="Silêncio termina" value={f.quietEnd} onChangeText={set('quietEnd')} error={errors.quietEnd} />
        <Field label="Intervalo mínimo entre perguntas (minutos)" value={f.minIntervalMin} onChangeText={set('minIntervalMin')} error={errors.minIntervalMin} />
        <Field label="Máximo de perguntas por dia" hint={`De 0 a ${MAX_PER_DAY_CEILING}.`} value={f.maxPerDay} onChangeText={set('maxPerDay')} error={errors.maxPerDay} />
      </Card>

      <Card>
        <T variant="h2">Avisos</T>
        <T variant="bodyBold">Onde avisar</T>
        <ChoiceList options={Object.keys(CHANNELS)} value={nameOf(CHANNELS, config.channel)} onChange={(v) => updateConfig({ channel: CHANNELS[v] })} />
        <T variant="bodyBold">Som</T>
        <ChoiceList options={ONOFF} value={ONOFF[config.sound ? 1 : 0]} onChange={(v) => updateConfig({ sound: v === 'Ligado' })} />
        <T variant="bodyBold">Vibração</T>
        <ChoiceList options={ONOFF} value={ONOFF[config.vibration ? 1 : 0]} onChange={(v) => updateConfig({ vibration: v === 'Ligado' })} />
        <T variant="caption" muted>O aviso visual está sempre ligado. Neste protótipo, som e vibração não tocam.</T>
      </Card>

      <Card>
        <T variant="h2">Para momentos difíceis</T>
        <Field label="Suas estratégias" hint="Separe por vírgula." value={f.strategies} onChangeText={set('strategies')} />
        <Field label="Seus contatos" hint="Separe por vírgula. Ninguém recebe aviso automático." value={f.contacts} onChangeText={set('contacts')} />
        <Field label="Apoiador autorizado (opcional)" hint="Pode registrar em seu nome. Deixe vazio para nenhum." value={f.supporter} onChangeText={set('supporter')} />
      </Card>

      <Button label={config.setupDone ? 'Salvar ajustes' : 'Salvar e começar'} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
