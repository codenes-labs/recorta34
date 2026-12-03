# Changelog

Marcos do produto Recorta34.

## [Unreleased]

### Adicionado

- Celular: botão "Compartilhar ou salvar PDF" (folha de compartilhar do aparelho) quando o download direto não é confiável (SPEC-12).
- Apoio por Pix (QR e copia e cola gerados no navegador) e crédito "Feito com ♥ por Codenes" (link para codenes.com.br, em verde) no rodapé; o apoio fica oculto até configurar a chave em `src/lib/donate.ts` (SPEC-09).
- Seleção de vários tamanhos na mesma folha A4, quantidade por tamanho e um recorte por tamanho (SPEC-04).
- Papel 10 × 15 cm com 8 fotos 3x4 e linhas de corte opcionais (SPEC-05).
- Brilho, contraste e espelhar com prévia em tempo real (SPEC-06).
- Medidas na moldura do recorte e avisos de qualidade (rosto de frente, luz desigual) informativos, sem travar o download (SPEC-07).
- Passo a passo: Foto, Folha, Recorte e Baixar; o botão de baixar só aparece no último passo (SPEC-11).
- Prévia da folha com marca d'água em todos os passos e zoom por clique no passo Baixar "recorta34" (só na prévia; o PDF sai limpo) e botão "Melhorar com IA" desativado no passo Foto (SPEC-12, SPEC-08).
- Logo e favicon do Recorta34; portas próprias (dev 5180, prod local 8790).
- Specs de rascunho: retoque com IA, Pix e publicação (SPEC-08 a SPEC-10).
- Dev Container, Docker (dev e prod local), Makefile e GitHub Actions com deploy automático no Cloudflare Worker `recorta34` (SPEC-03).
- Skills de agente compartilhadas entre Claude Code e Cursor (`.claude/skills`, `.cursor/skills`).

### Alterado

- Link de apoio removido do rodapé: o convite só aparece depois do download do PDF (SPEC-09).
- Apoio por Pix com valores sugeridos (R$ 5, 10, 20), outro valor e qualquer valor; o aviso não cita mais o banco (SPEC-09).
- Cartão de apoio sem "Agora não" e botão "Nova foto" no passo Baixar para recomeçar (SPEC-09, SPEC-11).
- Ajustes de UX: uma só ação de trocar imagem, "Voltar" oculto no primeiro passo, rótulos Brilho/Contraste, dica de arrastar no recorte, legendas da moldura maiores, título compacto a partir do passo Folha e nota da marca d'água mais curta (SPEC-11).
- Passo Baixar: a prévia com marca d'água fica ao lado e amplia no próprio lugar com um clique (sem diálogo nem botão "Ver prévia ampliada"); download do PDF por link no corpo da página (SPEC-11, SPEC-12).

### Segurança

- Auditoria de segurança (`docs/seguranca.md`): cabeçalhos de segurança e CSP restrita (a página só fala com a própria origem), fonte DM Sans hospedada no próprio site em vez do Google Fonts e workflows com permissões mínimas.

### Removido

- 42 componentes de UI e 33 pacotes sem uso, e o código morto da prévia em diálogo.
- Integração e dependências da Lovable; bun substituído por npm.

## 2026-12-02

### Adicionado

- Tamanhos 4x6 e 5x7 cm e opção "Preencher folha" (SPEC-02).
- Editor de foto 3x4 com recorte e PDF A4 no navegador (SPEC-01).
