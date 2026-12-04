import { router } from 'expo-router';
import { useState } from 'react';
import { AlertBanner } from '../components/AlertBanner';
import { SupportCard } from '../components/SupportCard';
import { Button, ChoiceList, Field, Scale, Screen, T } from '../components/ui';
import { useStore } from '../store';
import { goBack } from '../nav';

const ME = 'Eu';
const WHEN = ['Agora', 'Mais cedo hoje', 'Outro dia'] as const;

/** Registro de episódio: só o nome é obrigatório. Pode ser feito pelo apoiador autorizado. */
export default function Episode() {
  const { config, addEntry } = useStore();
  const supporter = config.supporter ? `Apoiador: ${config.supporter}` : null;
  const [who, setWho] = useState(ME);
  const [label, setLabel] = useState<string>();
  const [intensity, setIntensity] = useState<number>();
  const [when, setWhen] = useState<string>(WHEN[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = () => {
    if (!label) return setError(true);
    addEntry(
      'episodio',
      { nome: label, quando: when, ...(intensity !== undefined && { intensidade: intensity }), ...(note.trim() && { nota: note.trim() }) },
      who === ME ? 'pessoa' : 'apoiador',
    );
    setSaved(true);
  };

  if (saved) {
    return (
      <Screen>
        <T variant="h1">Registrado</T>
        <T>Quando quiser, você pode fazer a retrospectiva deste episódio.</T>
        {intensity === 3 && <SupportCard />}
        <Button label="Fazer retrospectiva agora" variant="secondary" onPress={() => router.replace('/retro')} />
        <Button label="Voltar ao início" onPress={() => goBack()} />
      </Screen>
    );
  }

  return (
    <Screen alert={error ? <AlertBanner level={3} message="Escolha um nome para o episódio antes de salvar." /> : undefined}>
      {supporter && (
        <>
          <T variant="bodyBold">Quem está registrando?</T>
          <ChoiceList options={[ME, supporter]} value={who} onChange={setWho} />
        </>
      )}
      <T variant="bodyBold">Que nome você dá ao que aconteceu?</T>
      <ChoiceList options={config.episodeLabels} value={label} onChange={(v) => { setLabel(v); setError(false); }} />
      <Scale label="Intensidade (opcional)" value={intensity} onChange={setIntensity} />
      <T variant="bodyBold">Quando foi?</T>
      <ChoiceList options={WHEN} value={when} onChange={setWhen} />
      <Field label="Nota (opcional)" value={note} onChangeText={setNote} multiline />
      <Button label="Salvar" onPress={save} />
    </Screen>
  );
}
