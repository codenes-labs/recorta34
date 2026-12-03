# Princípios

O desenvolvimento segue SDD: a spec vem antes do código de produção, e cada regra tem teste.

## Ciclo

1. Especificar em `docs/specs`.
2. Escrever o teste que falha.
3. Implementar o mínimo para passar.
4. Refatorar com os testes protegendo.
5. Atualizar a spec e só então marcá-la como concluída.

## Código

- TypeScript estrito, sem `any`.
- Nomes técnicos em inglês. Textos da interface em português do Brasil.
- Medidas de impressão em milímetros. Papel A4 (210 × 297 mm).
- Regras de impressão e helpers de foto/PDF em `src/lib/photo-print.ts`, sem React e sem DOM em nível de módulo.
- Componentes de UI (shadcn) em `src/components/ui`; página em `src/routes`.

## Privacidade

A foto nunca sai do aparelho. Nada de upload, server function ou serviço externo recebendo imagem ou PDF.

Única exceção prevista: o retoque com IA (SPEC-08), somente se a pessoa pedir, com consentimento explícito antes do envio e apagando a foto do servidor após a entrega. Enquanto a SPEC-08 não for implementada, nada sai do aparelho. A análise do rosto (SPEC-07) roda no navegador; só os arquivos do modelo são baixados, do mesmo domínio.

## Pronto quando

A spec existe, os testes unitários passam, o lint e o build passam (`make ci`), e o checklist de `testar-privacidade-local` foi seguido quando a tarefa mexe em foto ou PDF.

## Interface

Celular primeiro, no navegador. Não alterar a paleta nem o layout sem pedido.
