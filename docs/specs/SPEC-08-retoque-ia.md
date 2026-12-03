# SPEC-08 Retoque com IA

Status: rascunho (não implementar nesta fase).

Gera uma versão retocada da mesma foto, pronta para documento, sem alterar as feições.

## Exceção de privacidade

Único ponto em que a foto sai do aparelho. Exige consentimento explícito e claro antes do envio, só ocorre quando a pessoa pede o retoque, a foto é apagada do servidor após a entrega e a política de privacidade (LGPD) descreve isso. O fluxo gratuito continua 100% local.

## O que a IA faz

- Fundo removido e substituído por branco puro e uniforme.
- Luz do rosto equilibrada, sem sombras laterais.
- Pele levemente suavizada, preservando textura.
- Nitidez e brilho levemente ajustados.
- Enquadramento 3:4, cabeça centralizada, ombros visíveis, folga acima do cabelo, cabeça com cerca de 21 de 40 mm.
- Não alterar rosto, olhos, boca, cabelo, cor de pele nem identidade.

## Pipeline recomendado (servidor, nesta ordem)

1. Remoção de fundo e fundo branco (ex.: Photoroom).
2. Correção de luz e nitidez.
3. Retoque facial leve (ex.: modelo do fal.ai; conferir preço).
4. Recorte final 3:4 com a cabeça centralizada.

Alternativa: um modelo generativo de edição com o prompt base abaixo; mais simples, porém menos previsível e arriscado para foto de documento. Começar pelo encadeamento e testar com várias fotos.

## Prompt base

```
Edite esta foto para documento de identificação (3x4).
Remova o fundo e substitua por branco puro e uniforme.
Equalize a iluminação do rosto, removendo sombras laterais.
Faça um retoque de pele leve e natural, preservando textura.
Aumente levemente a nitidez.
Centralize a cabeça e mantenha os ombros visíveis, com folga acima do cabelo.
NÃO altere os traços do rosto, olhos, boca, cabelo, cor de pele ou expressão.
O resultado deve parecer a mesma pessoa, apenas fotografada em estúdio.
```

## Onde fica na interface

No passo "Foto" (SPEC-11), junto à análise de qualidade: se a análise encontrar luz desigual ou outro problema, o botão "Melhorar com IA" oferece o retoque. O resultado substitui a foto antes dos passos de folha e recorte. Até a implementação, o botão aparece desabilitado com a marca "em breve".

## Integração

- Chaves da API em secrets do Worker; nunca no front nem no repositório.
- Rota no Worker recebe a imagem, executa as etapas e devolve o resultado.
- Sem cobrança por foto (SPEC-09): o resultado é entregue sem marca d'água, dentro de uma cota gratuita.
- Limite de prévias grátis por pessoa (IP ou sessão), pois cada chamada tem custo.
- Não guardar fotos além do necessário.

## Pontos em aberto

Provedor e custo por foto; limite de prévias; política de retenção. Como o produto não cobra por foto (SPEC-09), definir uma cota diária gratuita por pessoa para controlar o custo.
