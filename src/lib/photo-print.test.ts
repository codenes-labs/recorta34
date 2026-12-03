import { describe, expect, it } from "vitest";
import {
  DEFAULT_COUNT,
  DEFAULT_SIZE,
  FILL_SHEET,
  PHOTO_COUNTS,
  PHOTO_SIZES,
  PRINT,
  photoPositions,
  sheetGrid,
} from "./photo-print";

const size = (id: string) => PHOTO_SIZES.find((s) => s.id === id)!;

describe("Regras de impressão", () => {
  it('oferece as quantidades fixas e "Preencher folha" como padrão', () => {
    expect(PHOTO_COUNTS).toEqual([1, 2, 4, 6, 8, 12, 15, 20]);
    expect(DEFAULT_COUNT).toBe(FILL_SHEET);
    expect(() => photoPositions(3)).toThrow();
  });
  it("oferece 3x4 (padrão), 4x6 e 5x7 cm em milímetros reais", () => {
    expect(PHOTO_SIZES.map((s) => [s.width, s.height])).toEqual([
      [30, 40],
      [40, 60],
      [50, 70],
    ]);
    expect(DEFAULT_SIZE.id).toBe("3x4");
  });
  it("preencher folha: 36 fotos 3x4, 16 fotos 4x6 e 9 fotos 5x7", () => {
    expect(photoPositions(FILL_SHEET, size("3x4"))).toHaveLength(36);
    expect(photoPositions(FILL_SHEET, size("4x6"))).toHaveLength(16);
    expect(photoPositions(FILL_SHEET, size("5x7"))).toHaveLength(9);
  });
  it("quantidades que não cabem são recusadas", () => {
    expect(sheetGrid(size("5x7")).capacity).toBe(9);
    expect(() => photoPositions(12, size("5x7"))).toThrow();
    expect(photoPositions(8, size("5x7"))).toHaveLength(8);
  });
  it("usa espaçamento de 2 mm, começa no canto superior esquerdo e centraliza a grade", () => {
    const p = photoPositions(FILL_SHEET, size("4x6"));
    expect(p[1]!.x - p[0]!.x).toBe(42);
    expect(p[4]!.y - p[0]!.y).toBe(62);
    const last = p[p.length - 1]!;
    expect(p[0]!.x).toBeCloseTo(PRINT.paperWidth - (last.x + last.width));
    expect(p[0]!.y).toBeCloseTo(PRINT.paperHeight - (last.y + last.height));
    for (const s of PHOTO_SIZES)
      for (const q of photoPositions(FILL_SHEET, s)) {
        expect(q.x).toBeGreaterThanOrEqual(10);
        expect(q.y).toBeGreaterThanOrEqual(10);
        expect(q.x + q.width).toBeLessThanOrEqual(200);
        expect(q.y + q.height).toBeLessThanOrEqual(287);
      }
  });
  it("exporta cada tamanho a pelo menos 300 DPI, na proporção certa", () => {
    for (const s of PHOTO_SIZES) {
      expect(s.pixelWidth / (s.width / 25.4)).toBeGreaterThanOrEqual(300);
      expect(s.pixelHeight / (s.height / 25.4)).toBeGreaterThanOrEqual(300);
      expect(s.pixelWidth / s.pixelHeight).toBeCloseTo(s.width / s.height);
    }
  });
});
