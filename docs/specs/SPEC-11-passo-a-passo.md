# SPEC-11 Passo a passo

Status: implementada (verificação visual no navegador pendente).

Substitui a tela única por 4 passos. O botão de baixar só aparece no último, depois de todas as etapas.

## Passos

1. **Foto:** enviar a foto e ver a análise de qualidade (rosto de frente, luz equilibrada). Avisos são informativos; a pessoa pode trocar a foto ou seguir.
2. **Folha:** papel (A4 ou 10x15), tamanhos, quantidade por tamanho e linhas de corte.
3. **Recorte:** um recorte por tamanho, zoom, girar, brilho, contraste, espelhar e medidas na moldura.
4. **Baixar:** resumo curto da folha, prévia com marca d'água e zoom por clique (SPEC-12) e botão "Baixar PDF para impressão".

## Regras

- No passo 4, ao lado de "Voltar", há "Nova foto": limpa a foto, os recortes e os ajustes e volta ao passo 1, mantendo papel, tamanhos e quantidades.
- O passo 1 tem, ao lado da análise da foto, o botão "Melhorar com IA" (desabilitado, "em breve"; SPEC-08). Fica no passo 1 porque o retoque altera a foto (fundo, luz, enquadramento) e precisa vir antes do recorte.

- A prévia da folha fica sempre ao lado (abaixo no celular) e atualiza em tempo real. Em todos os passos ela tem marca d'água; no passo 4 também tem zoom por clique (SPEC-12).
- Botões "Voltar" e "Continuar". "Continuar" no passo 1 só habilita com a foto enviada.
- Os rótulos dos passos no topo são clicáveis; sem foto, só o passo 1 está disponível.
- Dados escolhidos (tamanhos, quantidades, recortes, ajustes) são mantidos ao voltar.
- Nada trava o download além de ter chegado ao último passo: o checklist "Sem sombra no rosto" / "Iluminação uniforme" foi removido (SPEC-07). A análise vira dicas no passo 1.
- Trocar a foto volta ao passo 1 com os ajustes reiniciados.

## Aceite

- Sem foto, só o passo 1 funciona; com foto, é possível navegar entre os passos.
- O botão de baixar não existe nos passos 1 a 3.
- Voltar do passo 3 para o 2 e avançar de novo preserva os recortes.

## Testes

`src/lib/steps.test.ts`: passos disponíveis com e sem foto, avançar e voltar com limites.
