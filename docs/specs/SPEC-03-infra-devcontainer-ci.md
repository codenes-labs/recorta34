# SPEC-03 Infra: Dev Container, Docker e CI/CD

Status: concluída.

Padroniza o projeto com o In-House Bank e remove a dependência da Lovable.

## Regras

- npm como gerenciador (`package-lock.json`); Node 22 em Docker e CI.
- `vite.config.ts` próprio: Tailwind, tsconfig paths, TanStack Start (servidor em `src/server.ts`), React; no build, nitro preset `cloudflare-module`.
- Worker `recorta34` configurado em `wrangler.jsonc`.
- Dev Container usa `.docker/docker-compose.dev.yaml` (serviço `app`, Vite em 5180). Prod local com `Dockerfile` + `compose.prod.yaml` (Wrangler em 8790 no host).
- GitHub Actions: `developer.yml` em branches ≠ master (lint → coverage → build); `deploy.yml` em master (lint → coverage → build → deploy). Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
- Skills dos agents em `.claude/skills`, com `.cursor/skills` como link; `AGENTS.md` canônico e `CLAUDE.md` importando-o.

## Aceite

`make ci` passa; `npx wrangler deploy --dry-run` aceita o bundle; `npx wrangler dev --local` responde a página em 8790; nenhuma referência à Lovable no repositório.
