---
name: testar-privacidade-local
description: Use sempre que uma tarefa mexer em upload, recorte, canvas, geração de PDF ou em src/lib/photo-print.ts. Garante que a foto nunca sai do aparelho e que as medidas de impressão continuam exatas.
---

# Testar privacidade local

## Quando usar

Toda vez que mexer em upload, recorte, canvas, exportação de PDF ou constantes de impressão.

## Checklist

1. A imagem só é lida no navegador (`FileReader`, `URL.createObjectURL`, canvas)? Nenhum `fetch`, server function, rota de servidor ou serviço externo recebe a imagem ou o PDF.
2. Processamento e PDF continuam em helpers chamados pelo navegador (`src/lib/photo-print.ts`), sem acesso a DOM em nível de módulo (o SSR importa o módulo).
3. O PDF usa jsPDF com `unit: "mm"` e as medidas saem das constantes de `PRINT` / `PHOTO_SIZES`.
4. O recorte usa react-easy-crop com aspecto fixo do tamanho escolhido.
5. Os testes em `src/lib/photo-print.test.ts` cobrem a regra de layout alterada (grade, posições, capacidade da folha).
6. Nenhum analytics, log ou telemetria recebe dados da foto.

## Regras

- Foto e PDF nunca saem do aparelho, exceto o retoque com IA (SPEC-08), que exige consentimento explícito e só existe depois de implementado.
- Modelos de análise (ex.: MediaPipe) vêm do mesmo domínio, nunca de CDN externo.
- Se algum item falhar, a tarefa não está pronta.
