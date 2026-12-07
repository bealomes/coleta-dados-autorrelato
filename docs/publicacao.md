# Publicar a versão web do protótipo

**Onde está:** https://bealomes.github.io/coleta-dados-autorrelato/ (GitHub Pages, branch `master`).
O deploy roda em `.github/workflows/pages.yml` a cada push em `master`, ou manualmente em
Actions > pages > Run workflow.

## Configuração (já aplicada)

- `app.json`: `web.output = "static"` gera um HTML por rota (`setup.html`, `watch.html` etc.),
  então os links diretos funcionam sem arquivo de fallback.
- `app.json`: `experiments.baseUrl = "/coleta-dados-autorrelato"`, porque o site fica em subcaminho.
  Se o repositório mudar de nome, troque esse valor e a URL acima.
- Primeira vez: Settings > Pages > Source = **GitHub Actions**.

## Build local

```bash
bun install
bun run build:web     # gera dist/ (site estático)
```

Para testar o subcaminho localmente, copie `dist/` para uma pasta `coleta-dados-autorrelato/` e
sirva a pasta pai com qualquer servidor estático.

## Outros servidores

Se o site for para outro lugar, use `"experiments": { "baseUrl": "" }` para a raiz do domínio.
Em servidores sem HTML por rota, use `web.output = "single"` e configure o fallback de `/setup` e
`/watch` para `index.html`.

## GitLab Pages (`.gitlab-ci.yml`), se o servidor da USP for GitLab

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

Depois de publicar, o link está na nota de rodapé da Seção 7.7.3 (ver
[`capitulo-7-atualizacoes.md`](capitulo-7-atualizacoes.md)).
