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
