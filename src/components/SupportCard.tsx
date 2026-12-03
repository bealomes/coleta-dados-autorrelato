import { useStore } from '../store';
import { Card, T } from './ui';

/** Mostra só o que a própria pessoa cadastrou. Nada é enviado a terceiros. */
export function SupportCard() {
  const { config } = useStore();
  return (
    <Card>
      <T variant="h3">O que você cadastrou para estes momentos</T>
      {config.strategies.length > 0 ? (
        config.strategies.map((s) => <T key={s}>• {s}</T>)
      ) : (
        <T muted>Nenhuma estratégia cadastrada.</T>
      )}
      {config.contacts.length > 0 && (
        <>
          <T variant="bodyBold">Contatos</T>
          {config.contacts.map((c) => <T key={c}>• {c}</T>)}
        </>
      )}
      <T variant="caption" muted>Nenhum aviso foi enviado a outras pessoas.</T>
    </Card>
  );
}
