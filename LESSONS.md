# Lições aprendidas

Cada lição traz a evidência, o local (commit e código) e o que foi feito.

## L-001: bun instalado, mas fora do PATH, e sem `bunx`

- **Evidência:** `bun: command not found`. O instalador oficial falhou com
  `error: unzip is required to install bun`, mas `~/.bun/bin/bun --version` respondia `1.4.5`.
  Também não existia o atalho `bunx`.
- **Local:** ambiente (WSL); commit inicial.
- **Solução:** `export PATH=$HOME/.bun/bin:$PATH` e `bun x <pacote>` no lugar de `bunx`. Para
  deixar permanente, adicione o `export` ao `~/.bashrc`.

## L-002: SVGs do logo trazem um bloco C2PA de dezenas de KB

- **Evidência:** `logo/halo-mark-light.svg` tem um `<metadata><c2pa:manifest>` em base64 bem
  maior que o próprio desenho.
- **Local:** `src/components/Halo.tsx`, `assets/brand/*.svg`; commit inicial.
- **Solução:** o componente usa só os paths (círculos e o path do anel tremido). Os SVGs
  quadrados das lojas foram gerados sem o bloco `<metadata>`. Os arquivos em `logo/` ficaram
  intactos.

## L-003: TypeScript 6 não inclui `@types/*` automaticamente

- **Evidência:** `tsc --noEmit` deu `TS2307: Cannot find module 'bun:test'` mesmo com
  `@types/bun` instalado.
- **Local:** `tsconfig.json`; commit inicial.
- **Solução:** `"types": ["bun"]` em `compilerOptions`.

## L-004: navegar logo depois de atualizar o estado volta para a tela anterior

- **Evidência:** ao salvar a configuração inicial, a tela não saía de `/setup`. `router.replace('/')`
  rodava antes do render com `setupDone: true`, e o `<Redirect>` do Início mandava de volta.
- **Local:** `src/app/setup.tsx` (`useEffect` sobre `saved`); commit inicial.
- **Solução:** marcar `saved` junto com a atualização e navegar num `useEffect`, depois do
  render com a configuração nova.

## L-005: Metro em modo CI não recarrega edições

- **Evidência:** com `CI=1 expo start`, o log mostrava "reloads are disabled", e as correções não
  apareciam no navegador.
- **Local:** fluxo de desenvolvimento.
- **Solução:** rodar `bun run web` sem `CI=1` durante o desenvolvimento.

## L-006: foco por script não dispara `onFocus` em aba sem foco

- **Evidência:** `element.focus()` via DevTools deixava `outlineWidth: 0px`, mas com foco real
  (clique ou teclado na janela ativa) o contorno de 2 px aparece.
- **Local:** `src/components/ui.tsx` (`Button`).
- **Solução:** nenhuma mudança no código. Para testar o contorno de foco, use a janela ativa ou
  um teste manual com teclado.

## L-007: reload do Metro entre duas edições mostra erro que não existe mais

- **Evidência:** log do servidor com `ReferenceError: SettingsButton is not defined` logo após
  usar o componente no `_layout.tsx` e antes de adicionar o `import`.
- **Local:** `src/app/_layout.tsx`.
- **Solução:** adicionar o `import` e conferir com `bun run typecheck` antes de olhar o log. O
  erro sumiu sozinho no reload seguinte.

## L-008: captura de tela logo após uma ação pode mostrar o estado anterior

- **Evidência:** após trocar de paleta, o campo de nome apareceu vazio na captura, mas
  `document.querySelector('input').value` retornava "Bea" e uma segunda captura mostrou o texto.
- **Local:** verificação manual no navegador.
- **Solução:** confirmar o valor pelo DOM antes de concluir que há bug de estado.

## L-009: rotas novas só entram no tipo com o servidor do Expo rodando

- **Evidência:** `bun run typecheck` falhou com `"/privacy"` e `"/consent"` não atribuíveis ao tipo
  de rota (commit e828f69), com `typedRoutes` ligado e o servidor parado.
- **Local:** `.expo/types/router.d.ts`, gerado por `expo start`.
- **Solução:** subir `bun expo start --web --port 8081` e rodar o typecheck de novo. Em CI,
  é preciso gerar `.expo/types` antes do typecheck (não verificado qual comando faz isso sem o servidor).

## L-010: `bun test` não importa arquivos que importam `react-native`

- **Evidência:** a primeira versão de `exportData.ts` misturava a montagem do JSON com
  `Share`/`Platform`, o que impediria testar a parte pura (o Flow do react-native não é lido pelo bun).
- **Local:** `src/exportData.ts` (puro) e `src/shareExport.ts` (plataforma), commit e828f69.
- **Solução:** separar lógica pura de código de plataforma e importar só tipos (`import type`) nos
  testes.

## L-011: planejar a partir do relógio exige separar "venceu" de "planejou"

- **Evidência:** com o app fechado, uma pergunta planejada vence sem ninguém criar o `Prompt`.
  Teste manual: slot movido 10 min para o passado virou "atrasada 10 min" ao abrir (commit 29db170).
- **Local:** `receiveSlots` em `src/store.tsx`, `useScheduler` em `src/scheduler.ts`.
- **Solução:** o plano guarda horários; ao abrir e a cada 30 s o que venceu vira `Prompt` com
  `sentAt` igual ao horário planejado, para o atraso refletir o que a pessoa viveu.

## L-012: o lint do Expo pegou padrões que o typecheck deixa passar

- **Evidência:** `bun run lint` (primeira execução, que também criou `eslint.config.js`) acusou 16
  erros: componente `WatchButton` criado dentro do render do relógio, `Date.now()` no render do
  Início, `ref.current` escrito durante o render em `useScheduler` e aspas sem escape em JSX
  (commits do grupo E).
- **Local:** `src/app/watch.tsx`, `src/app/index.tsx`, `src/scheduler.ts`, `src/app/privacy.tsx`.
- **Solução:** `WatchButton` virou componente de módulo; `useNow` (atualiza a cada 30 s) substitui
  `Date.now()` no render; a ref é atualizada em `useEffect`; aspas viraram “ ”. Rodar `bun run lint`
  junto com `typecheck` e `test`.

## L-013: `router.back()` sem histórico gera erro "GO_BACK was not handled"

- **Evidência:** ao recarregar `/checkin` (ou abrir a rota por link) e tocar em "Agora não" ou "Voltar
  ao início", o Expo mostrou "The action 'GO_BACK' was not handled by any navigator" (captura de tela
  da pessoa que testou, 2026-12-04).
- **Local:** `router.back()` em `checkin.tsx`, `diary.tsx`, `episode.tsx` e `retro.tsx`.
- **Solução:** `goBack()` em `src/nav.ts` volta se houver histórico e, senão, vai para o Início.

## L-014: o pedido de saída precisa ser imposto no estado, não só escondido na tela

- **Evidência:** o pedido de saída só gravava `exitRequestedAt`; as perguntas continuavam e a
  tela de pausa ainda oferecia "Retomar" (análise do Cap. 7, pág. 98 e 107, contra o código).
- **Local:** `setPaused` em `src/store.tsx`, `canResume` em `src/logic.ts`.
- **Solução:** a regra fica no store (`canResume`, testada). A UI só esconde o botão, mas o
  estado recusa a retomada mesmo que um botão antigo seja acionado.

## L-015: a exportação precisa tirar todo dado de terceiro, não só o da pessoa

- **Evidência:** `buildExport` tirava nome e contatos, mas mantinha o nome do apoiador
  (`config.supporter`) no JSON.
- **Local:** `src/exportData.ts` e `src/exportData.test.ts`.
- **Solução:** o teste verifica que nem o nome da pessoa, nem os contatos, nem o apoiador aparecem.

## L-016: o linter do React não deixa mudar o valor devolvido por um hook

- **Evidência:** `CI=1 bun expo lint` recusou `player.volume = ...` em `checkin.tsx` ("This value cannot be modified"), com `player` vindo de `useAudioPlayer`.
- **Local:** `src/app/checkin.tsx` e o novo `src/sound.ts`.
- **Solução:** o som saiu do hook para `playConfirm(volume)` em `src/sound.ts`, que cria o player com `createAudioPlayer` na primeira vez e ajusta o volume a cada toque.

## L-017: no teste headless, o estado "pressionado" só aparece com o evento certo

- **Evidência:** com `page.mouse.down()` do Playwright, o contorno e a opacidade do bloco não mudavam; com `dispatchEvent('mousedown')` o contorno foi a 3 px e a opacidade a 0,85. O código estava certo; o teste é que não acionava o Pressable do react-native-web.
- **Local:** verificação com Playwright (fora do repositório), `src/components/Tile.tsx` e `src/components/ui.tsx`.
- **Solução:** testar o estado pressionado com `dispatchEvent('mousedown')`. Em aparelho real ainda não foi conferido.

## L-018: o modelo de Pages usava `main`, e o padrão `single` quebra links diretos

- **Evidência:** `git branch` mostra só `master`, mas o modelo do `docs/publicacao.md` disparava o workflow em `main`, então o deploy nunca rodaria. Além disso, `web.output` vem como `single` por padrão, e a documentação do Expo (`config/app.md`) diz que `static` é o modo com HTML por rota. Sem isso, `/setup` e `/watch` dão 404 em um host estático.
- **Local:** `.github/workflows/pages.yml` (gatilho em `master`), `app.json` (`web.output`, `experiments.baseUrl`); commit cc2d10e.
- **Solução:** gatilho em `master`, `web.output: "static"` e `experiments.baseUrl: "/coleta-dados-autorrelato"`. Verificado com `bun run build:web` e um servidor local no subcaminho: `coleta-dados-autorrelato/setup.html` e `watch.html` respondem 200, e a raiz sem o subcaminho responde 404. Não verificado no Pages real.

## L-019: o git usava a credencial de outra conta, e o erro "not found" escondia isso

- **Evidência:** o primeiro push deu `remote: Repository not found`. A API pública do GitHub respondia 200 para o repositório, então ele existia. Depois, com o remote corrigido, o erro virou `Permission to bealomes/coleta-dados-autorrelato.git denied to bealomes-amp` (403). A identidade `bealomes-amp` estava no `~/.gitconfig`, e a credencial salva pelo git era dessa conta.
- **Local:** ambiente (credencial do git e `~/.gitconfig`), sem mudança no repositório; sequência de `git remote set-url` e `git push` no terminal.
- **Solução:** a conta usada para o push precisa ter permissão de escrita (convite como Write em Settings > Collaborators). Para trocar a credencial salva, usar `printf "protocol=https\nhost=github.com\n\n" | git credential reject`. Quando o erro diz "not found" para um repositório que existe, suspeitar de credencial antes de suspeitar da URL.
