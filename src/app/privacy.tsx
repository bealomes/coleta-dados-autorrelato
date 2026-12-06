import { useState } from 'react';
import { Button, Card, Screen, T, Toggle } from '../components/ui';
import { useStore } from '../store';

const fmt = (t: number) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

/** Quem pode ver os dados, controle do apoiador e pedidos de saída ou exclusão. */
export default function Privacy() {
  const { config, meta, updateConfig, setMeta, setPaused } = useStore();
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  return (
    <Screen>
      <T variant="h1">Privacidade</T>

      <Card>
        <T variant="h2">Quem pode ver seus dados</T>
        <T>• Você: tudo, na tela Histórico.</T>
        <T>• Quem pesquisa: seus registros, ligados a um código, sem o seu nome nem os seus contatos.</T>
        <T>• Apoiador: só o que você autorizar abaixo.</T>
        <T>• Ninguém recebe aviso automático.</T>
      </Card>

      <Card>
        <T variant="h2">Apoiador</T>
        {config.supporter === '' ? (
          <T muted>Nenhum apoiador autorizado. Você pode indicar um em Ajustes, em “Para momentos difíceis”.</T>
        ) : (
          <>
            <T>Apoiador autorizado: {config.supporter}</T>
            <T muted>Ele pode registrar episódios em seu nome. Os registros dele ficam marcados como “registrado pelo apoiador”.</T>
            <Toggle
              label="O apoiador pode ver meus registros"
              value={config.supporterCanSee}
              onChange={(v) => updateConfig({ supporterCanSee: v })}
            />
            {meta.supporterTermAt ? (
              <T variant="caption" muted>Termo do apoiador aceito em {fmt(meta.supporterTermAt)}.</T>
            ) : (
              <>
                <T variant="bodyBold">Termo do apoiador</T>
                <T muted>Registrar em nome de outra pessoa exige respeito: só registrar o que ela pediu, não compartilhar o que vê e parar quando ela pedir.</T>
                <Button label="O apoiador leu e aceita o termo" variant="secondary" onPress={() => setMeta({ supporterTermAt: Date.now() })} />
              </>
            )}
            {confirmRevoke ? (
              <>
                <Button
                  label="Confirmar: retirar autorização"
                  onPress={() => {
                    updateConfig({ supporter: '', supporterCanSee: false });
                    setMeta({ supporterTermAt: undefined });
                    setConfirmRevoke(false);
                  }}
                />
                <Button label="Cancelar" variant="secondary" onPress={() => setConfirmRevoke(false)} />
              </>
            ) : (
              <Button label="Retirar autorização do apoiador" variant="secondary" onPress={() => setConfirmRevoke(true)} />
            )}
          </>
        )}
      </Card>

      <Card>
        <T variant="h2">Sair do estudo ou apagar dados</T>
        <T muted>Você pode pedir a qualquer momento, sem explicar. Neste protótipo o pedido fica registrado e vai junto na exportação; nada é apagado sozinho.</T>
        {meta.exitRequestedAt ? (
          <T>Pedido de saída registrado em {fmt(meta.exitRequestedAt)}. Nenhuma pergunta será enviada.</T>
        ) : (
          <Button
            label="Pedir para sair do estudo"
            variant="secondary"
            onPress={() => {
              setMeta({ exitRequestedAt: Date.now() });
              setPaused(true);
            }}
          />
        )}
        {meta.deletionRequestedAt ? (
          <T>Pedido de exclusão registrado em {fmt(meta.deletionRequestedAt)}.</T>
        ) : (
          <Button label="Pedir exclusão dos meus dados" variant="secondary" onPress={() => setMeta({ deletionRequestedAt: Date.now() })} />
        )}
      </Card>
    </Screen>
  );
}
