# SPEC-02 Tamanhos de foto e "Preencher folha"

Status: concluída. O seletor de tamanho único foi substituído pela seleção múltipla da SPEC-04.

## Regras

- Tamanhos: 3x4 cm (padrão), 4x6 cm e 5x7 cm, definidos em `PHOTO_SIZES` em milímetros.
- Quantidades: 1, 2, 4, 6, 8, 12, 15, 20 e "Preencher folha" (padrão).
- "Preencher folha" usa a capacidade da grade A4: 36 fotos 3x4, 16 fotos 4x6, 9 fotos 5x7.
- Quantidades que não cabem na folha para o tamanho escolhido são recusadas.
- O recorte segue a proporção do tamanho escolhido.

## Aceite

Trocar o tamanho atualiza o recorte e a prévia; o PDF tem a quantidade escolhida nas medidas do tamanho.

## Testes

`src/lib/photo-print.test.ts`.

Nota (SPEC-04): a grade é centralizada só na horizontal; na vertical começa no topo, na margem.
