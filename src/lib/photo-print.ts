export const PHOTO_COUNTS = [1, 2, 4, 6, 8, 12, 15, 20] as const;
export const DEFAULT_COUNT = 6;
export const PRINT = { width: 30, height: 40, margin: 10, gap: 2, paperWidth: 210, paperHeight: 297, pixelWidth: 600, pixelHeight: 800 } as const;
export type CropPixels = { x: number; y: number; width: number; height: number };

export function photoPositions(count: number) {
  if (!PHOTO_COUNTS.some((value) => value === count)) throw new Error('Quantidade de fotos inválida.');
  const columns = Math.floor((PRINT.paperWidth - 2 * PRINT.margin + PRINT.gap) / (PRINT.width + PRINT.gap));
  return Array.from({ length: count }, (_, i) => ({ x: PRINT.margin + (i % columns) * (PRINT.width + PRINT.gap), y: PRINT.margin + Math.floor(i / columns) * (PRINT.height + PRINT.gap), width: PRINT.width, height: PRINT.height }));
}

export function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Não foi possível abrir essa imagem. Tente outro arquivo.'));
    image.src = source;
  });
}

export async function cropPhoto(source: string, crop: CropPixels, rotation: number): Promise<string> {
  const image = await loadImage(source);
  const radians = rotation * Math.PI / 180;
  const rotated = document.createElement('canvas');
  rotated.width = Math.round(Math.abs(Math.cos(radians) * image.naturalWidth) + Math.abs(Math.sin(radians) * image.naturalHeight));
  rotated.height = Math.round(Math.abs(Math.sin(radians) * image.naturalWidth) + Math.abs(Math.cos(radians) * image.naturalHeight));
  const context = rotated.getContext('2d');
  if (!context) throw new Error('Seu navegador não conseguiu preparar a foto.');
  context.translate(rotated.width / 2, rotated.height / 2);
  context.rotate(radians);
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  const output = document.createElement('canvas');
  output.width = PRINT.pixelWidth;
  output.height = PRINT.pixelHeight;
  const outputContext = output.getContext('2d');
  if (!outputContext) throw new Error('Seu navegador não conseguiu preparar a foto.');
  outputContext.imageSmoothingEnabled = true;
  outputContext.imageSmoothingQuality = 'high';
  outputContext.drawImage(rotated, crop.x, crop.y, crop.width, crop.height, 0, 0, output.width, output.height);
  return output.toDataURL('image/png');
}

export async function downloadPhotoPdf(photo: string, count: number) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  for (const position of photoPositions(count)) pdf.addImage(photo, 'PNG', position.x, position.y, position.width, position.height, 'photo', 'FAST');
  pdf.save('foto-3x4.pdf');
}
