# SPEC-07 Medidas, avisos de qualidade e checklist

Status: implementada (verificação visual no navegador pendente).

## Regras

- Medidas sobrepostas na moldura do recorte (CropGuides: largura, altura e guia da cabeça), com as medidas detectadas numa legenda abaixo, a partir do recorte final (largura do rosto e altura da cabeça vêm da detecção rodada sobre o próprio recorte; a altura da cabeça é estimada como 1,3 × a caixa do rosto): largura e altura do tamanho (ex.: 30 mm e 40 mm), guia da altura da cabeça (cerca de 21 mm em 40 mm, 52,5% da altura) e largura do rosto quando detectada.
- Análise no navegador (MediaPipe FaceDetector, carregado sob demanda; wasm copiado de node_modules para `public/mediapipe/wasm` por `scripts/copy-mediapipe.mjs` e modelo `blaze_face_short_range.tflite` em `public/mediapipe`, tudo do mesmo domínio): rosto frontal, altura da cabeça e equilíbrio de luz entre o lado esquerdo e o direito do rosto.
- Avisos: rosto não frontal; iluminação desigual; rosto não encontrado. Os avisos aparecem no passo "Foto" (SPEC-11) e a pessoa pode trocar a imagem (botão "Trocar imagem" do passo) ou seguir.
- Se a análise não carregar ou falhar, o fluxo segue sem avisos.
- O checklist de confirmação foi removido (SPEC-11): a análise vira avisos e dicas informativos no passo 1, sem travar o download.
- Nenhuma imagem sai do aparelho; somente os arquivos do modelo são baixados.

## Aceite

Foto com um lado escuro mostra aviso de luz; foto de perfil mostra aviso de rosto não frontal; sem rosto, aviso correspondente.

## Testes

`src/lib/photo-quality.test.ts` com analisador falso: limiares de luz e frontalidade, lista de avisos, altura da cabeça em mm.
