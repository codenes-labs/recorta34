# SPEC-04 Multi-tamanho na folha A4

Status: implementada (verificação visual no navegador pendente).

Substitui o seletor de tamanho único da SPEC-02. A pessoa marca um ou mais tamanhos (3x4, 4x6, 5x7 cm) e todos entram na mesma folha A4.

## Regras

- Tamanhos em caixas de marcar. 3x4 vem marcado. Ao menos um tamanho fica sempre marcado (a última caixa não desmarca).
- Cada tamanho marcado tem sua quantidade: 1, 2, 4, 6, 8, 12, 15, 20 ou "Preencher folha". O padrão de cada tamanho é "Preencher folha".
- Papel A4 (210 × 297 mm), margem de 10 mm, espaçamento de 2 mm, sem sobreposição.
- Encaixe agrupado por tamanho: cada tamanho forma uma faixa de linhas; as faixas ficam empilhadas na ordem 3x4, 4x6, 5x7. Cada faixa é centralizada na horizontal. A impressão começa sempre no topo da folha (margem superior de 10 mm), nunca no meio: sobra de espaço fica embaixo.
- Contagens fixas são alocadas primeiro. Tamanhos em "Preencher folha" dividem a altura restante em linhas inteiras, em rodízio, começando pelo primeiro tamanho em "Preencher folha".
- Um único tamanho em "Preencher folha" mantém a SPEC-02: 36 fotos 3x4, 16 fotos 4x6, 9 fotos 5x7.
- Quantidades que não cabem na altura restante ficam desabilitadas.
- Um recorte por tamanho marcado: o editor mostra uma aba de recorte por tamanho, cada uma com o `aspect` do tamanho. Rotação é global.
- A prévia mostra o total de fotos de cada tamanho e o total geral.
- O PDF usa o recorte de cada tamanho nas posições calculadas.

## Aceite

- Marcar 3x4 e 5x7 mostra duas abas de recorte e as fotos agrupadas por tamanho na prévia, sem sobreposição e dentro das margens.
- Tentar desmarcar o único tamanho marcado não faz nada.
- A soma de alturas das faixas nunca passa de 277 mm.

## Testes

`src/lib/print-layout.test.ts`: sem sobreposição, margens, 36/16/9 preservados, mistura de tamanhos, rodízio do "Preencher", capacidade restante, erro quando não cabe.
