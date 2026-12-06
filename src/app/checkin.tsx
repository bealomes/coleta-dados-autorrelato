import { useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentProps } from 'react';
import { View } from 'react-native';
import { SupportCard } from '../components/SupportCard';
import { Tile, TileGrid } from '../components/Tile';
import { Button, ChoiceList, Field, Scale, Screen, T } from '../components/ui';
import { delayMinutes } from '../logic';
import { FIXED_STATES, NEEDS_SUPPORT, useStore } from '../store';
import { goBack } from '../nav';

const ME = 'Eu';

/** Ícone padrão dos estados fixos; os estados da pessoa usam o ícone escolhido nos Ajustes ou um círculo. */
const STATE_DEFAULT_ICON: Record<string, ComponentProps<typeof Ionicons>['name']> = {
  Neutro: 'remove-circle-outline',
  'Preciso de pausa': 'pause-circle-outline',
  'Prefiro não responder': 'chatbubble-outline',
};
const SENSES = ['Som', 'Luz', 'Toque', 'Cheiro', 'Movimento ao redor'] as const;
const BASE = [
  { label: 'Sono', names: ['Ruim', 'Regular', 'Bom', 'Ótimo'] },
  { label: 'Humor', names: ['Baixo', 'Mais ou menos', 'Bom', 'Ótimo'] },
  { label: 'Cansaço' },
  { label: 'Fome' },
] as const;
const YES_NO = ['Sim', 'Não'] as const;
const PLACES = ['Em casa', 'No trabalho ou estudo', 'Na rua', 'Outro lugar'] as const;
const COMPANY = ['Sozinha(o)', 'Com pessoas conhecidas', 'Com pessoas desconhecidas'] as const;
/** "Imprevisto" fica numa pergunta própria (ajuste `contextoMomento`), não nos detalhes. */
const CONTEXT_CHOICES = [
  { key: 'Mudança de rotina', options: YES_NO },
  { key: 'Lugar', options: PLACES },
  { key: 'Companhia', options: COMPANY },
] as const;

/** Pergunta momentânea: um toque registra. Detalhes são opcionais e não há limite de tempo. */
export default function Checkin() {
  const { promptId } = useLocalSearchParams<{ promptId?: string }>();
  const { config, meta, prompts, addEntry, answerPrompt } = useStore();
  // O apoiador responde em nome da pessoa só com o termo aceito; a resposta fica marcada como dele.
  const supporterReady = config.supporter !== '' && !!meta.supporterTermAt;
  const [who, setWho] = useState(ME);
  const prompt = prompts.find((p) => p.id === promptId);
  const [details, setDetails] = useState(false);
  const [senses, setSenses] = useState<Record<string, number>>({});
  const [base, setBase] = useState<Record<string, number>>({});
  const [ctx, setCtx] = useState<Record<string, string>>({});
  const [social, setSocial] = useState<number>();
  const [context, setContext] = useState('');
  const [unexpected, setUnexpected] = useState<string>();
  const [answered, setAnswered] = useState<string | null>(null);

  const states = [...config.states, ...FIXED_STATES];
  const answer = (state: string) => {
    if (prompt) answerPrompt(prompt.id, state);
    addEntry(
      'momentanea',
      {
        estado: state,
        gatilho: prompt?.trigger ?? 'pessoa',
        ...(prompt && { enviadaEm: prompt.sentAt, atrasoMin: delayMinutes(prompt.sentAt, undefined) }),
        ...senses,
        ...base,
        ...ctx,
        ...(social !== undefined && { 'Demanda social': social }),
        ...(context.trim() && { contexto: context.trim() }),
        ...(unexpected && { imprevisto: unexpected }),
      },
      who === ME ? 'pessoa' : 'apoiador',
    );
    setAnswered(state);
  };

  const later = () => {
    if (prompt) answerPrompt(prompt.id, 'Agora não');
    goBack();
  };

  if (answered) {
    return (
      <Screen>
        <T variant="h1">Registrado</T>
        <T>Você respondeu: {answered}.</T>
        {answered === NEEDS_SUPPORT && <SupportCard />}
        <Button label="Voltar ao início" onPress={() => goBack()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <T variant="h1">Como você está agora?</T>
      {prompt && <T variant="caption" muted>Pergunta enviada há {delayMinutes(prompt.sentAt, undefined)} min. Sem pressa.</T>}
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
          <T muted>Como está o corpo hoje?</T>
          {BASE.map((b) => (
            <Scale key={b.label} label={b.label} names={'names' in b ? b.names : undefined} value={base[b.label]} onChange={(v) => setBase({ ...base, [b.label]: v })} />
          ))}
          <T muted>O que está acontecendo ao redor?</T>
          {CONTEXT_CHOICES.map((c) => (
            <View key={c.key} style={{ gap: 6 }}>
              <T variant="bodyBold">{c.key}</T>
              <ChoiceList options={c.options} value={ctx[c.key]} onChange={(v) => setCtx({ ...ctx, [c.key]: v })} />
            </View>
          ))}
          <Scale label="Demanda social" value={social} onChange={setSocial} />
          <Field label="Mais alguma coisa sobre o contexto (opcional)" value={context} onChangeText={setContext} />
        </>
      )}
      {config.contextoMomento && (
        <>
          <T variant="bodyBold">Algo inesperado aconteceu agora?</T>
          <ChoiceList options={['Sim', 'Não', 'Não sei']} value={unexpected} onChange={setUnexpected} />
        </>
      )}
      <T variant="h3">Toque em uma opção para registrar</T>
      {supporterReady && (
        <>
          <T variant="bodyBold">Quem está respondendo?</T>
          <ChoiceList options={[ME, `Apoiador: ${config.supporter}`]} value={who} onChange={setWho} />
        </>
      )}
      <TileGrid>
        {states.map((st) => (
          <Tile
            key={st}
            icon={STATE_DEFAULT_ICON[st] ?? 'ellipse-outline'}
            glyph={config.stateIcons[st]}
            label={st}
            onPress={() => answer(st)}
          />
        ))}
      </TileGrid>
      <Tile wide icon="time-outline" label="Agora não" note="Sem problema, a pergunta continua pendente" onPress={later} />
    </Screen>
  );
}
