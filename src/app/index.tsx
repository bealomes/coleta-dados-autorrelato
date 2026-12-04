import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertBanner } from '../components/AlertBanner';
import { Halo } from '../components/Halo';
import { ReviewCard } from '../components/ReviewCard';
import { SupportCard } from '../components/SupportCard';
import { Button, Card, Screen, T } from '../components/ui';
import { canAsk, crisisUntil, delayMinutes } from '../logic';
import { useNow } from '../scheduler';
import { useStore } from '../store';
import type { Level } from '../theme';

const DEMO_MESSAGES: Record<Level, string> = {
  1: 'Você tem uma pergunta para responder quando quiser.',
  2: 'Talvez seja bom fazer uma pausa. Você decide.',
  3: 'Suas estratégias e seus contatos estão logo abaixo.',
};

export default function Home() {
  const { config, meta, prompts, entries, paused, setPaused, addPrompt, addEntry } = useStore();
  const now = useNow();
  const [demoLevel, setDemoLevel] = useState<Level | null>(null);
  const [demoInfo, setDemoInfo] = useState('');

  if (!meta.consent) return <Redirect href="/consent" />;
  if (!config.setupDone) return <Redirect href="/setup" />;

  const until = crisisUntil(entries, now);
  const pending = until ? [] : prompts.filter((p) => !p.answeredAt);
  const oldest = pending[0];

  const simulate = () => {
    const d = until
      ? ({ ok: false, reason: 'Sem perguntas logo depois de um episódio intenso.' } as const)
      : canAsk(new Date(), { paused, ...config }, prompts.map((p) => p.sentAt));
    if (d.ok) {
      addPrompt('demo');
      setDemoInfo('Pergunta criada. Ela fica pendente até você responder.');
    } else {
      setDemoInfo(`Pergunta não enviada: ${d.reason}`);
    }
  };

  const alert = demoLevel ? (
    <AlertBanner level={demoLevel} message={DEMO_MESSAGES[demoLevel]} />
  ) : oldest && !paused ? (
    <AlertBanner level={1} message={`${pending.length} pergunta(s) pendente(s). Responda quando quiser.`} />
  ) : undefined;

  return (
    <Screen alert={alert}>
      <View style={styles.brand}>
        <Halo size={40} />
        <T variant="wordmark">Halo</T>
      </View>

      {config.name !== '' && <T variant="h1">Olá, {config.name}.</T>}

      {demoLevel === 3 && <SupportCard />}

      {until && (
        <Card>
          <T variant="h3">Sem perguntas por agora</T>
          <T muted>
            Depois de um episódio intenso, o app não pergunta nada até {new Date(until).toLocaleTimeString('pt-BR', { timeStyle: 'short' })}. Se quiser, um toque registra que você precisa de pausa.
          </T>
          <Button label="Preciso de pausa" onPress={() => addEntry('momentanea', { estado: 'Preciso de pausa', gatilho: 'pessoa' })} />
        </Card>
      )}

      <ReviewCard />

      <Card>
        <T variant="h2">{paused ? 'Perguntas em pausa' : 'Perguntas ativas'}</T>
        <T muted>
          {paused
            ? 'Nenhuma pergunta será enviada até você retomar.'
            : 'Você pode pausar a qualquer momento, sem precisar explicar.'}
        </T>
        <Button
          label={paused ? 'Retomar perguntas' : 'Pausar todas as perguntas'}
          variant="secondary"
          onPress={() => setPaused(!paused)}
        />
      </Card>

      <Button label="Registrar episódio" onPress={() => router.push('/episode')} />

      {oldest && (
        <Button
          label={`Responder pergunta pendente (atrasada ${delayMinutes(oldest.sentAt, undefined, now)} min)`}
          onPress={() => router.push({ pathname: '/checkin', params: { promptId: oldest.id } })}
        />
      )}
      <Button label="Como estou agora" variant="secondary" onPress={() => router.push('/checkin')} />
      {config.diaryMorningOn && (
        <Button label="Diário da manhã" variant="secondary" onPress={() => router.push({ pathname: '/diary', params: { turno: 'manha' } })} />
      )}
      {config.diaryEveningOn && (
        <Button label="Diário da noite" variant="secondary" onPress={() => router.push({ pathname: '/diary', params: { turno: 'noite' } })} />
      )}
      <Button label="Retrospectiva de um episódio" variant="secondary" onPress={() => router.push('/retro')} />
      <Button label="Histórico e ajustes" variant="secondary" onPress={() => router.push('/history')} />
      <Button label="Ver no relógio (simulação)" variant="secondary" onPress={() => router.push('/watch')} />

      <Card>
        <T variant="h3">Demonstração</T>
        <T variant="caption" muted>
          Só para apresentar o protótipo. Nenhum sinal do corpo é coletado.
        </T>
        <Button label="Simular pergunta" variant="secondary" onPress={simulate} />
        {demoInfo !== '' && <T>{demoInfo}</T>}
        <T variant="bodyBold">Ver alerta</T>
        <View style={styles.row}>
          {([1, 2, 3] as const).map((l) => (
            <Button
              key={l}
              label={config.levelNames[l - 1]}
              variant="secondary"
              selected={demoLevel === l}
              onPress={() => setDemoLevel(demoLevel === l ? null : l)}
            />
          ))}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
