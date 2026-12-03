// Ajustes de imagem puros (sem DOM): aplicados por pixel para não depender de ctx.filter.

export type Adjustments = { brightness: number; contrast: number; flip: boolean };
export const NO_ADJUSTMENTS: Adjustments = { brightness: 0, contrast: 0, flip: false };

const clamp = (value: number) => (value < 0 ? 0 : value > 255 ? 255 : value);

/** Altera RGBA in-place. Brilho e contraste em -100..100. */
export function applyAdjustments(
  data: Uint8ClampedArray,
  { brightness, contrast }: Pick<Adjustments, "brightness" | "contrast">,
) {
  if (brightness === 0 && contrast === 0) return;
  // Mesma matemática do filtro CSS (brilho multiplica, contraste gira em torno do cinza médio),
  // para que a prévia ao vivo e o PDF fiquem iguais.
  const gain = 1 + brightness / 100;
  const spread = 1 + contrast / 100;
  for (let i = 0; i < data.length; i += 4) {
    for (let channel = 0; channel < 3; channel++) {
      const value = data[i + channel]!;
      data[i + channel] = clamp((value * gain - 127.5) * spread + 127.5);
    }
  }
}

export function cssFilter({ brightness, contrast }: Pick<Adjustments, "brightness" | "contrast">) {
  return `brightness(${1 + brightness / 100}) contrast(${1 + contrast / 100})`;
}

/** Eixo da imagem original a espelhar para inverter a imagem vista após a rotação. */
export function flipAxis(rotation: number): "x" | "y" {
  return rotation % 180 === 0 ? "x" : "y";
}
