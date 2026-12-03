# SPEC-09 Pagamento por Pix

Status: rascunho (não implementar nesta fase).

## Regras

- Gratuito: recorte, folha A4 e PDF, com anúncio discreto (SPEC-10).
- Pago por operação: retoque com IA sem marca d'água, entre R$ 4,90 e R$ 6,90, via Pix. Referências: concorrentes a R$ 9,99 e R$ 16,12.
- Pix de apoio opcional (doação).
- Fluxo: prévia grátis com marca d'água → pagamento por Pix (ex.: Asaas) → confirmação por webhook → liberação do arquivo limpo.
- Antes de fixar o preço, calcular o custo real por foto somando as chamadas de API (SPEC-08).
- Segredos do provedor de pagamento só no Worker.

## Pontos em aberto

Provedor (Asaas), preço final, expiração do pagamento e do arquivo, reembolso.
