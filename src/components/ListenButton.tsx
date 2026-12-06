import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { Button } from './ui';

/** Lê o texto em voz alta (GAIA G15/G16: texto também em áudio). Para ao sair da tela. */
export function ListenButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => void Speech.stop(), []);

  const toggle = () => {
    if (speaking) {
      void Speech.stop();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    Speech.speak(text, {
      language: 'pt-BR',
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  return <Button label={speaking ? 'Parar de ouvir' : 'Ouvir esta tela'} variant="secondary" onPress={toggle} />;
}
