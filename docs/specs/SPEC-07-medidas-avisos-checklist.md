# SPEC-07 Medidas, avisos de qualidade e checklist

Status: implementada (verificação visual no navegador pendente).

## Regras

- Medidas sobrepostas na prévia do recorte final (largura do rosto e altura da cabeça vêm da detecção rodada sobre o próprio recorte; a altura da cabeça é estimada como 1,3 × a caixa do rosto): largura e altura do tamanho (ex.: 30 mm e 40 mm), guia da altura da cabeça (cerca de 21 mm em 40 mm, 52,5% da altura) e largura do rosto quando detectada.
- Análise no navegador (MediaPipe FaceDetector, carregado sob demanda; wasm copiado de node_modules para `public/mediapipe/wasm` por `scripts/copy-mediapipe.mjs` e modelo `blaze_face_short_range.tflite` em `public/mediapipe`, tudo do mesmo domínio): rosto frontal, altura da cabeça e equilíbrio de luz entre o lado esquerdo e o direito do rosto.
- Avisos: rosto não frontal; iluminação desigual; rosto não encontrado. A pessoa escolhe "Trocar foto" ou "Continuar mesmo assim".
- Se a análise não carregar ou falhar, o fluxo segue sem avisos.
- Checklist de confirmação antes de baixar: "Sem sombra no rosto" e "Iluminação uniforme". O botão de PDF só habilita com os dois marcados.
- Nenhuma imagem sai do aparelho; somente os arquivos do modelo são baixados.

## Aceite

Foto com um lado escuro mostra aviso de luz; foto de perfil mostra aviso de rosto não frontal; sem rosto, aviso correspondente; PDF desabilitado até o checklist.

## Testes

`src/lib/photo-quality.test.ts` com analisador falso: limiares de luz e frontalidade, lista de avisos, altura da cabeça em mm.
