# SPEC-09 Apoio por Pix (doação)

Status: implementado; chave Pix (aleatória) configurada em `src/lib/donate.ts`. Cidade: Limoeiro Norte (o campo aceita até 15 caracteres, sem acento). Crédito: "Feito com ♥ por Codenes", com link para https://codenes.com.br (o site mostra quem fez).

Substitui a ideia de cobrar por operação. O produto continua gratuito e a pessoa apoia se quiser.

## Regras

- O botão "Apoiar com Pix" abre um diálogo com o Pix copia e cola (botão copiar) e QR Code, sem cadastro.
- Depois do download do PDF, um cartão discreto, só com o botão "Apoiar com Pix" (sem "Agora não"): "Gostou? Apoie o projeto com um Pix", que abre esse diálogo.
- Nenhum recurso fica bloqueado por pagamento. Sem backend, sem webhook e sem dados de pagantes.
- QR e chave são estáticos (gerados uma vez e guardados em `public/` ou em constante), sem chamada a serviço externo em tempo de execução.
- O anúncio (SPEC-10) e a doação não competem pelo mesmo espaço: anúncio fora do fluxo principal, doação só no pós-PDF.

O convite de apoio aparece só depois do download do PDF, no cartão do passo 4. O rodapé não tem link de apoio, só o crédito, e fica igual em todos os passos.

## Valor da doação

O diálogo tem os valores R$ 5, R$ 10 e R$ 20, "Outro valor" (campo de 1 a 10.000, aceita vírgula ou ponto) e "Qualquer valor" (padrão: sem valor, a pessoa escolhe no banco). O QR e o copia e cola são regerados com o valor (campo 54 do BR Code) e o CRC refeito; valor inválido desabilita o botão de copiar e mostra o aviso. `parseAmount` e `buildPixPayload` com valor têm testes em `src/lib/donate.test.ts`.

Alternativa avaliada e descartada: LivePix e plataformas semelhantes. Exigiriam conta, cobram taxa e, para gerar cobrança por API, um backend com credenciais (o produto é sem backend). O Pix estático não depende de terceiros.

## Como ligar

Preencher `DONATE` em `src/lib/donate.ts`: `pixKey` (chave aleatória), `receiverName` (nome do titular como o banco mostra), `city` e `creditUrl` (site da Codenes). Com `pixKey` ou `receiverName` vazios, nenhum bloco de apoio aparece; o crédito "Feito com ♥ por Codenes" (link para o site) aparece sempre no rodapé. O QR e o copia e cola são gerados no navegador (BR Code estático, sem valor, CRC16 testado em `src/lib/donate.test.ts`). O diálogo avisa o nome do titular que a pessoa verá ao confirmar (não cita o banco).

## Pontos em aberto

- Preencher a chave Pix e o nome do titular (conta no CPF do autor; considerar conta PJ).
- Como cobrir o custo do retoque com IA (SPEC-08) sem cobrar por foto: cota diária gratuita por pessoa, ou deixar a IA para depois de conhecer o custo real.
