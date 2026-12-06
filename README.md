# Halo (nome provisório): protótipo de autorrelato

Protótipo visual do aplicativo de autorrelato descrito no Capítulo 7 da qualificação
([`docs/`](docs/)), para apoiar adultos autistas no registro de estados, contexto e episódios
de meltdown e shutdown. Feito em Expo (React Native + TypeScript) e roda em Android, iPhone e
navegador.

O protótipo **não coleta dados de participantes**: tudo fica salvo só no aparelho
(AsyncStorage), sem servidor; a pessoa pode exportar os próprios dados em JSON. Os gatilhos
fisiológicos e de contexto (CEP B) não existem no código.

## Como rodar

Requisitos: [bun](https://bun.sh) (`~/.bun/bin/bun`) e, para o celular, o app **Expo Go**.

```bash
bun install
bun run web        # abre no navegador (http://localhost:8081)
bun run start      # mostra o QR code para abrir no Expo Go (Android ou iPhone)
bun run typecheck  # tsc --noEmit (strict)
bun run test       # bun test src
bun run lint       # expo lint (eslint-config-expo)
bun run build:web  # exporta o site estático em dist/ (ver docs/publicacao.md)
bun run figuras    # gera docs/figuras/ (paletas e símbolo) para o capítulo
```

Para mudar uma dependência nativa, use `bun expo install <pacote>`, que escolhe a versão
compatível com o SDK.

## Telas (os 7 fluxos do Cap. 7)

| Fluxo | Arquivo |
|---|---|
| 1. Configuração inicial e ajustes | [`src/app/setup.tsx`](src/app/setup.tsx) |
| 2. Pergunta momentânea de um toque, com "agora não" | [`src/app/checkin.tsx`](src/app/checkin.tsx) |
| 3. Diário da manhã e da noite | [`src/app/diary.tsx`](src/app/diary.tsx) |
| 4. Registro de episódio (também pelo apoiador) | [`src/app/episode.tsx`](src/app/episode.tsx) |
| 5. Retrospectiva | [`src/app/retro.tsx`](src/app/retro.tsx) |
| 6. Histórico pessoal e ajustes | [`src/app/history.tsx`](src/app/history.tsx) |
| 7. Pausa (bloco no Início) | [`src/app/index.tsx`](src/app/index.tsx) |
| Consentimento (antes da configuração) | [`src/app/consent.tsx`](src/app/consent.tsx) |
| Privacidade, apoiador, pedidos de saída e exclusão | [`src/app/privacy.tsx`](src/app/privacy.tsx) |
| Relógio simulado (pergunta, episódio, pausa) | [`src/app/watch.tsx`](src/app/watch.tsx) |
| Demonstração (simular pergunta, ver os 3 alertas) | [`src/app/demo.tsx`](src/app/demo.tsx) |

## Estrutura

```
src/app/          telas (expo-router; cada arquivo é uma rota)
src/components/   Tile (bloco com ícone), Halo (símbolo), AlertBanner (3 níveis), SupportCard, StateChip, IconPicker, ReviewCard, ui (T, Button, Toggle, ChoiceList, Scale, Field, Card, Screen)
src/theme.ts      paletas (claro, escuro, reduzir cor) e escala tipográfica
src/store.tsx     estado do app + AsyncStorage
src/logic.ts      regras puras: silêncio, atraso, limites, planejador de perguntas, crise, logs (testadas em logic.test.ts)
src/scheduler.ts  mantém o plano de perguntas e agenda os avisos; src/notifications.ts usa expo-notifications
src/exportData.ts exportação JSON sem nome nem contatos (shareExport.ts faz o download ou compartilhamento)
scripts/          figuras.ts gera docs/figuras/paletas.svg a partir de src/theme.ts
assets/brand/     SVGs quadrados de origem dos ícones das lojas
docs/             qualificação (PDF), especificação de design, documentação do app (documentacao-app.md) e prints/
logo/             símbolo Halo original
```

## Regras de design aplicadas

Resumo de [`docs/design-spec.md`](docs/design-spec.md) e do Quadro de regras de segurança do
Cap. 7:

- Tema claro, escuro ou do sistema, mais "reduzir cor" e 5 paletas de cores prontas (com contraste
  testado em `src/theme.test.ts`), trocáveis a qualquer momento.
- Diário da manhã, diário da noite, som e vibração são interruptores: horário e escolha do som só
  são pedidos se estiverem ligados.
- Nome opcional na configuração, usado na saudação. O botão "Ajustes" fica no cabeçalho de todas
  as telas e reabre a configuração para editar o que foi respondido.
- Nenhuma animação de navegação; o símbolo é estático. Som e vibração só valem para os avisos do sistema e ficam desligados por padrão.
- Início com a ação principal em destaque e blocos quadrados com ícone e nome (`Tile`), agrupados em "Registrar" e "Meu espaço"; ícones do Ionicons (`@expo/vector-icons`). Na tela "Como você está agora?", os estados mostram só o nome, a menos que a pessoa escolha um símbolo nos Ajustes.
- Botões "Episódio" e "Ajustes" fixos no cabeçalho; o último estado registrado aparece em todas as telas.
- Perguntas fixas e sorteadas, planejadas dentro das janelas permitidas; depois de um episódio de intensidade "Muito", 2 horas sem perguntas e só um registro de um toque.
- Consentimento antes da configuração, log de mudanças com valores, revisão a cada 14 dias, log de pausas, controle do apoiador.
- Alertas numa área fixa no topo, sempre com borda, ícone de forma diferente (círculo,
  triângulo, quadrado) e rótulo editável. Erros de formulário usam o estilo do Nível 3.
- Alvos de toque de 44 px ou mais e contorno de foco de 2 px.
- Nada expira: pergunta não respondida fica pendente e mostra o atraso.
- Horário de silêncio, intervalo mínimo e limite diário (com teto de 8) bloqueiam novas perguntas.
- "Preciso de pausa" ou episódio de intensidade "Muito" mostram só as estratégias e os
  contatos que a pessoa cadastrou. Nenhum aviso vai para terceiros.

## Regerar ícones

```bash
for f in android-icon-background android-icon-foreground android-icon-monochrome splash-icon favicon; do
  bun x sharp-cli -i assets/brand/$f.svg -o assets/$f.png
done
bun x sharp-cli -i assets/brand/icon.svg -o assets/icon.png removeAlpha
```

## Limites conhecidos

- O relógio é só uma simulação dentro do app do celular. O app real de relógio (Wear OS, com o
  Samsung Health Sensor SDK) fica para a próxima etapa; ver [ADR.md](ADR.md).
- Listas (estados, estratégias, contatos) são editadas como texto separado por vírgula.
- Notificações locais (`expo-notifications`) só no celular e não testadas em aparelho nesta etapa; na web as perguntas aparecem com o app aberto. O app precisa ser aberto ao menos a cada 3 dias para o plano continuar. O Android usa o som padrão: o nome do som escolhido não troca o som real.
- Os horários dos diários ainda não geram notificação (só as perguntas momentâneas).
- Acessibilidade: o axe-core, no build web, não aponta mais erro grave nem sério, nem no modo leitura. Sobra um alerta moderado: o título do cabeçalho do Expo Router fica fora de `<main>`. Nada foi testado com VoiceOver ou TalkBack. Ver `docs/design-spec.md`, seção 7.
- Aparência: nos Ajustes há fonte (Atkinson ou do sistema), tamanho do texto (normal, grande, muito grande) e modo leitura (só texto), além de "Início simples" (só o essencial, com "Mostrar tudo") e volume do som de confirmação. As telas internas têm os botões "Início" e "Ajuda" no fim, e o toque num bloco ou botão engrossa o contorno enquanto pressionado. "Ouvir esta tela" lê a ajuda e o consentimento em voz alta. O som de confirmação e a leitura em voz alta só foram checados para não gerar erro; não foram ouvidos nem testados em aparelho.
- A tela do relógio simulado não muda de fonte nem de tamanho, porque o mostrador tem tamanho fixo.
- Contexto: "algo inesperado aconteceu?" aparece no diário da noite e na retrospectiva. Na pergunta momentânea é um toque a mais, desligado por padrão (Ajustes). A categoria de "mudança de rotina" continua nos detalhes do check-in.
- Sem servidor: sem sincronização segura; pedidos de saída e exclusão só ficam registrados (o de saída já para as perguntas). A opção "o apoiador pode ver meus registros" ainda não muda nenhuma tela, porque o protótipo roda num aparelho só.
- O botão "Estado" está no cabeçalho ao lado de "Episódio" e "Ajustes"; em telas estreitas os três podem ficar apertados (não testado em aparelho).
- Texto do consentimento, janela de crise (2 h) e revisão (14 dias) são provisórios.

Documentação do app para o artigo, com prints, estratégias e conferência com o GAIA: [docs/documentacao-app.md](docs/documentacao-app.md).

Decisões: [ADR.md](ADR.md). Lições aprendidas: [LESSONS.md](LESSONS.md).
