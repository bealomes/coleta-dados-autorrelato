import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AlertBanner } from '../components/AlertBanner';
import { Halo } from '../components/Halo';
import { ReviewCard } from '../components/ReviewCard';
import { Tile, TileGrid } from '../components/Tile';
import { Button, Card, Screen, T } from '../components/ui';
import { crisisUntil, delayMinutes } from '../logic';
import { useNow } from '../scheduler';
import { useStore } from '../store';

/** Início: a ação principal em destaque e o resto em blocos quadrados, agrupados por assunto. */
export default function Home() {
  const { config, meta, prompts, entries, paused, setPaused, addEntry } = useStore();
  const leaving = !!meta.exitRequestedAt;
  const now = useNow();

  if (!meta.consent) return <Redirect href="/consent" />;
  if (!config.setupDone) return <Redirect href="/setup" />;

  const until = crisisUntil(entries, now);
  const pending = until ? [] : prompts.filter((p) => !p.answeredAt);
  const oldest = pending[0];

  const alert =
    oldest && !paused ? (
      <AlertBanner level={1} message={`${pending.length} pergunta(s) pendente(s). Responda quando quiser.`} />
    ) : undefined;

  return (
    <Screen alert={alert}>
      <View style={styles.brand}>
        {!config.readingMode && <Halo size={40} />}
        <T variant="wordmark">Halo</T>
      </View>

      {config.name !== '' && <T variant="h1">Olá, {config.name}.</T>}

      {until && (
        <Card>
          <T variant="h3">Sem perguntas por agora</T>
          <T muted>
            Depois de um episódio intenso, o app não pergunta nada até {new Date(until).toLocaleTimeString('pt-BR', { timeStyle: 'short' })}. Se quiser, um toque registra que você precisa de pausa.
          </T>
          <Button label="Preciso de pausa" onPress={() => addEntry('momentanea', { estado: 'Preciso de pausa', gatilho: 'pessoa' })} />
        </Card>
      )}

      {leaving && (
        <Card>
          <T variant="h3">Você pediu para sair do estudo</T>
          <T muted>Nenhuma pergunta será enviada. Você pode pedir a exclusão dos seus dados em Privacidade.</T>
        </Card>
      )}
      {paused && !leaving && (
        <Card>
          <T variant="h3">Perguntas em pausa</T>
          <T muted>Nenhuma pergunta será enviada até você retomar.</T>
          <Button label="Retomar perguntas" onPress={() => setPaused(false)} />
        </Card>
      )}

      <ReviewCard />

      <Tile wide tone="primary" icon="happy-outline" label="Como estou agora" note="Um toque registra" onPress={() => router.push('/checkin')} />
      {oldest && (
        <Tile
          wide
          icon="notifications-outline"
          label="Responder pergunta pendente"
          note={`Atrasada ${delayMinutes(oldest.sentAt, undefined, now)} min. Sem pressa.`}
          onPress={() => router.push({ pathname: '/checkin', params: { promptId: oldest.id } })}
        />
      )}

      <T variant="h2">Registrar</T>
      <TileGrid>
        <Tile icon="alert-circle-outline" label="Episódio" onPress={() => router.push('/episode')} />
        {config.diaryMorningOn && (
          <Tile icon="sunny-outline" label="Diário da manhã" onPress={() => router.push({ pathname: '/diary', params: { turno: 'manha' } })} />
        )}
        {config.diaryEveningOn && (
          <Tile icon="moon-outline" label="Diário da noite" onPress={() => router.push({ pathname: '/diary', params: { turno: 'noite' } })} />
        )}
        <Tile icon="time-outline" label="Retrospectiva" note="De um episódio" onPress={() => router.push('/retro')} />
      </TileGrid>

      <T variant="h2">Meu espaço</T>
      <TileGrid>
        <Tile icon="help-circle-outline" label="Ajuda" note="Explicações curtas" onPress={() => router.push('/help')} />
        <Tile icon="journal-outline" label="Histórico" onPress={() => router.push('/history')} />
        <Tile icon="shield-checkmark-outline" label="Privacidade" onPress={() => router.push('/privacy')} />
        {!leaving && (
          <Tile
            icon={paused ? 'play-circle-outline' : 'pause-circle-outline'}
            label={paused ? 'Retomar perguntas' : 'Pausar perguntas'}
            note="Sem precisar explicar"
            onPress={() => setPaused(!paused)}
          />
        )}
        <Tile icon="watch-outline" label="Relógio" note="Simulação" onPress={() => router.push('/watch')} />
        <Tile icon="flask-outline" label="Demonstração" onPress={() => router.push('/demo')} />
      </TileGrid>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
