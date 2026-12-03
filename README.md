# Halo (nome provisório): protótipo de autorrelato

Protótipo visual do aplicativo de autorrelato descrito no Capítulo 7 da qualificação
([`docs/`](docs/)), para apoiar adultos autistas no registro de estados, contexto e episódios
de meltdown e shutdown. Feito em Expo (React Native + TypeScript) e roda em Android, iPhone e
navegador.

O protótipo **não coleta dados de participantes**: tudo fica salvo só no aparelho
(AsyncStorage), sem servidor. Os gatilhos fisiológicos e de contexto (CEP B) não existem no
código; há apenas um botão "Simular pergunta" para demonstração.

## Como rodar

Requisitos: [bun](https://bun.sh) (`~/.bun/bin/bun`) e, para o celular, o app **Expo Go**.

```bash
bun install
bun run web        # abre no navegador (http://localhost:8081)
bun run start      # mostra o QR code para abrir no Expo Go (Android ou iPhone)
bun run typecheck  # tsc --noEmit (strict)
bun run test       # bun test src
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
| 7. Pausa (botão fixo no Início) | [`src/app/index.tsx`](src/app/index.tsx) |
| Relógio simulado | [`src/app/watch.tsx`](src/app/watch.tsx) |

## Estrutura

```
src/app/          telas (expo-router; cada arquivo é uma rota)
src/components/   Halo (símbolo), AlertBanner (3 níveis), SupportCard, ui (T, Button, ChoiceList, Scale, Field, Card, Screen)
src/theme.ts      paletas (claro, escuro, reduzir cor) e escala tipográfica
src/store.tsx     estado do app + AsyncStorage
src/logic.ts      regras puras: silêncio, atraso, limite e intervalo de perguntas (testadas em logic.test.ts)
assets/brand/     SVGs quadrados de origem dos ícones das lojas
docs/             qualificação (PDF) e especificação de design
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
- Nenhuma animação de navegação, som ou vibração; o símbolo é estático.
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
- Sem notificações reais: os horários dos diários, as janelas e o som escolhido ficam só salvos, e nenhum som toca.

Decisões: [ADR.md](ADR.md). Lições aprendidas: [LESSONS.md](LESSONS.md).
