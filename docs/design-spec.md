# Especificação de design do app: símbolo Halo, cores e tipografia

Documento para quem vai desenhar e desenvolver o app (relógio + celular). Nome do app ainda não definido; o símbolo é provisório e a especificação cobre símbolo, cores, fontes e regras de interface.

> Implementação no protótipo: tokens em [`src/theme.ts`](../src/theme.ts), símbolo em [`src/components/Halo.tsx`](../src/components/Halo.tsx), alertas em [`src/components/AlertBanner.tsx`](../src/components/AlertBanner.tsx).

## 1. Contexto e público

O app apoia a autogestão de episódios de meltdown e shutdown em adultos autistas. O público costuma ser sensível a estímulos visuais, sonoros e táteis intensos, e o objetivo do produto é reduzir carga sensorial, não aumentá-la. Por isso o visual deve ser calmo, previsível e controlável pela pessoa.

## 2. Princípios que guiam todas as decisões

1. **Baixa carga sensorial:** cores dessaturadas, sem brilho, gradiente chamativo ou animação por padrão.
2. **Previsibilidade:** mesmos padrões de layout, nomes e posições em todas as telas.
3. **Controle da pessoa:** tema claro, tema escuro e opção de reduzir cor; movimento, som e vibração desligados por padrão.
4. **Nada depende só da cor:** todo estado ou alerta usa também texto, ícone e forma.
5. **Alertas discretos:** preferir indicação visual a vibração ou som, para não somar estímulo.
6. **Linguagem literal:** frases curtas e diretas, sem metáforas; permitir que a pessoa renomeie estados e níveis com o próprio vocabulário.

## 3. Símbolo Halo

### 3.1 Conceito

Um ponto central (a pessoa) rodeado por três anéis, do mais próximo ao mais afastado:

| Anel | Traçado | Significado |
|---|---|---|
| Interno | Contínuo | Estabilidade |
| Médio | Tremido (zigue-zague fino, estático) | Meltdown |
| Externo | Pontilhado | Shutdown |

### 3.2 Cuidado de uso (importante)

O mapeamento sistemático que embasa o projeto conclui que não há evidência de que meltdown e shutdown sejam categorias separadas e bem distinguíveis: os mesmos gatilhos precedem os dois, o shutdown pode seguir o meltdown no mesmo episódio e existe meltdown interno, sem sinal externo. Por isso:

- O símbolo representa **estados acompanhados ao longo de uma trajetória**, e não uma promessa de que o sistema distingue um do outro.
- Não usar o código visual dos anéis (contínuo, tremido, pontilhado) dentro do app para rotular um estado como "meltdown" ou "shutdown" sem que o sistema tenha dados que sustentem essa classificação.
- O anel tremido é **estático**. Se algum dia for animado, o movimento deve ser opcional e desligado por padrão.

### 3.3 Arquivos

| Arquivo | Uso |
|---|---|
| `logo/halo-icon-light.svg` | Ícone com fundo areia, tema claro |
| `logo/halo-icon-dark.svg` | Ícone com fundo musgo, tema escuro |
| `logo/halo-mark-light.svg` | Símbolo transparente para fundos claros |
| `logo/halo-mark-dark.svg` | Símbolo transparente para fundos escuros |

Os `icon` têm cantos arredondados só para prévia. As lojas de aplicativos pedem ícone quadrado, sem cantos, com o fundo cobrindo toda a área; exportar essa versão a partir dos mesmos vetores. Fontes quadradas exportadas: `assets/brand/*.svg` (ver README).

### 3.4 Construção (grade de 120 x 120)

- Centro em (60, 60).
- Ponto central: raio 8.
- Anel contínuo: raio 22, traço 4,5.
- Anel tremido: raio médio 34, variação de cerca de 2,3 unidades, traço 3, junções arredondadas.
- Anel pontilhado: raio 46, traço 3,5, 40 pontos igualmente espaçados, pontas arredondadas.
- Sem gradiente, sombra, brilho, contorno extra ou textura.
- Área de respiro mínima: um quarto do diâmetro do anel externo.
- Tamanho mínimo recomendado: 24 px no celular. No relógio, usar o símbolo sobre fundo musgo.
- Versão de uma cor (impressão em preto e branco, carimbo): usar sálvia escura ou carvão, sem o ponto colorido; os três traçados preservam o significado sem cor.

## 4. Cores

### 4.1 Tokens

```css
/* Tema claro */
:root {
  --color-bg: #F1EBDD;            /* areia: fundo */
  --color-surface: #DCE8E6;       /* névoa: cartões e painéis */
  --color-text: #2B3A39;          /* texto principal */
  --color-text-muted: #4A5F5D;    /* texto secundário */
  --color-primary: #4A726D;       /* botões e links */
  --color-on-primary: #F1EBDD;    /* texto sobre botão primário */
  --color-brand: #5B8580;         /* anéis tremido e pontilhado */
  --color-brand-weak: #A9C4BF;    /* decorativo, nunca como único indicador */
  --color-accent: #AA7A38;        /* ponto central, acentos pequenos */
  --color-border-input: #6F8985;  /* bordas de campos */
  --color-focus: #4A726D;         /* contorno de foco (2 px) */

  --color-alert1-bg: #EFE3C8; --color-alert1-text: #5A4218;
  --color-alert2-bg: #EBCFB4; --color-alert2-text: #5A3320;
  --color-alert3-bg: #E3B8AA; --color-alert3-text: #5A2A24;
}

/* Tema escuro */
[data-theme="dark"] {
  --color-bg: #2F4B4B;            /* musgo */
  --color-surface: #3A5757;
  --color-text: #E8EFEC;
  --color-text-muted: #B7CBC6;
  --color-primary: #9CC2BA;
  --color-on-primary: #2F4B4B;
  --color-brand: #9CC2BA;
  --color-brand-weak: #6E9690;
  --color-accent: #E0B97B;
  --color-border-input: #7FA19B;
  --color-focus: #CFE0DB;

  --color-alert1-bg: #5A5033; --color-alert1-text: #F0E4C4;
  --color-alert2-bg: #6B4A38; --color-alert2-text: #F2DCCB;
  --color-alert3-bg: #70403C; --color-alert3-text: #F4D8D2;
}
```

O anel interno (estabilidade) usa `--color-primary` (`#4A726D` no claro, `#CFE0DB` no escuro). O anel tremido e o pontilhado usam `--color-brand`.

### 4.2 Contrastes calculados (fórmula WCAG)

| Par | Razão |
|---|---|
| Texto principal sobre areia (claro) | 10,0:1 |
| Texto secundário sobre areia | 5,7:1 |
| Texto principal sobre névoa | 9,5:1 |
| Texto secundário sobre névoa | 5,4:1 |
| Texto do botão (areia sobre sálvia escura) | 4,5:1 |
| Borda de campo sobre areia | 3,2:1 |
| Nível 1, 2, 3 (texto sobre fundo do alerta, claro) | 7,4 / 7,3 / 6,5:1 |
| Texto principal sobre musgo (escuro) | 8,1:1 |
| Texto secundário sobre musgo | 5,6:1 |
| Texto principal sobre superfície escura | 6,7:1 |
| Texto secundário sobre superfície escura | 4,6:1 |
| Texto do botão (musgo sobre menta) | 4,9:1 |
| Borda de campo sobre musgo | 3,4:1 |
| Contorno de foco sobre musgo | 6,9:1 |
| Nível 1, 2, 3 (texto sobre fundo do alerta, escuro) | 6,3 / 6,0 / 6,3:1 |

Metas: texto com no mínimo 4,5:1; componentes e elementos gráficos com no mínimo 3:1. Conferir novamente com uma ferramenta de contraste após qualquer ajuste.

### 4.3 Regras de uso

- Sem preto nem branco puros em fundos ou textos.
- Sem amarelo vivo, neon, vermelho saturado ou cores muito vivas.
- O âmbar aparece só em elementos pequenos (ponto central, pequenos destaques).
- Os três níveis de alerta usam tons dessaturados (âmbar, terracota, rosa-poeira). Em cada nível o fundo do alerta tem pouca diferença para o fundo da tela, então **cada alerta precisa de borda de 1,5 px na cor do texto, ícone e rótulo de texto**. Não identificar o nível só pela cor.
- Nomes padrão dos níveis: "Nível 1", "Nível 2", "Nível 3", editáveis pela pessoa.
- Estados de erro e validação: usar o estilo do Nível 3 (texto + ícone + borda), sem vermelho saturado.

### 4.4 Modo "reduzir cor"

Opção nas configurações, além dos temas claro e escuro. Remove o âmbar e os tons dos alertas e usa apenas tons da mesma família esverdeada (`--color-surface` e `--color-text-muted`) com ícones, rótulos e espessura de borda distinguindo os níveis. Deve ser possível ativá-lo em qualquer tema.

### 4.5 Paletas alternativas (extensão do protótipo)

O protótipo oferece, além da paleta sálvia desta especificação, azul acinzentado, lavanda, argila e grafite, cada uma em versão clara e escura. Seguem as mesmas regras (sem preto nem branco puros, baixa saturação) e o contraste é conferido por teste automático. Alertas e âmbar não mudam entre paletas. Tokens em `src/theme.ts`; decisão em `ADR.md` (ADR-007). Não foram validadas com adultos autistas.

## 5. Tipografia

### 5.1 Fontes

- **Interface e texto corrido:** Atkinson Hyperlegible (Braille Institute, licença OFL). Foi desenhada para distinguir bem caracteres parecidos (I, l, 1, O, 0) e tem suporte aos acentos do português. A versão original tem pesos 400 e 700; a variante Atkinson Hyperlegible Next oferece mais pesos, se necessário.
- **Wordmark (quando houver nome):** Nunito, peso 600 (licença OFL). As pontas arredondadas ecoam os anéis do símbolo.
- **Pilha de fallback:** `"Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Incluir as fontes dentro do app (não carregar de servidor externo) para funcionar offline e evitar troca de fonte durante o carregamento.

### 5.2 Escala

| Uso | Tamanho / entrelinha | Peso |
|---|---|---|
| Título de tela (H1) | 28 / 1,3 | 700 |
| Título de seção (H2) | 22 / 1,35 | 700 |
| Subtítulo (H3) | 18 / 1,4 | 700 |
| Corpo | 16 / 1,6 | 400 |
| Legenda e texto de apoio (mínimo) | 14 / 1,5 | 400 |

### 5.3 Regras

- Alinhamento à esquerda; sem texto justificado.
- Largura de linha de até cerca de 70 caracteres.
- Sem itálico longo, sem caixa-alta em frases e sem pesos abaixo de 400.
- Sempre acompanhar ícones com rótulo de texto.
- Evitar texto sobre imagens ou padrões decorativos.
- No relógio, manter texto com no mínimo 14 unidades de tamanho, poucas palavras (até duas linhas) e o mesmo vocabulário do celular.
- Estas fontes foram escolhidas por legibilidade geral. Não há estudo que as valide especificamente para autistas.

## 6. Comportamento da interface

- **Movimento e animação:** desligados por padrão; respeitar a configuração de "reduzir movimento" do sistema; oferecer controle manual.
- **Vibração e som:** desligados por padrão; alertas principais são visuais.
- **Níveis de alerta:** três níveis, com recomendações contextuais. Os níveis iniciais podem usar registros de contexto e sinais observados; os níveis mais altos, sinais fisiológicos.
- **Não fixar um binário meltdown/shutdown:** apresentar saídas como escalada ao longo de uma trajetória, com rótulos escolhidos pela pessoa.
- **Estereotipias (stimming):** tratar como informação e como recurso de autorregulação; nunca sinalizar de forma negativa.
- **Feedback:** validante, não corretivo; frases literais e curtas.
- **Posição do alerta:** não cobrir toda a tela; preferir uma área fixa e previsível.

## 7. Lista de verificação de acessibilidade

- [x] Texto com contraste de pelo menos 4,5:1 nos dois temas e no modo "reduzir cor" (testado em `src/theme.test.ts`, todas as paletas).
- [x] Componentes e símbolo com contraste de pelo menos 3:1 (testado).
- [x] Nenhuma informação transmitida apenas por cor (alertas com ícone, rótulo e borda; estados com texto).
- [x] Contorno de foco visível (2 px) em todos os controles.
- [x] Alvo de toque com no mínimo 44 x 44 px no celular.
- [x] Respeito às configurações de sistema de tamanho de texto (texto escalável no celular, zoom do navegador na web), redução de movimento (sem animações) e tema.
- [x] Interruptores com estado no web (`aria-checked`), conferido com axe-core no build web.
- [x] Nome acessível dos blocos e botões contém o texto visível (ícones decorativos escondidos do leitor de tela).
- [x] Conteúdo da tela dentro de `<main>`; títulos em ordem (h1, h2, h3).
- [x] Desfazer logo após um registro (GAIA G20) e tela de ajuda com explicações curtas (GAIA G25).
- [x] Som de confirmação opcional, desligado por padrão (GAIA G27).
- [ ] Cabeçalho do sistema (Expo Router) fora de `<main>`: alerta moderado do axe, depende do cabeçalho nativo.
- [x] Botões do cabeçalho com folga de 12 px da borda em 360 e 390 px; com texto maior o título do cabeçalho sai e os botões continuam inteiros.
- [x] Fonte (Atkinson ou do sistema), tamanho do texto (normal, grande, muito grande) e modo leitura (só texto, sem ícones, símbolo nem indicador de estado) nos Ajustes (GAIA G05 e G08).
- [x] "Ouvir esta tela" na ajuda e no consentimento, com `expo-speech` (GAIA G15 e G16). Não foi ouvido nem testado em aparelho; na web depende das vozes do navegador.
- [x] Ícones concretos nos blocos do Início, sem rosto nem emoção (GAIA G04 e G27): Como estou agora (lápis), Episódio (prancheta), Privacidade (cadeado).
- [x] Volume próprio do som de confirmação: baixo, médio ou alto (GAIA G06).
- [x] "Início simples" nos Ajustes: só o registro de estado, a pergunta pendente, Episódio, Ajuda, Privacidade e Pausar; o resto fica atrás de "Mostrar tudo" (GAIA G07 e G10). Pausar e Privacidade nunca saem do Início.
- [x] Contorno de 3 px na cor primária enquanto um bloco ou botão está pressionado (GAIA G24).
- [x] Botões "Início" e "Ajuda" no fim das telas internas (GAIA G25). Ficam de fora o Início, a Ajuda, o consentimento e a primeira configuração.
- [ ] Textos revisados para linguagem literal e direta (revisão com adultos autistas pendente).
- [ ] Teste com VoiceOver e TalkBack em aparelho real.

Conferência com o GAIA (gaia.wiki.br; Britto e Pizzolato, 2016): 28 recomendações G01 a G28 para sites de crianças autistas. O app atende a boa parte, mas não foi feito para crianças. G04 (ícones concretos), G05 (fonte e tamanho), G06 (volume próprio), G07 e G10 (Início simples), G08 (modo leitura), G16 (texto também em áudio), G24 (feedback de toque) e G25 (botões Início e Ajuda) passaram a ser atendidos. Limites: G16 não inclui vídeo nem imagens extras; o Início simples é opção, não o padrão; o título do cabeçalho some com texto grande e então não há indicador de localização por escrito. G21 não se aplica.

## 8. Base de evidência e limites

A paleta segue orientações da literatura e de guias de acessibilidade, mas os tons específicos são decisões de design e não foram validados empiricamente.

- Nair et al. (2022). *A case study on the effect of light and colors in the built environment on autistic children's behavior.* Frontiers in Psychiatry, 13, 1042641. doi:10.3389/fpsyt.2022.1042641.
- Liu (2025). *Analysing the impact of sensory processing differences on color and texture preferences in individuals with autism spectrum disorder.* Humanities and Social Sciences Communications, 12(1). doi:10.1057/s41599-025-05753-4.
- Estudo de preferência de cor com 29 crianças com TEA (PMC5179595). Conferir autores, ano e periódico no PubMed Central antes de citar.
- UK Home Office. *Dos and don'ts on designing for accessibility: autism.* https://ukhomeoffice.github.io/accessibility-posters/autism
- Scope. *Designing for people on the autism spectrum.* https://business.scope.org.uk/designing-for-people-on-the-autism-spectrum/

Limites: a maior parte da evidência vem de crianças, de ambientes físicos ou de guias de boas práticas, e não de adultos usando interfaces. Recomenda-se validar a paleta, o símbolo e os alertas com adultos autistas em etapas de co-design.

## 9. Entregáveis esperados e pendências

- Definir o nome do app (pendente; no app o nome aparece só como "Halo") e criar o wordmark e as assinaturas horizontal e vertical.
- Exportar os ícones quadrados nos tamanhos exigidos pelas lojas e pelo sistema do relógio.
- ~~Prototipar os três níveis de alerta no relógio e no celular, nos dois temas e no modo "reduzir cor".~~ Feito no protótipo (botões "Ver alerta"; figura em `docs/figuras/paletas.png`).
- Validar contraste, legibilidade e aceitação com adultos autistas antes da versão final.
