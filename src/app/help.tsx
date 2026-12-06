import { ListenButton } from '../components/ListenButton';
import { Button, Card, Screen, T } from '../components/ui';
import { goBack } from '../nav';

/** Explicações curtas e literais, sem termos técnicos. Ajuda não substitui o contato com a pesquisadora. */
const SECTIONS: { title: string; text: string }[] = [
  {
    title: 'O que é o Halo',
    text: 'O Halo ajuda você a perceber como está, o que acontece ao redor e quando surgem momentos difíceis. Tudo fica no seu celular.',
  },
  {
    title: 'Responder uma pergunta',
    text: 'Toque no bloco que mostra como você está. Os detalhes são opcionais. Se não quiser responder agora, toque em "Agora não": a pergunta continua pendente.',
  },
  {
    title: 'Desfazer um registro',
    text: 'Logo depois de registrar, toque em "Desfazer este registro". Se era uma pergunta, ela volta a ficar pendente.',
  },
  {
    title: 'Registrar um episódio',
    text: 'Use o botão "Episódio", no alto da tela. Responda só o que quiser.',
  },
  {
    title: 'Pausar as perguntas',
    text: 'Pausar não apaga nada. Você pode retomar quando quiser, exceto depois de pedir para sair do estudo.',
  },
  {
    title: 'Sair do estudo ou apagar dados',
    text: 'Está em "Privacidade". Os pedidos de saída e de exclusão ficam registrados.',
  },
  {
    title: 'Sons e vibração',
    text: 'Vêm desligados. Você liga em "Ajustes", se quiser.',
  },
];

export default function Help() {
  return (
    <Screen>
      <T variant="h1">Ajuda</T>
      <T muted>Explicações curtas. Para dúvidas sobre o estudo, fale com a pesquisadora responsável.</T>
      <ListenButton text={SECTIONS.map((s) => `${s.title}. ${s.text}`).join(' ')} />
      {SECTIONS.map((s) => (
        <Card key={s.title}>
          <T variant="h2">{s.title}</T>
          <T>{s.text}</T>
        </Card>
      ))}
      <Button label="Voltar" variant="secondary" onPress={() => goBack()} />
    </Screen>
  );
}
