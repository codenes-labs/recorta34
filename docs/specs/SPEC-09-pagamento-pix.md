# SPEC-09 Apoio por Pix (doação)

Status: implementado; chave Pix (aleatória, InfinitePay) configurada em `src/lib/donate.ts`. Cidade: Limoeiro Norte (o campo aceita até 15 caracteres, sem acento). Crédito: "Feito com ♥ por Codenes", com link para https://codenes.com.br (o site mostra quem fez).

Substitui a ideia de cobrar por operação. O produto continua gratuito e a pessoa apoia se quiser.

## Regras

- Rodapé com "Apoie o projeto": Pix copia e cola (botão "Copiar chave") e QR Code. Sem valor fixo e sem cadastro.
- Depois do download do PDF, um cartão discreto, só com o botão "Apoiar com Pix" (sem "Agora não"): "Gostou? Apoie o projeto com um Pix", que leva ao mesmo bloco do rodapé.
- Nenhum recurso fica bloqueado por pagamento. Sem backend, sem webhook e sem dados de pagantes.
- QR e chave são estáticos (gerados uma vez e guardados em `public/` ou em constante), sem chamada a serviço externo em tempo de execução.
- O anúncio (SPEC-10) e a doação não competem pelo mesmo espaço: anúncio fora do fluxo principal, doação no rodapé e pós-PDF.

Para não repetir o convite, o link "Apoiar com Pix" do rodapé só aparece no passo 4 (Baixar), e fica oculto depois do download, quando o cartão pós-download aparece. Nos passos 1 a 3 o rodapé mostra só o crédito.

## Como ligar

Preencher `DONATE` em `src/lib/donate.ts`: `pixKey` (chave aleatória), `receiverName` (nome do titular como o banco mostra), `city` e `creditUrl` (site da Codenes). Com `pixKey` ou `receiverName` vazios, nenhum bloco de apoio aparece; o crédito "Feito com ♥ por Codenes" (link para o site) aparece sempre no rodapé. O QR e o copia e cola são gerados no navegador (BR Code estático, sem valor, CRC16 testado em `src/lib/donate.test.ts`). O diálogo avisa o nome e o banco que a pessoa verá ao pagar (InfinitePay).

## Pontos em aberto

- Preencher a chave Pix e o nome do titular (a conta é InfinitePay, no CPF do autor; considerar conta PJ).
- Como cobrir o custo do retoque com IA (SPEC-08) sem cobrar por foto: cota diária gratuita por pessoa, ou deixar a IA para depois de conhecer o custo real.
