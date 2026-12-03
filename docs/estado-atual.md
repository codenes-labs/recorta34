# Estado atual do projeto

Última atualização: 2026-12-02 (SPEC-03: Dev Container, Docker, CI/CD Cloudflare; Lovable removido).

## Produto

Página única (`/`) para preparar foto de documento: envio da foto, recorte com zoom e rotação, escolha do tamanho (3x4, 4x6, 5x7 cm) e da quantidade (1 a 20 ou "Preencher folha", padrão) e download de PDF A4 em tamanho real. Sem cadastro e sem envio de imagens.

## Governança

- Specs em `docs/specs` (SPEC-01 a SPEC-03).
- Toda alteração de comportamento ou UI atualiza a spec relacionada no mesmo trabalho.

## Infra

- Dev Container e compose dev em `.docker/`; prod local com `compose.prod.yaml`.
- CI: `developer.yml` (branches ≠ master) e `deploy.yml` (master → Cloudflare).
