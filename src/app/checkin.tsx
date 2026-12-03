import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { SupportCard } from '../components/SupportCard';
import { Button, ChoiceList, Field, Scale, Screen, T } from '../components/ui';
import { delayMinutes } from '../logic';
import { FIXED_STATES, NEEDS_SUPPORT, useStore } from '../store';

const SENSES = ['Som', 'Luz', 'Toque', 'Cheiro', 'Movimento ao redor'] as const;

/** Pergunta momentânea: um toque registra. Detalhes são opcionais e não há limite de tempo. */
export default function Checkin() {
  const { promptId } = useLocalSearchParams<{ promptId?: string }>();
  const { config, prompts, addEntry, answerPrompt } = useStore();
  const prompt = prompts.find((p) => p.id === promptId);
  const [details, setDetails] = useState(false);
  const [senses, setSenses] = useState<Record<string, number>>({});
  const [context, setContext] = useState('');
  const [answered, setAnswered] = useState<string | null>(null);

  const answer = (state: string) => {
    if (prompt) answerPrompt(prompt.id, state);
    addEntry('momentanea', {
      estado: state,
      gatilho: prompt?.trigger ?? 'pessoa',
      ...(prompt && { enviadaEm: prompt.sentAt, atrasoMin: delayMinutes(prompt.sentAt, undefined) }),
      ...senses,
      ...(context.trim() && { contexto: context.trim() }),
    });
    setAnswered(state);
  };

  const later = () => {
    if (prompt) answerPrompt(prompt.id, 'Agora não');
    router.back();
  };

  if (answered) {
    return (
      <Screen>
        <T variant="h1">Registrado</T>
        <T>Você respondeu: {answered}.</T>
        {answered === NEEDS_SUPPORT && <SupportCard />}
        <Button label="Voltar ao início" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <T variant="h1">Como você está agora?</T>
      {prompt && <T variant="caption" muted>Pergunta enviada há {delayMinutes(prompt.sentAt, undefined)} min. Sem pressa.</T>}
      <Button label="Agora não" variant="secondary" onPress={later} />
      <Button
        label={details ? 'Esconder detalhes' : 'Adicionar detalhes (opcional)'}
        variant="secondary"
        onPress={() => setDetails(!details)}
      />
      {details && (
        <>
          <T muted>Quanto cada coisa está incomodando agora?</T>
          {SENSES.map((s) => (
            <Scale key={s} label={s} value={senses[s]} onChange={(v) => setSenses({ ...senses, [s]: v })} />
          ))}
          <Field label="Onde e com quem (opcional)" value={context} onChangeText={setContext} />
        </>
      )}
      <T variant="h3">Toque em uma opção para registrar</T>
      <ChoiceList options={[...config.states, ...FIXED_STATES]} onChange={answer} />
    </Screen>
  );
}
