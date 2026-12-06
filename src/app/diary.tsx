import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, ChoiceList, Field, Scale, Screen, T } from '../components/ui';
import { useStore } from '../store';
import { goBack } from '../nav';

const SKIP = 'Prefiro não responder';

export default function Diary() {
  const { turno } = useLocalSearchParams<{ turno?: string }>();
  const morning = turno !== 'noite';
  const { addEntry } = useStore();
  const [a, setA] = useState<Record<string, string | number>>({});
  const set = (k: string) => (v: string | number) => setA({ ...a, [k]: v });
  const str = (k: string) => (typeof a[k] === 'string' ? (a[k] as string) : undefined);
  const num = (k: string) => (typeof a[k] === 'number' ? (a[k] as number) : undefined);

  const save = () => {
    addEntry(morning ? 'diario-manha' : 'diario-noite', a);
    goBack();
  };

  return (
    <Screen>
      <T variant="h1">{morning ? 'Diário da manhã' : 'Diário da noite'}</T>
      <T muted>Todas as perguntas são opcionais.</T>
      {morning ? (
        <>
          <T variant="bodyBold">Como você dormiu?</T>
          <ChoiceList options={['Dormi bem', 'Dormi mais ou menos', 'Dormi mal', SKIP]} value={str('sono')} onChange={set('sono')} />
          <T variant="bodyBold">Como você acordou?</T>
          <ChoiceList options={['Com energia', 'Com pouca energia', 'Sem energia', SKIP]} value={str('acordou')} onChange={set('acordou')} />
          <T variant="bodyBold">Hoje vai ter alguma mudança na sua rotina?</T>
          <ChoiceList options={['Sim', 'Não', 'Não sei', SKIP]} value={str('mudancas')} onChange={set('mudancas')} />
          <Field label="Qual mudança (opcional)" value={str('mudancasTexto') ?? ''} onChangeText={set('mudancasTexto')} />
        </>
      ) : (
        <>
          <T variant="bodyBold">Algo inesperado aconteceu hoje?</T>
          <ChoiceList options={['Sim', 'Não', 'Não sei', SKIP]} value={str('imprevisto')} onChange={set('imprevisto')} />
          <Field label="O que aconteceu hoje (opcional)" value={str('eventos') ?? ''} onChangeText={set('eventos')} multiline />
          <Scale label="Quanto contato com pessoas você precisou ter?" value={num('demandaSocial')} onChange={set('demandaSocial')} />
          <Scale label="Quanto você precisou disfarçar seu jeito?" value={num('camuflagem')} onChange={set('camuflagem')} />
          <Scale label="Quanto cansaço você sente agora?" value={num('cansaco')} onChange={set('cansaco')} />
          <Scale label="Quanta fome você sente agora?" value={num('fome')} onChange={set('fome')} />
        </>
      )}
      <Button label="Salvar" onPress={save} />
    </Screen>
  );
}
