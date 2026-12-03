# Estado atual do projeto

Última atualização: 2026-12-02 (SPEC-04 a SPEC-07: multi-tamanho, papel 10x15, ajustes e análise da foto).

## Produto

Página única (`/`) para preparar foto de documento: envio da foto, recorte com zoom e rotação (um por tamanho), brilho, contraste e espelhar, escolha de um ou mais tamanhos (3x4, 4x6, 5x7 cm) com quantidade própria (1 a 20 ou "Preencher folha", padrão), papel A4 ou 10x15 cm, linhas de corte opcionais, avisos de qualidade, checklist e download do PDF em tamanho real. Sem cadastro e sem envio de imagens.

## Governança

- Specs em `docs/specs` (SPEC-01 a SPEC-10; 08 a 10 são rascunhos).
- Toda alteração de comportamento ou UI atualiza a spec relacionada no mesmo trabalho.

## Infra

- Dev Container e compose dev em `.docker/`; prod local com `compose.prod.yaml`.
- CI: `developer.yml` (branches ≠ master) e `deploy.yml` (master → Cloudflare).
