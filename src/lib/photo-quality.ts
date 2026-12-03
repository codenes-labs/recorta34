// Regras de qualidade da foto (puras, sem DOM). A detecção do rosto fica em face-analyzer.ts.

export type Point = { x: number; y: number };
export type Box = { x: number; y: number; width: number; height: number };

/** Valores normalizados (0..1) da imagem analisada. */
export type FaceAnalysis = {
  box: Box;
  eyes: [Point, Point];
  nose: Point;
  leftLuma: number;
  rightLuma: number;
};

export type QualityWarning = {
  code: "no-face" | "not-frontal" | "uneven-light";
  message: string;
};

export const LIMITS = {
  /** Deslocamento do nariz em relação ao meio dos olhos, em distâncias entre os olhos. */
  maxNoseOffset: 0.2,
  /** Diferença máxima de luminância (0..1) entre os dois lados do rosto. */
  maxLumaDifference: 0.15,
  /** A caixa do detector cobre sobrancelhas até o queixo; a cabeça com cabelo é maior. */
  headToFaceBox: 1.3,
} as const;

export function noseOffsetRatio(eyes: [Point, Point], nose: Point) {
  const distance = Math.abs(eyes[1].x - eyes[0].x);
  if (distance === 0) return Infinity;
  return Math.abs(nose.x - (eyes[0].x + eyes[1].x) / 2) / distance;
}

/** Luminância média (0..1) da metade esquerda e direita da caixa do rosto. */
export function luminanceBalance(data: Uint8ClampedArray, width: number, height: number, box: Box) {
  const x0 = Math.max(0, Math.floor(box.x * width));
  const x1 = Math.min(width, Math.ceil((box.x + box.width) * width));
  const y0 = Math.max(0, Math.floor(box.y * height));
  const y1 = Math.min(height, Math.ceil((box.y + box.height) * height));
  const middle = Math.floor((x0 + x1) / 2);
  const sums = { left: 0, right: 0 };
  const counts = { left: 0, right: 0 };
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4;
      const luma = (0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!) / 255;
      const side = x < middle ? "left" : "right";
      sums[side] += luma;
      counts[side] += 1;
    }
  return {
    left: counts.left ? sums.left / counts.left : 0,
    right: counts.right ? sums.right / counts.right : 0,
  };
}

export function evaluateQuality(analysis: FaceAnalysis | null): QualityWarning[] {
  if (!analysis)
    return [
      {
        code: "no-face",
        message: "Não encontramos um rosto na foto. Use uma foto de frente, com o rosto visível.",
      },
    ];
  const warnings: QualityWarning[] = [];
  if (noseOffsetRatio(analysis.eyes, analysis.nose) > LIMITS.maxNoseOffset)
    warnings.push({
      code: "not-frontal",
      message: "O rosto parece não estar de frente para a câmera.",
    });
  if (Math.abs(analysis.leftLuma - analysis.rightLuma) > LIMITS.maxLumaDifference)
    warnings.push({
      code: "uneven-light",
      message: "A iluminação parece desigual: um lado do rosto está mais escuro que o outro.",
    });
  return warnings;
}

/** Estimativa da altura da cabeça (com cabelo) em mm, dada a altura da foto em mm. */
export function headHeightMm(box: Box, photoHeightMm: number) {
  return box.height * LIMITS.headToFaceBox * photoHeightMm;
}

/** Compara a cabeça estimada com o ideal (21 mm em 40 mm de altura, 52,5%). */
export function headSizeHint(
  headMm: number,
  photoHeightMm: number,
): "ok" | "too-large" | "too-small" {
  const ratio = headMm / ((21 / 40) * photoHeightMm);
  if (ratio > 1.25) return "too-large";
  if (ratio < 0.75) return "too-small";
  return "ok";
}
