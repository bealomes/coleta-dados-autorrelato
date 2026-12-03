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
