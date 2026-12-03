# Estado atual do projeto

Última atualização: 2026-12-03 (passo a passo, prévia final com marca d'água e zoom, apoio por Pix).

## Produto

Página única (`/`) para preparar foto de documento: envio da foto, recorte com zoom e rotação (um por tamanho), brilho, contraste e espelhar, escolha de um ou mais tamanhos (3x4, 4x6, 5x7 cm) com quantidade própria (1 a 20 ou "Preencher folha", padrão), papel A4 ou 10x15 cm, linhas de corte opcionais, avisos de qualidade e download do PDF em tamanho real, em 4 passos (Foto, Folha, Recorte, Baixar). Sem cadastro e sem envio de imagens.

## Segurança

Ver `docs/seguranca.md`: CSP e cabeçalhos em `src/server.ts`, fonte própria, sem chamadas de rede além da própria origem.

## Governança

- Specs em `docs/specs` (SPEC-01 a SPEC-12; 08 e 10 são rascunhos; SPEC-09 implementada; chave Pix configurada em `src/lib/donate.ts`).
- Toda alteração de comportamento ou UI atualiza a spec relacionada no mesmo trabalho.

## Infra

- Dev Container e compose dev em `.docker/`; prod local com `compose.prod.yaml`.
- CI: `developer.yml` (branches ≠ master) e `deploy.yml` (master → Cloudflare).
