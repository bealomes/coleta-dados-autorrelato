# Texto atualizado para o Capítulo 7 (trechos para colar no LaTeX)

Trechos que mudam para refletir o protótipo (commit de cada grupo em `ADR.md`). Os valores de
contraste do texto principal (10,0:1 e 8,1:1) são da paleta sálvia e não mudaram. Conferir a
numeração das seções ao colar.

## Seção 7.5.1 Configuração inicial (substitui a lista)

```latex
\subsection{Configuração inicial}

Depois de ler e aceitar o consentimento eletrônico, cada pessoa configura:

\begin{itemize}
  \item como quer ser chamada, de forma opcional;
  \item os horários dos diários, cada um ligado ou desligado, e os horários das perguntas
        momentâneas: horários fixos e uma quantidade de perguntas sorteadas dentro de uma janela
        que a pessoa define;
  \item os horários de silêncio, o intervalo mínimo entre perguntas e o máximo por dia;
  \item o vocabulário dos estados, com um ícone opcional para cada um, e o dos episódios;
  \item as estratégias e os contatos que quer ver quando estiver mal;
  \item o canal do aviso (relógio, celular ou os dois) e a forma (visual, som, que a pessoa
        escolhe entre opções, ou vibração);
  \item a aparência: uma entre cinco paletas de baixa saturação, o tema (claro, escuro ou o do
        sistema) e a opção de reduzir a cor, que pode ser trocada a qualquer momento;
  \item quem pode ver os dados e se haverá apoiador autorizado, com termo do apoiador e a
        possibilidade de retirar a autorização.
\end{itemize}
```

## Seção 7.5.3 Ajustes durante a coleta (acrescentar ao parágrafo)

```latex
Cada mudança fica registrada com o valor anterior e o novo, e cada resposta guarda a versão da
configuração vigente. A cada 14 dias sem mudança ou conferência, o aplicativo pergunta se a pessoa
quer rever os ajustes. As pausas também ficam registradas, com início e fim.
```

## Seção 7.7.1 Fluxos (acrescentar depois da lista)

```latex
Antes da configuração, o aplicativo apresenta o consentimento eletrônico. O botão de registro de
episódio e o de ajustes ficam sempre visíveis no cabeçalho, e o último estado registrado aparece
em todas as telas. Depois de um episódio de intensidade máxima, o aplicativo não envia perguntas
por um período e oferece apenas um registro de um toque. A pessoa pode pedir a saída do estudo ou a
exclusão dos seus dados e exportar os seus registros, sem nome nem contatos.
```

Acrescentar, na mesma seção, sobre o contexto (Quadro 12 e Seção 7.3.2):

```latex
Para registrar o contexto, o diário da noite e a retrospectiva perguntam se algo inesperado
aconteceu, separando o que era previsto (diário da manhã) do que surgiu sem aviso. A retrospectiva
pergunta ainda se houve uma coisa só ou várias se juntando. Na pergunta momentânea, a pergunta
sobre algo inesperado é opcional e fica desligada por padrão, para não aumentar a carga durante a
crise.
```

## Seção 7.7.2 Identidade visual (trocar o parágrafo sobre as opções de tema)

```latex
Como a preferência varia com o perfil sensorial, e o mapeamento concluiu que o perfil individual
pesa mais do que qualquer parâmetro universal (Capítulo~\ref{cap:mapeamento}), o aplicativo não
impõe uma paleta única: oferece cinco paletas de baixa saturação (sálvia, azul acinzentado,
lavanda, argila e grafite), cada uma em tema claro e escuro, mais a opção de reduzir a cor, escolhidas
na configuração inicial (Seção~\ref{sec:autorrelato-individualizacao}) e alteráveis a qualquer
momento. As paletas mudam o fundo, os cartões, o texto e a cor principal; os três níveis de alerta
e o acento âmbar são iguais em todas, para que cada nível tenha o mesmo significado em qualquer
paleta, e o nível nunca é indicado só pela cor (ícone de forma diferente, rótulo e espessura da
borda). O contraste de todas as combinações de paleta e tema, inclusive no modo de menos cor, é
conferido por testes automáticos: pelo menos 4,5:1 para texto e 3:1 para componentes.
```

Figura (os arquivos estão em `docs/figuras/`; o `.svg` é a fonte vetorial):

```latex
\begin{figure}[htbp]
  \centering
  \includegraphics[width=\textwidth]{figuras/paletas.png}
  \caption{As cinco paletas do protótipo em tema claro, escuro e com menos cor. Fonte: autoria
  própria.}
  \label{fig:paletas}
\end{figure}

\begin{figure}[htbp]
  \centering
  \includegraphics[width=.22\textwidth]{figuras/halo-icon-light.png}\hspace{1em}
  \includegraphics[width=.22\textwidth]{figuras/halo-icon-dark.png}
  \caption{Símbolo Halo sobre fundo claro e escuro. Fonte: autoria própria.}
  \label{fig:simbolo}
\end{figure}
```

## Seção 7.7.3 Protótipo (substitui o parágrafo)

```latex
\subsection{Protótipo}
\label{sec:autorrelato-prototipo}

O protótipo ilustra os fluxos da Seção~\ref{sec:autorrelato-app}: consentimento, configuração de
horários, de vocabulário, de aparência e de avisos, pergunta de um toque com a opção ``agora não'',
registro de episódio, retrospectiva, histórico pessoal, pausa, controle do apoiador e uma simulação
do relógio. Os horários das perguntas fixas e sorteadas respeitam o silêncio, o intervalo mínimo e
o limite diário. Ele serve para apresentar o desenho do instrumento e não coleta dados de
participantes: tudo fica no aparelho, não há servidor e não há dados fisiológicos ou de contexto.
A coleta só começa depois da aprovação do CEP A.\footnote{Protótipo disponível em \url{https://bealomes.github.io/coleta-dados-autorrelato/}.}
```

Limites a manter no texto: o relógio é simulado; o texto do consentimento é provisório; a
sincronização protegida (Seção 7.7.1, última frase do primeiro parágrafo) ainda não existe; a
janela de 2 horas sem perguntas e os 14 dias de revisão são valores provisórios até o survey.
