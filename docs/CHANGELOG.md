# Changelog

Marcos do produto Recorta34.

## [Unreleased]

### Adicionado

- Seleção de vários tamanhos na mesma folha A4, quantidade por tamanho e um recorte por tamanho (SPEC-04).
- Papel 10 × 15 cm com 8 fotos 3x4 e linhas de corte opcionais (SPEC-05).
- Brilho, contraste e espelhar com prévia em tempo real (SPEC-06).
- Medidas na prévia, avisos de qualidade (rosto de frente, luz desigual) e checklist antes do PDF (SPEC-07).
- Logo e favicon do Recorta34; portas próprias (dev 5180, prod local 8790).
- Specs de rascunho: retoque com IA, Pix e publicação (SPEC-08 a SPEC-10).
- Dev Container, Docker (dev e prod local), Makefile e GitHub Actions com deploy automático no Cloudflare Worker `recorta34` (SPEC-03).
- Skills de agente compartilhadas entre Claude Code e Cursor (`.claude/skills`, `.cursor/skills`).

### Removido

- Integração e dependências da Lovable; bun substituído por npm.

## 2026-12-02

### Adicionado

- Tamanhos 4x6 e 5x7 cm e opção "Preencher folha" (SPEC-02).
- Editor de foto 3x4 com recorte e PDF A4 no navegador (SPEC-01).
