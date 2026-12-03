# SPEC-06 Ajustes manuais

Status: implementada (verificação visual no navegador pendente).

## Regras

- Sliders de brilho e contraste (-100 a +100, padrão 0) com prévia em tempo real.
- Botão de espelhar horizontalmente.
- Brilho, contraste e espelho valem para todos os tamanhos; o recorte de cada tamanho é independente (SPEC-04).
- Os ajustes entram no recorte final e no PDF.
- Aplicação por pixel (`applyAdjustments`), sem depender de `ctx.filter`; a prévia viva pode usar filtro CSS.
- Botão para redefinir os ajustes.

## Aceite

Mover brilho/contraste altera a prévia na hora; o PDF sai com os mesmos valores; espelhar inverte a foto no recorte, na prévia e no PDF.

## Testes

`src/lib/photo-adjust.test.ts`: 0/0 não altera pixels, limites 0-255, brilho e contraste monotônicos, alfa preservado.
