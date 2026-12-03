import { type Adjustments, NO_ADJUSTMENTS, applyAdjustments } from "./photo-adjust";
import {
  type Paper,
  type PhotoSize,
  type PhotoSizeId,
  type Placement,
  DEFAULT_SIZE,
  cutLineRects,
} from "./print-layout";

export type CropPixels = { x: number; y: number; width: number; height: number };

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
  adjustments: Pick<Adjustments, "brightness" | "contrast"> = NO_ADJUSTMENTS,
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
  if (adjustments.brightness !== 0 || adjustments.contrast !== 0) {
    const pixels = outputContext.getImageData(0, 0, output.width, output.height);
    applyAdjustments(pixels.data, adjustments);
    outputContext.putImageData(pixels, 0, 0);
  }
  return output.toDataURL("image/png");
}

export async function mirrorImage(source: string, axis: "x" | "y"): Promise<string> {
  const image = await loadImage(source);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Seu navegador não conseguiu preparar a foto.");
  if (axis === "x") {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  } else {
    context.translate(0, canvas.height);
    context.scale(1, -1);
  }
  context.drawImage(image, 0, 0);
  return canvas.toDataURL("image/png");
}

async function rotatePhotoQuarter(source: string): Promise<string> {
  const image = await loadImage(source);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalHeight;
  canvas.height = image.naturalWidth;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Seu navegador não conseguiu preparar a foto.");
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(Math.PI / 2);
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  return canvas.toDataURL("image/png");
}

/** Monta o PDF em milímetros e devolve o arquivo (nada é baixado nem enviado). */
export async function buildPhotoPdf(
  photos: Partial<Record<PhotoSizeId, string>>,
  placements: Placement[],
  paper: Paper,
  options: { cutLines?: boolean } = {},
): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [paper.width, paper.height],
    compress: true,
  });
  const rotatedPhotos: Partial<Record<PhotoSizeId, string>> = {};
  for (const placement of placements) {
    const upright = photos[placement.sizeId];
    if (!upright) throw new Error("Falta o recorte de um dos tamanhos.");
    let photo = upright;
    if (placement.rotated) {
      rotatedPhotos[placement.sizeId] ??= await rotatePhotoQuarter(upright);
      photo = rotatedPhotos[placement.sizeId]!;
    }
    pdf.addImage(
      photo,
      "PNG",
      placement.x,
      placement.y,
      placement.width,
      placement.height,
      `${placement.sizeId}${placement.rotated ? "-r" : ""}`,
      "FAST",
    );
  }
  if (options.cutLines) {
    pdf.setDrawColor(120);
    pdf.setLineWidth(0.1);
    for (const rect of cutLineRects(placements)) pdf.rect(rect.x, rect.y, rect.width, rect.height);
  }
  return pdf.output("blob");
}

/** Baixa o arquivo com link no corpo da página; se o navegador bloquear, abre numa aba. */
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Navegadores que ignoram `download` (alguns visualizadores embutidos): abre o PDF.
  if (typeof link.download === "undefined") window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
