# SPEC-01 Editor de foto 3x4

Status: concluída.

Página única para enviar uma foto, recortar em 3x4 e baixar um PDF A4 para impressão em tamanho real, tudo no navegador.

## Regras

- A foto é lida no navegador e nunca enviada a servidor.
- Recorte com aspecto fixo (react-easy-crop), zoom e rotação.
- PDF A4 retrato gerado com jsPDF em milímetros; margem de 10 mm e espaçamento de 2 mm entre fotos; grade começa no canto superior esquerdo e é centralizada.
- Cada foto é exportada a pelo menos 300 DPI.
- Aviso para imprimir em escala 100% / tamanho real.

## Aceite

Enviar uma imagem, ajustar o recorte e baixar o PDF; as fotos impressas medem 30 × 40 mm.

## Testes

`src/lib/photo-print.test.ts` (regras de impressão) e `src/test/app-routing.test.tsx` (rota `/`).
