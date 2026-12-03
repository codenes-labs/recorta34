export const PHOTO_COUNTS = [1, 2, 4, 6, 8, 12, 15, 20] as const;
export const FILL_SHEET = "fill" as const;
export type PhotoCount = number | typeof FILL_SHEET;
export const DEFAULT_COUNT: PhotoCount = FILL_SHEET;
export const PHOTO_SIZES = [
  { id: "3x4", label: "3x4 cm", width: 30, height: 40, pixelWidth: 600, pixelHeight: 800 },
  { id: "4x6", label: "4x6 cm", width: 40, height: 60, pixelWidth: 800, pixelHeight: 1200 },
  { id: "5x7", label: "5x7 cm", width: 50, height: 70, pixelWidth: 750, pixelHeight: 1050 },
] as const;
export type PhotoSize = (typeof PHOTO_SIZES)[number];
export const DEFAULT_SIZE: PhotoSize = PHOTO_SIZES[0];
export const PRINT = {
  width: 30,
  height: 40,
  margin: 10,
  gap: 2,
  paperWidth: 210,
  paperHeight: 297,
  pixelWidth: 600,
  pixelHeight: 800,
} as const;
export type CropPixels = { x: number; y: number; width: number; height: number };

export function sheetGrid(size: Pick<PhotoSize, "width" | "height"> = DEFAULT_SIZE) {
  const columns = Math.floor(
    (PRINT.paperWidth - 2 * PRINT.margin + PRINT.gap) / (size.width + PRINT.gap),
  );
  const rows = Math.floor(
    (PRINT.paperHeight - 2 * PRINT.margin + PRINT.gap) / (size.height + PRINT.gap),
  );
  return { columns, rows, capacity: columns * rows };
}

export function resolveCount(
  count: PhotoCount,
  size: Pick<PhotoSize, "width" | "height"> = DEFAULT_SIZE,
) {
  return count === FILL_SHEET ? sheetGrid(size).capacity : count;
}

export function photoPositions(
  count: PhotoCount,
  size: Pick<PhotoSize, "width" | "height"> = DEFAULT_SIZE,
) {
  const { columns, rows, capacity } = sheetGrid(size);
  const total = resolveCount(count, size);
  if (count !== FILL_SHEET && !PHOTO_COUNTS.some((value) => value === count))
    throw new Error("Quantidade de fotos inválida.");
  if (total > capacity) throw new Error("Essa quantidade não cabe na folha.");
  const offsetX =
    PRINT.margin +
    (PRINT.paperWidth - 2 * PRINT.margin - (columns * size.width + (columns - 1) * PRINT.gap)) / 2;
  const offsetY =
    PRINT.margin +
    (PRINT.paperHeight - 2 * PRINT.margin - (rows * size.height + (rows - 1) * PRINT.gap)) / 2;
  return Array.from({ length: total }, (_, i) => ({
    x: offsetX + (i % columns) * (size.width + PRINT.gap),
    y: offsetY + Math.floor(i / columns) * (size.height + PRINT.gap),
    width: size.width,
    height: size.height,
  }));
}

export function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("Não foi possível abrir essa imagem. Tente outro arquivo."));
    image.src = source;
  });
}

export async function cropPhoto(
  source: string,
  crop: CropPixels,
  rotation: number,
  size: PhotoSize = DEFAULT_SIZE,
): Promise<string> {
  const image = await loadImage(source);
  const radians = (rotation * Math.PI) / 180;
  const rotated = document.createElement("canvas");
  rotated.width = Math.round(
    Math.abs(Math.cos(radians) * image.naturalWidth) +
      Math.abs(Math.sin(radians) * image.naturalHeight),
  );
  rotated.height = Math.round(
    Math.abs(Math.sin(radians) * image.naturalWidth) +
      Math.abs(Math.cos(radians) * image.naturalHeight),
  );
  const context = rotated.getContext("2d");
  if (!context) throw new Error("Seu navegador não conseguiu preparar a foto.");
  context.translate(rotated.width / 2, rotated.height / 2);
  context.rotate(radians);
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  const output = document.createElement("canvas");
  output.width = size.pixelWidth;
  output.height = size.pixelHeight;
  const outputContext = output.getContext("2d");
  if (!outputContext) throw new Error("Seu navegador não conseguiu preparar a foto.");
  outputContext.imageSmoothingEnabled = true;
  outputContext.imageSmoothingQuality = "high";
  outputContext.drawImage(
    rotated,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    output.width,
    output.height,
  );
  return output.toDataURL("image/png");
}

export async function downloadPhotoPdf(
  photo: string,
  count: PhotoCount,
  size: PhotoSize = DEFAULT_SIZE,
) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  for (const position of photoPositions(count, size))
    pdf.addImage(
      photo,
      "PNG",
      position.x,
      position.y,
      position.width,
      position.height,
      "photo",
      "FAST",
    );
  pdf.save("foto-3x4.pdf");
}
