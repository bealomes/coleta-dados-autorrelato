import { router } from 'expo-router';
import { useState } from 'react';
import { Button, ChoiceList, Field, Screen, T } from '../components/ui';
import { useStore } from '../store';

const fmt = (t: number) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

export default function Retro() {
  const { config, entries, addEntry } = useStore();
  const episodes = entries.filter((e) => e.kind === 'episodio').slice(-5).reverse();
  const options = episodes.map((e) => `${e.data.nome} em ${fmt(e.at)}`);
  const [episode, setEpisode] = useState<string>();
  const [strategy, setStrategy] = useState<string>();
  const [helped, setHelped] = useState<string>();
  const [recovery, setRecovery] = useState('');

  const save = () => {
    const ep = episodes[options.indexOf(episode ?? '')];
    addEntry('retrospectiva', {
      ...(ep && { episodioId: ep.id }),
      ...(strategy && { estrategia: strategy }),
      ...(helped && { ajudou: helped }),
      ...(recovery.trim() && { recuperacao: recovery.trim() }),
    });
    router.back();
  };

  return (
    <Screen>
      <T variant="h1">Retrospectiva</T>
      <T muted>Faça quando quiser. Todas as perguntas são opcionais.</T>
      {options.length > 0 && (
        <>
          <T variant="bodyBold">Sobre qual episódio?</T>
          <ChoiceList options={options} value={episode} onChange={setEpisode} />
        </>
      )}
      <T variant="bodyBold">O que você fez?</T>
      <ChoiceList options={[...config.strategies, 'Outra coisa', 'Nada']} value={strategy} onChange={setStrategy} />
      <T variant="bodyBold">Ajudou?</T>
      <ChoiceList options={['Ajudou', 'Ajudou um pouco', 'Não ajudou', 'Não sei']} value={helped} onChange={setHelped} />
      <Field label="Como foi a recuperação (opcional)" value={recovery} onChangeText={setRecovery} multiline />
      <Button label="Salvar" onPress={save} />
    </Screen>
  );
}
