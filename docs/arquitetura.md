# Arquitetura

## Stack

React 19, TanStack Start (SSR) + TanStack Router, Vite, Tailwind 4, shadcn/ui, react-easy-crop, jsPDF, Vitest.

## Fluxo

1. O Worker renderiza a página (SSR) e entrega os estáticos.
2. No navegador, a foto é lida com `FileReader`, recortada com react-easy-crop e processada em canvas (`cropPhoto`).
3. `downloadPhotoPdf` monta o A4 em milímetros com jsPDF e dispara o download.

Nenhum dado da foto passa pelo servidor.

## Build e deploy

- `vite.config.ts`: Tailwind, tsconfig paths, `tanstackStart` (entrada do servidor em `src/server.ts`), React e, no build, `nitro` com preset `cloudflare-module`.
- O build gera `.output/server` (Worker) e `.output/public` (estáticos), mais `.output/server/wrangler.json` mesclado a partir de `wrangler.jsonc`. O Wrangler usa esse arquivo via `.wrangler/deploy/config.json`.
- Produção: Cloudflare Worker `recorta34`, publicado pelo GitHub Actions (`.github/workflows/deploy.yml`) a cada push em `master`.

## Ambientes locais

| Ambiente                      | Comando            | Porta |
| ----------------------------- | ------------------ | ----- |
| Vite (host ou Dev Container)  | `make dev`         | 5173  |
| Compose dev (hot reload)      | `make docker-dev`  | 5173  |
| Prod local (workerd/Wrangler) | `make docker-prod` | 8787  |
