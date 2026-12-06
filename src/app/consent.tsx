import { Redirect } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertBanner } from '../components/AlertBanner';
import { Halo } from '../components/Halo';
import { ListenButton } from '../components/ListenButton';
import { Button, Card, Screen, T, Toggle } from '../components/ui';
import { CONSENT_VERSION, useStore } from '../store';

/** Texto provisório: trocar pelo TCLE aprovado pelo CEP antes de usar com participantes. */
const POINTS = [
  'A participação é voluntária. Você pode pausar, sair do estudo ou pedir a exclusão dos seus dados quando quiser, sem explicar.',
  'O app guarda as suas respostas e os horários delas. Neste estudo, nenhum sinal do corpo é coletado.',
  'Quem pesquisa vê um código (pseudônimo), não o seu nome.',
  'Um apoiador só participa se você autorizar, e você pode retirar a autorização a qualquer momento.',
  'O app não é um serviço de emergência e não avisa ninguém sozinho.',
];

export default function Consent() {
  const { meta, setMeta } = useStore();
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState(false);

  if (meta.consent) return <Redirect href="/" />;

  return (
    <Screen alert={error ? <AlertBanner level={2} message="Marque que você leu e aceita para continuar." /> : undefined}>
      <View style={styles.brand}>
        <Halo size={48} />
        <T variant="wordmark">Halo</T>
      </View>
      <T variant="h1">Antes de começar</T>
      <T variant="caption" muted>Texto provisório do protótipo, versão {CONSENT_VERSION}.</T>
      <ListenButton text={POINTS.join(' ')} />
      <Card>
        {POINTS.map((p) => (
          <T key={p}>• {p}</T>
        ))}
      </Card>
      <Toggle label="Li e aceito participar" value={agree} onChange={(v) => { setAgree(v); setError(false); }} />
      <Button
        label="Continuar"
        onPress={() => (agree ? setMeta({ consent: { acceptedAt: Date.now(), version: CONSENT_VERSION } }) : setError(true))}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
