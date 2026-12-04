# Publicar a versão web do protótipo

```bash
bun install
bun run build:web     # gera dist/ (aplicativo de página única)
```

`dist/` é um site estático. Duas regras para qualquer servidor:

1. **Fallback para `index.html`**: as rotas (`/setup`, `/watch`) são resolvidas no navegador; abrir
   uma delas direto exige que o servidor devolva `index.html` para caminhos desconhecidos. Sem isso,
   use só a raiz do site.
2. **Subcaminho**: se o site ficar em `https://host/grupo/projeto/` (comum em GitLab Pages e GitHub
   Pages), defina `"experiments": { "baseUrl": "/projeto" }` em `app.json` antes de exportar.

O repositório de destino (git da USP) ainda não foi informado, então não há arquivo de CI no
projeto. Quando souber o servidor, use um dos modelos abaixo.

## GitLab Pages (`.gitlab-ci.yml`)

```yaml
pages:
  image: oven/bun:1
  script:
    - bun install --frozen-lockfile
    - bun run build:web
    - mv dist public
  artifacts:
    paths: [public]
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
```

## GitHub Pages (`.github/workflows/pages.yml`)

```yaml
name: pages
on: { push: { branches: [main] } }
permissions: { contents: read, pages: write, id-token: write }
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: { name: github-pages }
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v2
      - run: bun install --frozen-lockfile && bun run build:web
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
      - uses: actions/deploy-pages@v4
```

Os dois modelos não foram executados aqui. Depois de publicar, coloque o link no capítulo (nota de
rodapé na Seção 7.7.3, ver [`capitulo-7-atualizacoes.md`](capitulo-7-atualizacoes.md)).
