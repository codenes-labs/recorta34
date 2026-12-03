# SPEC-05 Papel 10x15 e linhas de corte

Status: implementada (verificação visual no navegador pendente).

## Regras

- Seletor de papel: A4 (padrão) e foto 10 × 15 cm (100 × 150 mm).
- No papel 10x15: margem de 5 mm, espaçamento de 2 mm, somente tamanho 3x4; "Preencher folha" resulta em 8 fotos (também é o máximo). As fotos são giradas 90° para caber em 2 colunas × 4 linhas. O A4 nunca gira fotos.
- Trocar para 10x15 fixa o tamanho em 3x4 e a quantidade em "Preencher folha" (8); voltar ao A4 restaura a seleção anterior.
- Opção "Linhas de corte" (desligada por padrão): linhas finas (0,1 mm, cinza) ao redor de cada foto no PDF e na prévia.
- O aviso de escala 100% continua visível.

- Também no 10x15 a impressão começa no topo (margem de 5 mm).

## Aceite

- 10x15 gera um PDF de 100 × 150 mm com 8 fotos 3x4 dentro das margens.
- Com linhas de corte ligadas, cada foto tem contorno no PDF; desligadas, nenhuma linha.

## Testes

`src/lib/print-layout.test.ts` (10x15 = 8 fotos, 2×4, rotacionadas, margens) e teste da lista de linhas de corte.
