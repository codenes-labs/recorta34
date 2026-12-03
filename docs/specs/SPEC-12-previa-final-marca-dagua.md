# SPEC-12 Prévia final com marca d'água

Status: implementada (verificação visual no navegador pendente).

Toda prévia da folha mostra a marca d'água "recorta34"; no passo "Baixar" (SPEC-11) a pessoa também pode ampliar a folha para ver como o PDF vai ficar.

## Regras

- No passo 4 a prévia da folha fica ao lado (abaixo no celular), com as mesmas posições, recortes e ajustes do PDF. Não há diálogo nem botão de "ver prévia".
- Clicar na folha amplia (2,5×) no próprio lugar, centrando no ponto clicado, e clicar de novo volta ao tamanho anterior. No tamanho normal a folha aparece inteira, sem barra de rolagem; ampliada, ela rola dentro do painel (arrastar ou roda do mouse) com a barra de rolagem oculta. A área da prévia tem altura fixa (a da folha no tamanho normal): ampliar não muda o tamanho da tela. Também funciona por teclado (Enter/Espaço). O cursor vira lupa de mais ou de menos e uma linha abaixo explica o clique.
- A prévia mostra a marca d'água "recorta34" repetida na diagonal, em baixa opacidade. Ela existe só na prévia: o PDF baixado sai **sem** marca d'água (o produto é gratuito; ver SPEC-09).
- A marca d'água é apenas visual (camada sobre a prévia, sem alterar as imagens); não impede de fazer captura de tela, e não pretende impedir.
- Toda prévia de impressão do app tem a marca d'água, em todos os passos. O zoom por clique existe só no passo 4.

## Texto do passo 4

Resumo curto: chips com papel, total de fotos por tamanho e linhas de corte, uma frase ("a marca d'água aparece só na prévia ao lado; o PDF sai sem ela") e o botão de baixar.

## Baixar no celular (compartilhar)

- Se o aparelho é de toque (`pointer: coarse`: celular ou tablet) e aceita compartilhar arquivos (`navigator.canShare` com PDF), o botão do passo 4 só prepara o PDF e aparece "Compartilhar ou salvar PDF", que abre a folha nativa (WhatsApp, Arquivos, Drive…); há também o link "Salvar PDF no aparelho". O compartilhamento fica num segundo toque porque o navegador exige um toque direto, e gerar o PDF leva tempo.
- Em telas de computador (mouse), mesmo que o navegador aceite compartilhar, nada muda: o PDF é baixado direto e o botão de compartilhar não aparece.
- Nada é enviado por nós: o arquivo só vai ao app que a pessoa escolher. Um PWA não foi adotado: não resolve o salvamento e o compartilhamento já funciona na página.
- Lógica em `src/lib/share-pdf.ts` (testada com `navigator` simulado).

## Aceite

- A prévia do passo 4 mostra a marca d'água; clicar amplia e clicar de novo volta, sem perder nada.
- O PDF baixado não contém a marca d'água.

## Testes

O comportamento é de interface (clique para ampliar e voltar); a marca d'água não altera as imagens nem o PDF, que usa `photo-print.ts` sem ela.
