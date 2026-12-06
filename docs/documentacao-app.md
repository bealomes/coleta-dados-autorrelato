# Halo: documentação do protótipo para o artigo

Documento para servir de base à seção do artigo que descreve o aplicativo. Cada tela tem um print e um texto que diz o que ela faz e **qual estratégia está por trás**. No fim há a tabela de conferência com o GAIA e a lista do que ainda não foi verificado.

- **Versão do código:** commit `47ddeaf` (5 de dezembro de 2026).
- **Prints:** gerados do build web (`bun run build:web`) com Chromium headless, tela de celular de 390 px, escala 2x, em [`docs/prints/`](prints/). Os dados nos prints são fictícios (participante `P-EXEMPLO`, nome "Ana"). Os prints são do navegador, não de um aparelho.
- **Nome:** "Halo" é provisório. O nome definitivo ainda não foi definido.

## 1. O que é o protótipo

Aplicativo de autorrelato para adultos autistas registrarem **como estão agora**, **o contexto** e **episódios de meltdown e shutdown**, descrito no Capítulo 7 da qualificação. Foi feito em Expo (React Native e TypeScript) e roda em Android, iPhone e navegador.

O que ele **é**: uma demonstração dos fluxos do instrumento, para apresentar o desenho e discuti-lo.

O que ele **não é**:

- Não coleta dados de participantes. Tudo fica no aparelho (AsyncStorage), sem servidor. A coleta só começa depois da aprovação do CEP A.
- Não tem os gatilhos fisiológicos nem os de contexto do CEP B. Esses não existem no código.
- O relógio é uma **simulação** dentro do celular. O app de relógio de verdade (Wear OS) fica para a próxima etapa.
- Não foi testado com adultos autistas, nem em aparelho real, nem com leitor de tela real (VoiceOver, TalkBack).

## 2. Estratégias que atravessam o app

| # | Estratégia | Como aparece no app | Por quê |
|---|---|---|---|
| E1 | **Baixa carga sensorial** | Cores dessaturadas; sem animação de navegação; símbolo estático; som e vibração desligados por padrão; alerta visual em área fixa | O público costuma ser sensível a estímulo visual, sonoro e tátil (`design-spec.md`, seção 2) |
| E2 | **Previsibilidade** | Mesmo cabeçalho em todas as telas; mesmos nomes e posições; botões "Início" e "Ajuda" no fim das telas internas | Reduz a carga de aprender cada tela (GAIA G22 e G25) |
| E3 | **Controle da pessoa** | 5 paletas, tema, reduzir cor, fonte, tamanho, modo leitura, início simples, vocabulário próprio | O mapeamento sistemático concluiu que o perfil individual pesa mais do que qualquer parâmetro universal |
| E4 | **Um toque registra** | A pergunta momentânea grava a resposta ao tocar no estado; detalhes são opcionais | Em um momento difícil, cada passo a mais é carga |
| E5 | **Nada expira, nada pune** | Pergunta sem resposta fica pendente e só mostra o atraso ("Sem pressa"); "Agora não" mantém a pergunta pendente | A pessoa não deve se sentir cobrada |
| E6 | **Nada depende só da cor** | Alertas com ícone de forma diferente (círculo, triângulo, quadrado), rótulo e borda; todo bloco tem nome escrito | Acessibilidade e GAIA G01, G13 e G14 |
| E7 | **Segurança antes da coleta** | Silêncio, intervalo mínimo, limite diário, 2 h sem perguntas depois de episódio intenso, pausa sem explicar | Quadro de regras de segurança do Cap. 7; ver seção 6 |
| E8 | **Ética e privacidade como funções do app** | Consentimento antes de tudo; pedido de saída e de exclusão; apoiador só com termo aceito; exportação sem nome nem contatos | A pessoa vê e controla o que acontece com seus dados |
| E9 | **Linguagem literal** | Frases curtas e diretas, sem metáfora; a pessoa renomeia estados, episódios e níveis | `design-spec.md`, princípio 6. A revisão com adultos autistas está pendente |
| E10 | **Reversibilidade** | "Desfazer este registro" logo após responder | GAIA G20 |

## 3. Os fluxos, tela por tela

### 3.1 Consentimento

![Consentimento](prints/01-consentimento.png)

*Figura 1. Consentimento eletrônico, primeira tela do app.*

O app não deixa configurar nada antes do aceite. O texto é **provisório** e pode ser lido em voz alta com "Ouvir esta tela". Para continuar, a pessoa marca "Li e aceito participar" e toca em "Continuar". Não há botão de recusa: quem não aceita simplesmente não segue, e o app não registra nada antes do aceite. O aceite fica registrado com data e versão do texto (`rascunho-2026-12`).

**Estratégias:** E8 (ética como função do app), E9 (texto simples), GAIA G15 e G16 (texto também em áudio).

### 3.2 Configuração inicial e Ajustes

<p>
<img src="prints/02-configuracao-inicial-parte1.png" width="190">
<img src="prints/02-configuracao-inicial-parte2.png" width="190">
<img src="prints/02-configuracao-inicial-parte3.png" width="190">
<img src="prints/02-configuracao-inicial-parte4.png" width="190">
</p>

*Figura 2. Configuração inicial, em quatro partes (a mesma tela serve de "Ajustes" depois).*

A tela é dividida em cartões: **Seu nome**, **Aparência**, **Palavras**, **Horários**, **Avisos** e **Para momentos difíceis**. A pessoa configura o app do seu jeito antes de começar e pode reabrir tudo pelo botão "Ajustes", que fica no cabeçalho de todas as telas.

Pontos de projeto:

- **A aparência muda na hora.** Paleta, tema, reduzir cor, fonte, tamanho e modo leitura se aplicam enquanto a pessoa escolhe, para ela ver o resultado. O resto só vale ao salvar.
- **Interruptores condicionam campos.** O horário do diário só é pedido se o diário estiver ligado; o volume só aparece se o som estiver ligado. Menos campos na tela.
- **Cada mudança fica registrada** com valor anterior e novo, e cada resposta guarda a versão da configuração vigente (rastreabilidade para a análise).
- **Revisão a cada 14 dias.** Se passaram 14 dias sem mudança ou conferência, o app pergunta se a pessoa quer rever os ajustes. O prazo é provisório.

A lista completa do que é personalizável está na seção 4.

**Estratégias:** E3 (controle), E1 (padrões calmos), E9 (vocabulário próprio).

### 3.3 Início

<p>
<img src="prints/03-inicio-padrao.png" width="260">
<img src="prints/05-inicio-escuro.png" width="260">
</p>

*Figura 3. Início no tema claro (esquerda) e no tema escuro (direita), com uma pergunta pendente.*

O Início tem uma **ação principal em destaque** ("Como estou agora", um toque registra) e blocos quadrados com **ícone e nome escritos**, agrupados em **Registrar** (Episódio, Diário da manhã, Diário da noite, Retrospectiva) e **Meu espaço** (Ajuda, Histórico, Privacidade, Pausar perguntas, Relógio, Demonstração).

Em toda tela:

- o botão **Estado** (vai ao "Como você está agora?"), o botão **Episódio** e o botão **Ajustes** ficam no cabeçalho, para que registrar um episódio nunca fique escondido;
- o **último estado registrado** aparece numa etiqueta ("Último estado: Sobrecarga (20:36)"), para a pessoa ver o que registrou sem abrir o histórico;
- o aviso de **pergunta pendente** aparece numa faixa fixa no topo, no estilo do Nível 1, com a frase "Responda quando quiser". Sem som.

**Estratégias:** E2 (layout previsível), E4 (ação principal de um toque), E5 (pendente, sem pressa), E6 (ícone e texto), E1.

Escolhas de ícone: os ícones do Início são concretos e ligados à ação (lápis para registrar, prancheta para episódio, cadeado para privacidade). **Não há rosto nem ícone de emoção.** Os estados do check-in aparecem só com o nome, a menos que a pessoa escolha um símbolo nos Ajustes.

#### 3.3.1 Variações do Início

<p>
<img src="prints/04-inicio-simples.png" width="200">
<img src="prints/06-inicio-reduzir-cor.png" width="200">
<img src="prints/07-inicio-paleta-lavanda.png" width="200">
<img src="prints/08-inicio-modo-leitura.png" width="200">
</p>

*Figura 4. Início simples; reduzir cor; paleta lavanda; modo leitura.*

- **Início simples:** só o registro de estado, a pergunta pendente, Episódio, Ajuda, Privacidade e Pausar. Diários, Retrospectiva, Histórico, Relógio e Demonstração ficam atrás de "Mostrar tudo". **Pausar e Privacidade nunca saem do Início**, porque são o caminho para pausar e sair do estudo. O padrão é o Início completo; o simples é uma opção.
- **Reduzir cor:** tira o âmbar e os tons dos alertas e usa só tons da mesma família. O nível do alerta passa a ser distinguido por ícone, rótulo e espessura da borda. Funciona em qualquer tema.
- **Paleta:** cinco opções (sálvia, azul acinzentado, lavanda, argila, grafite), cada uma clara e escura. O contraste de todas as combinações é conferido por teste automático.
- **Modo leitura:** só texto, sem ícones, sem símbolo do Halo e sem a etiqueta de estado.

**Estratégias:** E3, E1, GAIA G05, G07, G08 e G10.

<p>
<img src="prints/09-inicio-texto-muito-grande.png" width="240">
</p>

*Figura 5. Texto "muito grande" com a fonte do sistema.*

O tamanho do texto (normal, grande, muito grande) e a fonte (Atkinson Hyperlegible ou a do sistema) também são escolhas da pessoa. Com texto grande, o título do cabeçalho some para os três botões caberem inteiros. Efeito colateral: sem o título, a tela não diz o nome da seção por escrito.

#### 3.3.2 Estados especiais do Início

<p>
<img src="prints/25-inicio-pausado.png" width="240">
<img src="prints/26-inicio-apos-episodio-intenso.png" width="240">
</p>

*Figura 6. Perguntas em pausa (esquerda); depois de um episódio de intensidade "Muito" (direita).*

- **Pausa:** "Pausar perguntas" não pede explicação. Enquanto pausado, nenhuma pergunta é enviada. A pessoa retoma quando quiser. Cada pausa fica registrada com início e fim. Se a pessoa pediu para sair do estudo, a pausa não pode mais ser desligada.
- **Depois de um episódio de intensidade "Muito":** o app **não pergunta nada por 2 horas**, avisa até que horas e oferece só um toque: "Preciso de pausa". As 2 horas são um valor provisório.

**Estratégias:** E7 (segurança), E5.

### 3.4 Pergunta momentânea ("Como você está agora?")

<p>
<img src="prints/10-checkin-estados.png" width="240">
<img src="prints/12-checkin-registrado.png" width="240">
</p>

*Figura 7. Os estados como blocos de texto (esquerda); confirmação com "Desfazer" (direita).*

A pergunta tem um bloco por estado. Os três **estados fixos** estão sempre presentes: **Neutro**, **Preciso de pausa** e **Prefiro não responder**. Os outros (padrão: Calma, Cansaço, Sobrecarga) são da pessoa. **Tocar no estado já registra.** Há também "Agora não", que mantém a pergunta pendente, sem pressão.

Depois de responder, a tela "Registrado" diz o que foi gravado e oferece **"Desfazer este registro"** (só logo depois de responder), além de "Voltar ao início". Um som curto de confirmação é opcional, desligado por padrão, e tem volume próprio (baixo, médio, alto).

**Estratégias:** E4, E5, E10, GAIA G20 (desfazer), G27 (confirmação), G06 (som e volume).

<p>
<img src="prints/11-checkin-detalhes-parte1.png" width="240">
<img src="prints/11-checkin-detalhes-parte2.png" width="240">
</p>

*Figura 8. "Adicionar detalhes (opcional)" aberto.*

Os **detalhes são opcionais** e ficam fechados por padrão: incômodo de cada sentido (som, luz, toque, cheiro, movimento ao redor), como está o corpo (sono, humor, cansaço, fome) e o contexto (mudança de rotina, lugar, companhia, demanda social, texto livre). As escalas usam palavras ("Nada, Pouco, Médio, Muito"), não só números.

A pergunta **"Algo inesperado aconteceu agora?"** só aparece se a pessoa ligar essa opção nos Ajustes. Fica desligada por padrão para não aumentar a carga em um momento difícil. Nos diários e na retrospectiva essa pergunta é padrão (ver 3.6 e 3.7).

**Estratégias:** E4 (opcional), E3 (a pessoa decide se quer a pergunta extra).

<p>
<img src="prints/13-checkin-apoio.png" width="240">
</p>

*Figura 9. Resposta "Preciso de pausa".*

Com "Preciso de pausa" (ou episódio de intensidade "Muito"), o app mostra **só o que a própria pessoa cadastrou**: as estratégias e os contatos. E diz: "Nenhum aviso foi enviado a outras pessoas." **Nenhum aviso vai a terceiros.**

**Estratégias:** E7, E8, E3.

### 3.5 Registro de episódio

![Episódio](prints/14-episodio.png)

*Figura 10. Registro de episódio.*

Campos: quem está registrando (a pessoa ou o apoiador autorizado), **o nome que a pessoa dá ao que aconteceu** (padrão: Meltdown, Shutdown, Meltdown interno, Outro, Não sei; editável), intensidade (opcional, de "Nada" a "Muito"), quando foi (Agora, Mais cedo hoje, Outro dia) e nota (opcional). Registros do apoiador ficam marcados como "registrado pelo apoiador". O apoiador só registra se tiver aceitado o termo (ver 3.9).

Depois de salvar, o app **oferece** a retrospectiva, sem obrigar.

**Estratégias:** E3 (vocabulário próprio, sem forçar o binário meltdown/shutdown), E4, E8.

### 3.6 Diário da manhã e da noite

<p>
<img src="prints/15-diario-manha.png" width="240">
<img src="prints/16-diario-noite.png" width="240">
</p>

*Figura 11. Diário da manhã (esquerda) e da noite (direita).*

"Todas as perguntas são opcionais." A **manhã** pergunta como dormiu, como acordou e se haverá mudança de rotina (o que é **previsto**). A **noite** pergunta se algo inesperado aconteceu (o que **surgiu sem aviso**), quanto contato com pessoas precisou ter, quanto precisou disfarçar o jeito (camuflagem), cansaço e fome. Cada diário pode ser ligado ou desligado, e o horário é escolhido pela pessoa. As perguntas de escolha têm a opção "Prefiro não responder"; as escalas podem ser deixadas em branco.

Separar o previsto (manhã) do inesperado (noite) permite, na análise, comparar a rotina planejada com o que realmente aconteceu.

**Estratégias:** E4, E5, E3.

### 3.7 Retrospectiva

![Retrospectiva](prints/17-retrospectiva.png)

*Figura 12. Retrospectiva de um episódio.*

"Faça quando quiser." Pergunta sobre qual episódio, se algo inesperado aconteceu antes, **se foi uma coisa só ou várias se juntando** (acúmulo), o que a pessoa fez (as próprias estratégias), se ajudou e como foi a recuperação. É feita depois, fora do momento de crise.

**Estratégias:** E5 (sem pressa), E3.

### 3.8 Histórico

<p>
<img src="prints/18-historico-parte1.png" width="240">
<img src="prints/18-historico-parte2.png" width="240">
</p>

*Figura 13. Histórico pessoal.*

A pessoa vê **tudo o que o app guardou dela**: o código no estudo, quantas perguntas foram enviadas, respondidas, adiadas e pendentes (com atraso médio), as mudanças de configuração, as pausas e todos os seus registros. Daqui também se **exportam os dados em JSON** (sem nome, sem contatos e sem o nome do apoiador) e se responde, no fim do estudo, **"Quanto o estudo pesou na sua rotina?"** (Nada, Pouco, Médio, Muito).

**Estratégias:** E8 (transparência), medida de carga percebida do estudo.

### 3.9 Privacidade

![Privacidade](prints/19-privacidade.png)

*Figura 14. Privacidade, apoiador, saída e exclusão.*

Diz em linguagem simples **quem vê o quê**: a pessoa vê tudo; quem pesquisa vê os registros ligados a um código, sem nome nem contatos; o apoiador vê só o que a pessoa autorizar; ninguém recebe aviso automático. O **apoiador** só pode registrar depois de aceitar um termo, e a pessoa pode **retirar a autorização** a qualquer momento (com confirmação). Também é aqui que se **pede para sair do estudo** ou **pedir a exclusão dos dados**, "a qualquer momento, sem explicar". Neste protótipo os pedidos ficam registrados e vão na exportação; nada é apagado sozinho, porque não há servidor. O pedido de saída já interrompe as perguntas.

**Estratégias:** E8.

### 3.10 Ajuda

![Ajuda](prints/23-ajuda.png)

*Figura 15. Ajuda, com "Ouvir esta tela".*

Explicações curtas, em cartões: o que é o Halo, responder uma pergunta, desfazer um registro, registrar um episódio, pausar, sair do estudo ou apagar dados, sons e vibração. O botão **"Ouvir esta tela"** lê o texto em voz alta (em português do Brasil).

**Estratégias:** GAIA G12, G19, G25 (instrução perto da ação, ajuda sempre à mão), G16 (texto também em áudio).

### 3.11 Relógio (simulado) e demonstração

<p>
<img src="prints/20-relogio-menu.png" width="240">
<img src="prints/21-relogio-pergunta.png" width="240">
<img src="prints/22-demonstracao-alerta.png" width="240">
</p>

*Figura 16. Relógio simulado (menu e pergunta) e demonstração do alerta de Nível 2.*

O relógio simulado tem **sempre fundo escuro**, poucas palavras e texto de 14 ou mais, com o mesmo vocabulário do celular. Oferece três ações: "Como estou", "Episódio" e "Pausar". A tela **não muda de fonte nem de tamanho**, porque o mostrador tem tamanho fixo. A lista de estados rola dentro do mostrador.

A **demonstração** serve só para apresentar o protótipo (nenhum sinal do corpo é coletado): simula uma pergunta e mostra os três **níveis de alerta**. Cada nível tem fundo, **ícone de forma diferente** (círculo, triângulo, quadrado), rótulo editável e espessura de borda própria. O nível nunca é indicado só pela cor. As frases do alerta são validantes, não corretivas ("Talvez seja bom fazer uma pausa. Você decide.").

**Estratégias:** E1, E6, E9, validação em vez de correção.

## 4. Tudo o que a pessoa pode personalizar

| Grupo | O que | Opções | Padrão | Aplica |
|---|---|---|---|---|
| Identidade | Nome | texto opcional | vazio | ao salvar |
| Aparência | Paleta | sálvia, azul acinzentado, lavanda, argila, grafite | sálvia | na hora |
| | Tema | seguir o sistema, claro, escuro | sistema | na hora |
| | Reduzir cor | ligado ou desligado | desligado | na hora |
| | Fonte | Atkinson Hyperlegible ou do sistema | Atkinson | na hora |
| | Tamanho do texto | normal, grande, muito grande | normal | na hora |
| | Modo leitura | só texto, sem ícones | desligado | na hora |
| | Início simples | menos blocos, com "Mostrar tudo" | desligado | na hora |
| Palavras | Estados | lista própria (os 3 fixos sempre aparecem) | Calma, Cansaço, Sobrecarga | ao salvar |
| | Ícone de cada estado | 10 símbolos ou nenhum | nenhum | ao salvar |
| | Nomes de episódios | lista própria | Meltdown, Shutdown, Meltdown interno, Outro, Não sei | ao salvar |
| | Nomes dos 3 níveis de alerta | 3 nomes | Nível 1, 2, 3 | ao salvar |
| Horários | Diário da manhã | liga/desliga e horário | ligado, 08:00 | ao salvar |
| | Diário da noite | liga/desliga e horário | ligado, 21:00 | ao salvar |
| | Silêncio | início e fim | 22:00 a 07:00 | ao salvar |
| | Perguntas em horários fixos | lista de horários | 12:00, 18:00 | ao salvar |
| | Perguntas sorteadas por dia | quantidade e janela | 2, entre 09:00 e 20:00 | ao salvar |
| | Intervalo mínimo entre perguntas | minutos | 90 | ao salvar |
| | Máximo de perguntas por dia | de 0 a 8 | 4 | ao salvar |
| | "Algo inesperado" em cada pergunta | liga/desliga | desligado | ao salvar |
| Avisos | Onde avisar | relógio, celular, os dois | os dois | ao salvar |
| | Som e escolha do som | Sino suave, Gota de água, Toque curto, Tom grave | desligado | ao salvar |
| | Vibração | liga/desliga | desligada | ao salvar |
| | Som curto ao registrar | liga/desliga | desligado | ao salvar |
| | Volume do som curto | baixo, médio, alto | médio | ao salvar |
| Momentos difíceis | Estratégias | lista própria | Fone com cancelamento de ruído, Ir para um lugar quieto | ao salvar |
| | Contatos | lista própria | nenhum | ao salvar |
| | Apoiador autorizado | nome (opcional) | nenhum | ao salvar |

Observação: o aviso visual está sempre ligado. No celular, som e vibração valem para os avisos do sistema; o Android usa o som padrão, então o nome do som ainda não troca o som real.

## 5. Como as perguntas são planejadas

- Há dois tipos de pergunta programada: **horários fixos** e **horários sorteados** dentro de uma janela que a pessoa define. O sorteio usa uma semente, então o mesmo plano sai igual até a configuração mudar.
- O plano cobre alguns dias à frente e é refeito quando a configuração muda. Os avisos são notificações locais do sistema (`expo-notifications`), só no celular. **O app precisa ser aberto pelo menos a cada 3 dias** para o plano continuar. Na web, as perguntas aparecem com o app aberto.
- Os horários dos **diários** ainda não geram notificação; só as perguntas momentâneas geram.
- As notificações **não foram testadas em aparelho** nesta etapa.

## 6. Regras de segurança aplicadas

Resumo do Quadro de regras de segurança do Capítulo 7, como estão no código (funções puras em `src/logic.ts`, com testes):

| Regra | Valor | Onde |
|---|---|---|
| Não perguntar no horário de silêncio | configurável; aceita janela que cruza a meia-noite | `isQuiet`, `canAsk` |
| Intervalo mínimo entre perguntas | configurável | `canAsk` |
| Limite diário de perguntas | configurável, teto de 8 | `canAsk` |
| Nada de pergunta por 2 h depois de episódio de intensidade "Muito" | 2 h (provisório) | `crisisUntil` |
| Pausa sem explicar; cada pausa é registrada | início e fim | `logPause` |
| Depois de pedir para sair, a pausa não pode ser desligada | definitivo | `canResume` |
| Nada expira: a pergunta fica pendente com o atraso à mostra | sem prazo | `delayMinutes` |
| Nenhum aviso automático a terceiros | sempre | todo o app |
| Cada mudança de configuração vira registro | valor antigo e novo | `diffConfig` |
| Revisão dos ajustes | 14 dias (provisório) | `reviewDue` |
| Exportação sem nome, contatos nem apoiador; só o código da pessoa | sempre | `buildExport` |

## 7. Conferência com o GAIA

**Fonte:** GAIA, recomendações de acessibilidade web para pessoas com autismo (Britto e Pizzolato, 2016; [gaia.wiki.br](https://gaia.wiki.br/)), 28 recomendações (G01 a G28).

**Limite importante:** o GAIA foi escrito para **sites voltados a crianças autistas**. O Halo é um app de autorrelato para **adultos**. Por isso usamos o GAIA como lista de verificação de boas práticas, não como norma que o app "cumpre". A avaliação é por leitura do código e da documentação, mais testes automáticos; não houve teste com usuários.

| Item | O que pede | Situação | Como o app responde |
|---|---|---|---|
| G01 Cores | Cor não é o único meio; contraste | Atende | Contraste testado automaticamente; alertas com ícone, rótulo e borda |
| G02 Textos | Linguagem simples, sem jargão | **Em parte** | Frases curtas e literais; revisão com adultos autistas pendente |
| G03 Legibilidade | Linha curta, sem texto justificado | Atende | Alinhado à esquerda, linha de até cerca de 70 caracteres |
| G04 Mundo real | Ícones concretos da rotina | Atende | Ícones ligados à ação (lápis, prancheta, cadeado); sem rostos |
| G05 Customização visual | Cor, tamanho e fonte ajustáveis | Atende | 5 paletas, tema, reduzir cor, fonte e 3 tamanhos de texto |
| G06 Customização informacional | Símbolo ou palavra; som opcional | Atende | Símbolo opcional por estado; som desligado por padrão, com volume próprio |
| G07 Interfaces flexíveis | Escolher elementos e quantidade | Atende | Início simples; estados, episódios e níveis editáveis |
| G08 Modo de leitura | Mostrar só o texto | Atende | Modo leitura (sem ícones, símbolo nem etiqueta de estado) |
| G09 Eliminar distrações | Sem animação nem som de fundo | Atende | Sem animação de navegação; símbolo estático |
| G10 Minimalista | Só o necessário na tela | Atende | Início simples (opção); o padrão ainda mostra muitos blocos |
| G11 Organização visual | Espaço entre grupos | Atende | Seções "Registrar" e "Meu espaço" |
| G12 Instruções | Instrução perto da ação | **Em parte** | Notas nos blocos, textos de apoio e tela de Ajuda |
| G13 Múltiplos formatos | Ícone com texto | Atende | Todo bloco tem nome escrito |
| G14 Equivalentes textuais | Símbolo ligado ao nome | Atende | O nome do estado aparece junto do símbolo |
| G15 Legendas de áudio | Legenda para áudio | Não se aplica | O app não tem conteúdo em áudio gravado |
| G16 Múltiplas mídias | Texto, imagem, áudio ou vídeo | **Em parte** | Texto, ícone e leitura em voz alta; sem vídeo nem imagens extras |
| G17 Ampliação de imagens | Imagem que aguenta zoom | Atende | Símbolo vetorial (SVG) |
| G18 Sons perturbadores | Evitar sons agressivos | Atende | Sons suaves, desligados por padrão (no Android, o som real é o do sistema) |
| G19 Instruções de interação | Erros claros e avisos de estado | Atende | Erros nos campos (estilo do Nível 3), tela "Registrado", Ajuda |
| G20 Reverter ações | Desfazer ou voltar | **Em parte** | "Desfazer este registro" logo após responder; não há como apagar um registro antigo |
| G21 Tentativas | Atividades com gabarito | Não se aplica | O app não tem atividades com resposta certa |
| G22 Consistência | Mesma ação, mesmo resultado | Atende | Cabeçalho e blocos se comportam do mesmo jeito (avaliado só pelo título da recomendação) |
| G23 Aparência clicável | Botões grandes e visíveis | Atende | Blocos com contorno e nome; alvos de 44 px ou mais |
| G24 Feedback de interação | Resposta ao toque | **Em parte** | Contorno de 3 px e escurecimento enquanto pressionado; sem aviso para toque errado |
| G25 Navegação simples | Menu consistente, localização, Sair, Início, Ajuda | **Em parte** | Cabeçalho fixo, botões Início e Ajuda nas telas internas; localização só pelo título, que some com texto grande |
| G26 Redirecionamentos | Sem redirecionamento nem expiração sem aviso | Atende | O único redirecionamento é no primeiro uso (consentimento e configuração) |
| G27 Confirmação | Confirmar ações com visual e som | Atende | Tela "Registrado"; som opcional com volume |
| G28 Sensibilidade ao toque | Evitar toque acidental | **Não avaliado** | A página da recomendação não abriu na consulta |

**Resumo:** 19 atendem, 6 em parte, 2 não se aplicam, 1 não avaliado. Os números mudaram desde a primeira conferência (12 atendiam, 11 em parte, 3 não atendiam) por causa das mudanças feitas depois: fonte e tamanho, modo leitura, leitura em voz alta, desfazer, ajuda, volume, início simples, feedback de toque e botões globais.

## 8. Acessibilidade: o que foi verificado

- **Contraste:** testado por função (WCAG) para todas as paletas, nos temas claro e escuro e em "reduzir cor" (`src/theme.test.ts`). Texto com no mínimo 4,5:1; componentes e símbolo com no mínimo 3:1. Há uma divergência conhecida: o contraste do símbolo mede 3,46:1, abaixo de 3,5:1 citado em um texto anterior.
- **axe-core** no build web, 12 telas, 3 variações (padrão; início simples com modo leitura; texto muito grande com fonte do sistema), tela de 390 px: **sem violação grave, séria ou menor**. Resta **um alerta moderado**, `region`: o título do cabeçalho do Expo Router fica fora de `<main>`.
- **Alvos de toque** de 44 px ou mais, contorno de foco de 2 px, interruptores com estado (`aria-checked`), nome acessível igual ao texto visível, títulos em ordem.
- **Testes automáticos:** 63 testes (`bun test`) cobrindo regras de pergunta, planejador, crise, log de configuração, exportação e tema; verificação de tipos (`tsc --noEmit`) e lint sem erros.

## 9. Limites e o que não foi verificado

- **Som e leitura em voz alta** não foram ouvidos por ninguém; só foi checado que não geram erro.
- **Feedback de toque (contorno de 3 px):** verificado só com evento de mouse simulado no navegador, não em aparelho.
- **Nada foi testado em aparelho real**, com VoiceOver, TalkBack, nem com **adultos autistas**. Os textos, as paletas, o símbolo e os alertas ainda precisam de validação em etapas de co-design.
- **Cabeçalho apertado em tela estreita:** os botões "Estado", "Episódio" e "Ajustes" ocupam bastante espaço e, em telas com título longo (por exemplo "Relógio (simulado)"), o título aparece cortado (ver Figura 16).
- **"Início simples" é opção, não o padrão:** quem não achar a opção nos Ajustes vê o Início completo.
- **Sem servidor:** não há sincronização segura. Pedidos de saída e exclusão só ficam registrados. A opção "o apoiador pode ver meus registros" ainda não muda nenhuma tela, porque o protótipo roda em um aparelho só.
- **Valores provisórios:** texto do consentimento, janela de 2 h depois de episódio intenso e revisão a cada 14 dias, até o survey.
- **Listas** (estados, estratégias, contatos) são editadas como texto separado por vírgula.
- **Os prints são do navegador**; no aparelho, a fonte e o espaçamento podem variar um pouco.

## 10. Onde está cada coisa no código

| Assunto | Arquivo |
|---|---|
| Telas | `src/app/*.tsx` |
| Blocos, alertas, símbolo, componentes | `src/components/` |
| Paletas, tipografia | `src/theme.ts` |
| Estado, configuração, dados | `src/store.tsx` |
| Regras de segurança e planejador | `src/logic.ts`, `src/scheduler.ts` |
| Avisos do sistema | `src/notifications.ts` |
| Som de confirmação | `src/sound.ts` |
| Exportação | `src/exportData.ts`, `src/shareExport.ts` |
| Decisões de arquitetura | `ADR.md` |
| Lições aprendidas | `LESSONS.md` |
| Especificação de design | `docs/design-spec.md` |
