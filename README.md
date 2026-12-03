# Recorta34

Foto 3x4 pronta para imprimir, direto no navegador: envie a foto, ajuste o recorte e baixe um PDF A4 em tamanho real. A imagem nunca sai do aparelho.

## Stack

React 19, TanStack Start (SSR), Vite, Tailwind 4, shadcn/ui, react-easy-crop, jsPDF, Vitest. Produção em Cloudflare Worker (`recorta34`) gerado pelo nitro (`cloudflare-module`).

Detalhes em [docs/arquitetura.md](docs/arquitetura.md). Regras de desenvolvimento em [docs/principios.md](docs/principios.md).

## Desenvolvimento

### Dev Container (recomendado)

Abra a pasta no VS Code/Cursor e escolha **Dev Containers: Reopen in Container**. O container instala as dependências e sobe o Vite em http://localhost:5180.

### Docker Compose

```bash
make env-example
make docker-dev
```

### Host (Node 22)

```bash
make install
make dev
```

`make help` lista todos os atalhos.

## Qualidade

```bash
make ci
```

Roda lint, testes com coverage e build — a mesma sequência do GitHub Actions.

## Prod local

```bash
make docker-prod
```

Sobe o mesmo bundle do deploy no Wrangler/workerd em http://localhost:8790. Sem Docker: `make preview`.

## Deploy

- Branches ≠ `master`: `.github/workflows/developer.yml` (lint → coverage → build).
- Push em `master`: `.github/workflows/deploy.yml` (lint → coverage → build → deploy no Cloudflare).

Secrets necessários em **Settings → Secrets and variables → Actions**:

| Secret                  | Uso                                           |
| ----------------------- | --------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | Token com permissão **Workers Scripts: Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | ID da conta Cloudflare                        |

## Agents (Claude Code e Cursor)

- `AGENTS.md`: instruções canônicas; `CLAUDE.md` apenas importa esse arquivo.
- Skills em `.claude/skills`; `.cursor/skills` é um link para a mesma pasta.
- Specs em `docs/specs`, sprints em `docs/sprints`.
