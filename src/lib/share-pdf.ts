/** Parte do `navigator` usada para compartilhar; injetável nos testes. */
export type ShareNavigator = {
  share?: (data: { files: File[]; title?: string }) => Promise<void>;
  canShare?: (data: { files: File[] }) => boolean;
};

export const PDF_FILENAME = "fotos-recorta34.pdf";

function pdfFile(blob: Blob, filename: string) {
  return new File([blob], filename, { type: "application/pdf" });
}

/** Verdadeiro quando o aparelho aceita compartilhar arquivos PDF (celulares em geral). */
export function canSharePdf(nav: ShareNavigator): boolean {
  if (typeof nav.share !== "function" || typeof nav.canShare !== "function") return false;
  try {
    return nav.canShare({
      files: [pdfFile(new Blob([], { type: "application/pdf" }), PDF_FILENAME)],
    });
  } catch {
    return false;
  }
}

/**
 * Abre a folha de compartilhar do aparelho (WhatsApp, Arquivos, Drive…) com o PDF.
 * Tudo local: o arquivo só vai para o app que a pessoa escolher.
 */
export async function sharePdf(
  blob: Blob,
  filename: string,
  nav: ShareNavigator,
): Promise<"shared" | "cancelled"> {
  try {
    await nav.share?.({ files: [pdfFile(blob, filename)], title: "Fotos Recorta34" });
    return "shared";
  } catch (reason) {
    if (reason instanceof Error && reason.name === "AbortError") return "cancelled";
    throw reason;
  }
}
