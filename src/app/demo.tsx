import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertBanner } from '../components/AlertBanner';
import { SupportCard } from '../components/SupportCard';
import { Button, Card, Screen, T } from '../components/ui';
import { canAsk, crisisUntil } from '../logic';
import { useNow } from '../scheduler';
import { useStore } from '../store';
import type { Level } from '../theme';

const MESSAGES: Record<Level, string> = {
  1: 'Você tem uma pergunta para responder quando quiser.',
  2: 'Talvez seja bom fazer uma pausa. Você decide.',
  3: 'Suas estratégias e seus contatos estão logo abaixo.',
};

/** Só para apresentar o protótipo: cria uma pergunta e mostra os três níveis de alerta. */
export default function Demo() {
  const { config, prompts, entries, paused, addPrompt } = useStore();
  const now = useNow();
  const [level, setLevel] = useState<Level | null>(null);
  const [info, setInfo] = useState('');

  const simulate = () => {
    const until = crisisUntil(entries, now);
    const d = until
      ? ({ ok: false, reason: 'Sem perguntas logo depois de um episódio intenso.' } as const)
      : canAsk(new Date(), { paused, ...config }, prompts.map((p) => p.sentAt));
    if (d.ok) {
      addPrompt('demo');
      setInfo('Pergunta criada. Ela fica pendente até você responder.');
    } else {
      setInfo(`Pergunta não enviada: ${d.reason}`);
    }
  };

  return (
    <Screen alert={level ? <AlertBanner level={level} message={MESSAGES[level]} /> : undefined}>
      <T variant="h1">Demonstração</T>
      <T muted>Só para apresentar o protótipo. Nenhum sinal do corpo é coletado.</T>
      <Card>
        <T variant="h2">Pergunta</T>
        <Button label="Simular pergunta" variant="secondary" onPress={simulate} />
        {info !== '' && <T>{info}</T>}
      </Card>
      <Card>
        <T variant="h2">Ver alerta</T>
        <View style={styles.row}>
          {([1, 2, 3] as const).map((l) => (
            <Button key={l} label={config.levelNames[l - 1]} variant="secondary" selected={level === l} onPress={() => setLevel(level === l ? null : l)} />
          ))}
        </View>
      </Card>
      {level === 3 && <SupportCard />}
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });
