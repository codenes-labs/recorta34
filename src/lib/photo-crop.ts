// Geometria de recorte pura (sem DOM): usada quando um tamanho ainda não foi ajustado à mão.
import type { CropPixels } from "./photo-print";

export function rotatedSize(width: number, height: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;
  return {
    width: Math.round(Math.abs(Math.cos(radians) * width) + Math.abs(Math.sin(radians) * height)),
    height: Math.round(Math.abs(Math.sin(radians) * width) + Math.abs(Math.cos(radians) * height)),
  };
}

/** Maior retângulo centralizado com a proporção pedida (largura / altura). */
export function centeredCrop(size: { width: number; height: number }, aspect: number): CropPixels {
  const width = Math.min(size.width, size.height * aspect);
  const height = width / aspect;
  return {
    x: (size.width - width) / 2,
    y: (size.height - height) / 2,
    width,
    height,
  };
}
