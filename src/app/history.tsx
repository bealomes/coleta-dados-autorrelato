import { router } from 'expo-router';
import { useState } from 'react';
import { ReviewCard } from '../components/ReviewCard';
import { Button, Card, Scale, Screen, T } from '../components/ui';
import { delayMinutes } from '../logic';
import { shareExport } from '../shareExport';
import { useStore, type EntryKind } from '../store';

const KIND: Record<EntryKind, string> = {
  momentanea: 'Pergunta momentânea',
  'diario-manha': 'Diário da manhã',
  'diario-noite': 'Diário da noite',
  episodio: 'Episódio',
  retrospectiva: 'Retrospectiva',
};

const fmt = (t: number) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export default function History() {
  const store = useStore();
  const { participantId, entries, prompts, configChanges, pauses, meta, setMeta, resetAll } = store;
  const [confirm, setConfirm] = useState(false);
  const answered = prompts.filter((p) => p.answeredAt && p.answer !== 'Agora não');
  const postponed = prompts.filter((p) => p.answer === 'Agora não').length;
  const pending = prompts.filter((p) => !p.answeredAt).length;
  const avgDelay = answered.length
    ? Math.round(answered.reduce((s, p) => s + delayMinutes(p.sentAt, p.answeredAt), 0) / answered.length)
    : 0;

  return (
    <Screen>
      <T variant="caption" muted>Seu código no estudo: {participantId}</T>

      <Card>
        <T variant="h2">Perguntas</T>
        <T>Enviadas: {prompts.length}</T>
        <T>Respondidas: {answered.length} (atraso médio de {avgDelay} min)</T>
        <T>Adiadas com "agora não": {postponed}</T>
        <T>Pendentes: {pending}</T>
      </Card>

      <ReviewCard />

      <Button label="Mudar configuração" variant="secondary" onPress={() => router.push('/setup')} />
      <Button label="Privacidade e apoiador" variant="secondary" onPress={() => router.push('/privacy')} />
      <Button label="Exportar meus dados (JSON)" variant="secondary" onPress={() => shareExport(store)} />

      <Card>
        <T variant="h2">Mudanças de configuração</T>
        {configChanges.length === 0 && <T muted>Nenhuma ainda.</T>}
        {[...configChanges].reverse().map((c) => (
          <T key={c.at} variant="caption">
            {fmt(c.at)}: {c.changes.map((x) => `${x.key} de ${JSON.stringify(x.from)} para ${JSON.stringify(x.to)}`).join('; ')}
          </T>
        ))}
        <T variant="h3">Pausas</T>
        {pauses.length === 0 && <T muted>Nenhuma pausa.</T>}
        {[...pauses].reverse().map((p) => (
          <T key={p.from} variant="caption">
            {fmt(p.from)} até {p.to ? fmt(p.to) : 'agora (em pausa)'}
          </T>
        ))}
      </Card>

      <Card>
        <T variant="h2">Fim do estudo</T>
        <Scale
          label="Quanto o estudo pesou na sua rotina?"
          value={meta.endOfStudy?.load}
          onChange={(load) => setMeta({ endOfStudy: { load, at: Date.now() } })}
        />
      </Card>

      <T variant="h2">Seus registros</T>
      {entries.length === 0 && <T muted>Nenhum registro ainda.</T>}
      {[...entries].reverse().map((e) => (
        <Card key={e.id}>
          <T variant="bodyBold">{KIND[e.kind]}</T>
          <T variant="caption" muted>
            {fmt(e.at)}
            {e.by === 'apoiador' ? ' · registrado pelo apoiador' : ''}
          </T>
          {Object.entries(e.data).map(([k, v]) => (
            <T key={k} variant="caption">{k}: {String(v)}</T>
          ))}
        </Card>
      ))}

      <Card>
        <T variant="h3">Apagar dados</T>
        <T muted>Apaga todos os registros e a configuração deste aparelho.</T>
        {confirm ? (
          <>
            <Button label="Confirmar: apagar tudo" onPress={() => { resetAll(); router.replace('/'); }} />
            <Button label="Cancelar" variant="secondary" onPress={() => setConfirm(false)} />
          </>
        ) : (
          <Button label="Apagar todos os meus dados" variant="secondary" onPress={() => setConfirm(true)} />
        )}
      </Card>
    </Screen>
  );
}
