import { describe, expect, it, vi } from "vitest";
import { canSharePdf, sharePdf } from "./share-pdf";

const blob = new Blob(["%PDF-1.4"], { type: "application/pdf" });

describe("canSharePdf", () => {
  it("é falso sem navigator.share ou navigator.canShare", () => {
    expect(canSharePdf({})).toBe(false);
    expect(canSharePdf({ share: vi.fn() })).toBe(false);
  });

  it("pergunta ao navegador se aceita arquivos PDF", () => {
    const canShare = vi.fn(() => true);
    expect(canSharePdf({ share: vi.fn(), canShare })).toBe(true);
    const file = (canShare.mock.calls[0] as unknown[])[0] as { files: File[] };
    expect(file.files[0]?.type).toBe("application/pdf");
  });

  it("é falso quando o navegador recusa arquivos (maioria dos desktops)", () => {
    expect(canSharePdf({ share: vi.fn(), canShare: () => false })).toBe(false);
  });
});

describe("sharePdf", () => {
  it("compartilha o arquivo com nome e tipo corretos", async () => {
    const share = vi.fn(async () => {});
    await expect(sharePdf(blob, "fotos.pdf", { share, canShare: () => true })).resolves.toBe(
      "shared",
    );
    const data = (share.mock.calls[0] as unknown[])[0] as { files: File[] };
    expect(data.files[0]?.name).toBe("fotos.pdf");
    expect(data.files[0]?.type).toBe("application/pdf");
  });

  it("devolve 'cancelled' quando a pessoa fecha a folha de compartilhar", async () => {
    const abort = Object.assign(new Error("x"), { name: "AbortError" });
    const share = vi.fn(async () => {
      throw abort;
    });
    await expect(sharePdf(blob, "f.pdf", { share, canShare: () => true })).resolves.toBe(
      "cancelled",
    );
  });

  it("propaga outros erros", async () => {
    const share = vi.fn(async () => {
      throw new Error("falhou");
    });
    await expect(sharePdf(blob, "f.pdf", { share, canShare: () => true })).rejects.toThrow(
      "falhou",
    );
  });
});
