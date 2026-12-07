# Registro de decisões de arquitetura (ADR)

Formato: contexto, decisão, consequências, local. Os commits citados são os que introduziram a
decisão.

## ADR-001: Expo + expo-router em TypeScript

- **Data:** 2026-12-03
- **Contexto:** o app precisa rodar em Android e iPhone, e a primeira entrega é um protótipo
  visual para a qualificação. A pesquisadora não tem Mac nem Android Studio configurados.
- **Decisão:** Expo SDK 58 (template `blank-typescript`) com expo-router (rotas em `src/app/`).
  Roda no Expo Go e no navegador sem build nativo. Gerenciador: bun.
- **Consequências:** só módulos incluídos no Expo Go funcionam sem development build. Módulos
  nativos próprios (por exemplo, o SDK de sensores da Samsung) vão exigir `expo run:android`
  ou EAS Build.
- **Local:** commit inicial (`feat: scaffold Halo self-report prototype`); `package.json`,
  `app.json`, `src/app/_layout.tsx`.

## ADR-002: relógio simulado dentro do app do celular

- **Contexto:** React Native não tem suporte maduro para Wear OS nem watchOS, e o Cap. 7 prevê
  Galaxy Watch com Samsung Health Sensor SDK, o que exige app nativo em Kotlin e aprovação no
  programa de parceiros da Samsung.
- **Decisão:** no protótipo, as telas do relógio são desenhadas numa moldura redonda de 300 px
  dentro do app (`/watch`), sempre com fundo musgo, como pede a especificação.
- **Consequências:** serve para apresentar e validar o design. O app de relógio real é trabalho
  separado (provavelmente Kotlin/Compose for Wear OS) e vai conversar com o celular depois.
- **Local:** commit inicial; `src/app/watch.tsx`.

## ADR-003: dados só no aparelho (AsyncStorage), sem servidor

- **Contexto:** o protótipo não pode coletar dados de participantes antes da aprovação do CEP A.
- **Decisão:** um único documento JSON na chave `halo:v1` do AsyncStorage (`localStorage` na
  web), com pseudônimo, configuração, log de mudanças de configuração, perguntas e registros.
  Cada registro guarda `configVersion`, e cada pergunta guarda gatilho, envio, resposta e atraso.
- **Consequências:** é simples e funciona offline. Não tem sincronização nem criptografia: antes
  da coleta real, é preciso um backend com sincronização protegida (LGPD).
- **Local:** commit inicial; `src/store.tsx`.

## ADR-004: fontes empacotadas via @expo-google-fonts

- **Contexto:** a especificação pede Atkinson Hyperlegible e Nunito dentro do app, sem servidor
  externo.
- **Decisão:** `@expo-google-fonts/atkinson-hyperlegible` (400, 700) e `@expo-google-fonts/nunito`
  (600), carregadas com `useFonts` no layout raiz. Os arquivos `.ttf` entram no bundle.
- **Consequências:** funciona offline. O app só renderiza depois de carregar as fontes, então
  não há troca de fonte durante o carregamento.
- **Local:** commit inicial; `src/app/_layout.tsx`, `src/theme.ts`.

## ADR-005: tokens de design em TypeScript, sem variáveis CSS

- **Contexto:** a especificação descreve os tokens como CSS custom properties, mas React Native
  não usa CSS.
- **Decisão:** `palettes.light` e `palettes.dark` em `src/theme.ts`, com os mesmos valores da
  especificação, e `getColors(theme, reduceColor)` para derivar o modo "reduzir cor". O tema
  fica no store e acompanha o sistema por padrão.
- **Consequências:** os tokens são tipados (`Colors`), e erro de digitação vira erro de
  compilação. Se a paleta mudar, é preciso atualizar a especificação e o `theme.ts` juntos.
- **Local:** commit inicial; `src/theme.ts`.

## ADR-006: regras de envio de perguntas como funções puras testadas

- **Contexto:** as regras de segurança do Cap. 7 (pausa, silêncio, intervalo mínimo, limite
  diário, nada expira) são o núcleo ético do instrumento.
- **Decisão:** `canAsk`, `isQuiet` e `delayMinutes` ficam em `src/logic.ts`, sem dependência de
  React, testadas com `bun test`. O teto do limite diário (8) e o piso do intervalo (30 min) são
  provisórios e ficam em `src/app/setup.tsx` até o survey definir os valores.
- **Local:** commit inicial; `src/logic.ts`, `src/logic.test.ts`.

## ADR-007: paletas prontas com contraste testado, em vez de cor livre

- **Data:** 2026-12-03
- **Contexto:** a pessoa pediu mais personalização de cor. A especificação exige contraste de
  4,5:1 para texto e 3:1 para componentes, e a cor livre permitiria quebrar isso sem aviso.
- **Decisão:** 5 paletas (sálvia, azul acinzentado, lavanda, argila, grafite), cada uma com
  versão clara e escura, que mudam fundo, cartões, texto, cor principal e anéis do Halo. Alertas
  e âmbar ficam iguais em todas, para o nível ter o mesmo significado em qualquer paleta. A
  paleta é independente do tema (claro, escuro, sistema) e do modo "reduzir cor".
- **Consequências:** `src/theme.test.ts` calcula o contraste WCAG de cada paleta e tema e falha se
  algum par ficar abaixo da meta. Paleta nova só entra se passar. Os tons continuam sem validação
  com adultos autistas (Estudo 4).
- **Local:** `src/theme.ts`, `src/theme.test.ts`, `src/components/PresetPicker.tsx`.

## ADR-008: nome opcional e botão "Ajustes" fixo no cabeçalho

- **Contexto:** a pessoa pediu proximidade (nome) e acesso permanente para editar o que respondeu
  na configuração inicial.
- **Decisão:** campo "Como você quer ser chamada(o)?" no início da configuração (opcional, só no
  aparelho), usado na saudação do Início. O botão "Ajustes" fica em `headerRight` de todas as
  telas (mesmo lugar sempre, com texto e alvo de 44 px) e abre a mesma tela da configuração
  inicial, já preenchida. Aparência muda na hora; o resto vale ao salvar.
- **Local:** `src/components/SettingsButton.tsx`, `src/app/_layout.tsx`, `src/app/setup.tsx`.

## ADR-009: interruptores que condicionam horário e som

- **Data:** 2026-12-03
- **Contexto:** pedir horário de diário e escolha de som para quem não vai usar é carga sem
  motivo, contra o princípio de baixa carga do projeto.
- **Decisão:** `Toggle` (role `switch`, estado dito em texto e mostrado pela posição do botão)
  para diário da manhã, diário da noite, som, vibração e reduzir cor. O horário de cada diário só é
  pedido e validado se o diário estiver ligado; o Início esconde o diário desligado. Com som
  ligado, a pessoa escolhe entre 4 sons (`SOUNDS`). Interruptores de avisos e diários ficam no
  formulário e só valem ao salvar; aparência continua mudando na hora.
- **Consequências:** o protótipo guarda `soundName`, mas não toca som (sem arquivos de áudio ainda).
  Quando houver notificação real, mapear cada nome para um arquivo de áudio.
- **Local:** `src/components/ui.tsx` (Toggle), `src/app/setup.tsx`, `src/store.tsx`, `src/app/index.tsx`.

## ADR-010: consentimento, controles do apoiador e pedidos como dados do próprio app

- **Data:** 2026-12-04
- **Contexto:** o Cap. 7 pede consentimento eletrônico, controle de quem vê os dados, revogação do
  apoiador, pedido de saída e exclusão, revisão periódica e pergunta de carga percebida no fim.
- **Decisão:** um objeto `meta` no estado (`consent`, `exitRequestedAt`, `deletionRequestedAt`,
  `supporterTermAt`, `lastReviewAt`, `endOfStudy`). Telas `consent` (aceite obrigatório antes da
  configuração; texto provisório e versionado) e `privacy` (quem vê, apoiador, termo, revogação,
  pedidos). Pedido de saída ou exclusão só registra data; não apaga sozinho. O log de pausas
  (`pauses`) e o log de configuração com valores antes e depois (`diffConfig`) viraram dados do
  estudo. A revisão periódica (14 dias) pede conferência dos ajustes.
- **Consequências:** o texto de consentimento precisa ser trocado pelo TCLE aprovado pelo CEP. Sem
  servidor, "pedir exclusão" não tem quem execute; o pedido vai na exportação JSON. Trocar o nome
  do apoiador não reinicia o termo (pendência).
- **Local:** `src/store.tsx`, `src/logic.ts` (`diffConfig`, `logPause`, `reviewDue`),
  `src/app/consent.tsx`, `src/app/privacy.tsx`, `src/app/history.tsx`, commit e828f69.

## ADR-011: perguntas planejadas no app, avisos do sistema por notificação local

- **Data:** 2026-12-04
- **Contexto:** os gatilhos temporal e aleatório precisam chegar com o app fechado, mas não há
  servidor. Notificações remotas não existem no Expo Go no Android desde o SDK 53; locais sim.
- **Decisão:** `planDays` (puro, com semente) planeja 3 dias de perguntas fixas e sorteadas,
  respeitando silêncio, janela do sorteio, intervalo mínimo e máximo por dia. O plano fica no
  estado (`plan`, com `key` das regras). `useScheduler` converte o que venceu em `prompts` (o atraso
  conta desde a hora planejada), replaneja quando a chave muda e agenda notificações locais com
  `expo-notifications` (só no celular; na web as perguntas aparecem com o app aberto). Canal Android
  com id que carrega som e vibração, pois canal não muda depois de criado.
- **Consequências:** o app precisa ser aberto ao menos a cada 3 dias para o plano continuar. O
  Android usa só o som padrão: `soundName` não troca o som real. Sem teste em aparelho nesta etapa
  (só web e testes unitários).
- **Local:** `src/logic.ts`, `src/scheduler.ts`, `src/notifications.ts`, `app.json`, commit 29db170.

## ADR-012: regra de crise por intensidade 3

- **Data:** 2026-12-04
- **Contexto:** o Quadro de regras pede não perguntar durante a crise e oferecer só um registro
  simples.
- **Decisão:** episódio com intensidade 3 inicia uma janela de 2 horas (`CRISIS_HOURS`) sem
  perguntas. O planejador não gera perguntas nesse intervalo (elas são descartadas, não
  acumuladas), as pendentes somem do Início e o Início mostra um cartão com um botão "Preciso de
  pausa" de um toque.
- **Consequências:** a janela de 2 horas é provisória (survey). Notificações já agendadas são
  canceladas e reagendadas na mudança de plano.
- **Local:** `crisisUntil` em `src/logic.ts`, `src/app/index.tsx`, commit 29db170.

## ADR-013: exportação sem identificadores e sem backend

- **Data:** 2026-12-04
- **Contexto:** a sincronização segura (item 9 da análise) exigiria servidor e política de
  segurança; o protótipo não coleta dados de participantes.
- **Decisão:** sem backend. "Exportar meus dados (JSON)" gera arquivo com pseudônimo, ajustes,
  logs, perguntas e registros, sem nome nem contatos (`buildExport`). Web baixa arquivo; celular
  abre o compartilhamento do sistema.
- **Consequências:** sincronização, controle de acesso do apoiador e exclusão remota ficam para a
  etapa de desenvolvimento do produto.
- **Local:** `src/exportData.ts`, `src/shareExport.ts`, commit e828f69.

## ADR-014: ícones de estado, contexto estruturado e estado atual sempre visível

- **Data:** 2026-12-04
- **Decisão:** ícone opcional por estado, escolhido entre formas diferentes de ● ▲ ■ (reservadas aos
  níveis de alerta); o texto do estado nunca some (`withIcon`). O check-in detalhado tem estados-base
  (sono, humor, cansaço, fome) e contexto em escolhas de um toque. `StateChip` mostra o último
  estado abaixo do cabeçalho em todas as telas. Botão "Episódio" fixo no cabeçalho ao lado de
  "Ajustes", com nome acessível "Registrar episódio".
- **Local:** `src/components/StateChip.tsx`, `IconPicker.tsx`, `SettingsButton.tsx`
  (`HeaderActions`), commits 2b2bdba e e5642da.

## ADR-015: publicação web por exportação estática

- **Data:** 2026-12-04
- **Contexto:** o link do protótipo vai para o capítulo; o repositório de destino é da USP e ainda
  não foi informado.
- **Decisão:** `bun run build:web` gera `dist/` (SPA). Instruções para GitLab ou GitHub Pages em
  `docs/publicacao.md`, sem arquivo de CI no repositório até saber o servidor.
- **Local:** `package.json`, `docs/publicacao.md`.

## ADR-016: Início em blocos quadrados com ícone e nome

- **Data:** 2026-12-04
- **Contexto:** o Início tinha 10 botões e dois cartões empilhados em largura total, todos parecidos;
  a pessoa que testou achou o visual confuso e pediu navegação mais bonita e intuitiva, com ícones
  em botões quadrados.
- **Decisão:** componente `Tile` (ícone do Ionicons em caixa arredondada, nome sempre escrito e nota
  opcional). Uma ação principal em destaque ("Como estou agora") e, se houver, a pergunta pendente,
  ambas em bloco largo. O resto em grade de 2 colunas (3 quando há largura), agrupado por assunto
  ("Registrar" e "Meu espaço"). O cartão de pausa virou bloco; o cartão só aparece quando as
  perguntas estão em pausa. A demonstração saiu do Início para a rota `demo`.
- **Consequências:** o ícone nunca substitui o texto (a11y: nome acessível igual ao texto
  visível, alvo muito maior que 44 px). Os glifos de texto dos estados e dos alertas (◆ ★ ● ▲ ■)
  não foram trocados; se algum aparelho mostrar quadrados vazios no lugar deles, trocar por
  ícones vetoriais. Ícones sem validação com adultos autistas (Estudo 4).
- **Extensão (mesmo dia):** a tela "Como você está agora?" usa os mesmos blocos para os estados e
  para "Agora não". O ícone escolhido pela pessoa (`stateIcons`) vale no lugar do padrão (`glyph`).
  Os detalhes opcionais continuam acima dos estados, porque tocar num estado já registra.
- **Local:** `src/components/Tile.tsx`, `src/app/index.tsx`, `src/app/demo.tsx`, `src/app/checkin.tsx`.

## ADR-017: conferência do Cap. 7 e correções de privacidade e de regras

- **Data:** 2026-12-06
- **Contexto:** a análise do PDF do Cap. 7 (págs. 97 a 107) contra o código mostrou divergências.
- **Decisão:**
  - A exportação deixa de incluir o nome do apoiador (`config.supporter`), que é dado de terceiro.
  - O apoiador só registra episódio ou resposta em nome da pessoa com o termo aceito
    (`meta.supporterTermAt`). Sem o termo, a opção não aparece e um aviso explica o motivo.
  - Pedido de saída é definitivo: `setPaused` não aceita retomar depois de `exitRequestedAt`
    (regra pura em `canResume`, testada). Ao pedir saída, o app pausa e o Início mostra um cartão.
  - O relógio lista todos os estados (rolagem dentro do mostrador) e, ao tocar em "Preciso de
    pausa", mostra as estratégias cadastradas (Quadro 13, regra de sofrimento intenso).
  - Botão "Estado" fixo no cabeçalho, ao lado de "Episódio" e "Ajustes" (7.4.1: o botão iniciado
    pela pessoa fica sempre disponível).
  - Os Ajustes perguntam "O apoiador pode ver meus registros" logo abaixo do campo do apoiador
    (7.5.1: quem pode ver os dados faz parte da configuração inicial).
- **Consequências:** `supporterCanSee` continua sem efeito prático, porque o protótipo roda num
  aparelho só e não há visão do apoiador. Fica como limitação até existir sincronização.
  "Adiar" na crise (Quadro 13) ainda descarta as perguntas planejadas na janela de 2 horas, em vez
  de adiá-las; a decisão sobre isso ainda é da autora.
- **Local:** `src/exportData.ts`, `src/app/episode.tsx`, `src/app/checkin.tsx`, `src/app/privacy.tsx`,
  `src/app/index.tsx`, `src/app/watch.tsx`, `src/app/setup.tsx`, `src/components/SettingsButton.tsx`,
  `src/store.tsx`, `src/logic.ts`.

## ADR-018: pergunta de contexto ("algo inesperado") em três lugares, com o momento desligado por padrão

- **Data:** 2026-12-04
- **Contexto:** o Cap. 7 (7.3.2, Quadro 12) lista imprevisto e mudança de rotina entre os contextos
  da camada momentânea, e o mapeamento (Tabela 6) aponta rotina e imprevistos como o estressor mais
  citado por adultos. No protótipo, "Imprevisto" só aparecia nos detalhes opcionais do check-in, e
  o diário da noite e a retrospectiva não perguntavam nada disso. A survey também pergunta se a
  crise veio de um gatilho único ou de acúmulo (Q16), e o app não capturava isso.
- **Decisão:**
  - Diário da noite: "Algo inesperado aconteceu hoje?" (Sim, Não, Não sei, Prefiro não responder).
    O diário da manhã continua com "mudanças previstas", para separar previsto de imprevisto.
  - Retrospectiva: "Antes disso, algo inesperado aconteceu?" e "Foi uma coisa só ou várias se
    juntando?". Fica sempre visível e não aumenta a carga durante a crise.
  - Check-in: "Algo inesperado aconteceu agora?" aparece acima dos estados só quando o Ajuste
    `contextoMomento` está ligado (desligado por padrão). Sai dos detalhes, para não ser uma
    pergunta escondida que ninguém responde.
  - Nada disso vira gatilho. O capítulo deixa gatilhos contextuais para o CEP B; aqui é só autorrelato.
- **Consequências:** o instrumento ganha itens que precisam constar no Quadro 10 e no protocolo do
  CEP A antes da coleta. A pergunta momentânea fica como opção, porque cada toque extra soma carga.
  Os valores são categóricos e não há teste automatizado da tela (só typecheck, lint e navegador).
- **Local:** `src/store.tsx` (`contextoMomento`), `src/app/setup.tsx`, `src/app/checkin.tsx`,
  `src/app/diary.tsx`, `src/app/retro.tsx`.

## ADR-019: publicação no GitHub Pages com exportação estática

- **Data:** 2026-12-07
- **Contexto:** o repositório de destino é `bealomes/coleta-dados-autorrelato` no GitHub (a USP não foi informada). O site fica em `https://bealomes.github.io/coleta-dados-autorrelato/`, ou seja, em subcaminho. Com `web.output` no padrão `single`, `/setup` e `/watch` dão 404 ao abrir direto, porque o Pages não faz fallback para `index.html`. O modelo do `docs/publicacao.md` usava a branch `main`, mas o repositório usa `master`.
- **Decisão:**
  - `app.json`: `web.output = "static"` (um HTML por rota, que o Expo Router suporta) e `experiments.baseUrl = "/coleta-dados-autorrelato"`.
  - `.github/workflows/pages.yml`: build com `bun run build:web` e deploy a cada push em `master`, com `workflow_dispatch` para rodar à mão.
  - Não se usa a cópia de `index.html` como `404.html`. Isso só seria necessário no modo `single`.
- **Consequências:** o Pages precisa estar com Source = GitHub Actions (ajuste manual, uma vez). O link é a nota de rodapé da Seção 7.7.3. Não testado no Pages real ainda: a verificação foi o export e um servidor local com o subcaminho.
- **Local:** `app.json`, `.github/workflows/pages.yml`, `docs/publicacao.md`, `docs/capitulo-7-atualizacoes.md`.
