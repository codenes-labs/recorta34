import { describe, expect, it } from "vitest";
import {
  DEFAULT_COUNT,
  DEFAULT_SIZE,
  FILL_SHEET,
  PAPERS,
  PHOTO_COUNTS,
  PHOTO_SIZES,
  layoutSheet,
  cutLineRects,
  remainingCapacity,
  type Paper,
  type Placement,
  type SizeSelection,
} from "./print-layout";

const a4 = PAPERS.a4;
const fill = (...ids: string[]): SizeSelection =>
  ids.map((sizeId) => ({ sizeId: sizeId as never, count: FILL_SHEET }));
const count = (placements: Placement[], id: string) =>
  placements.filter((p) => p.sizeId === id).length;

function overlaps(a: Placement, b: Placement) {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

function expectValid(placements: Placement[], paper: Paper = a4) {
  placements.forEach((p, i) => {
    expect(p.x).toBeGreaterThanOrEqual(paper.margin - 1e-9);
    expect(p.y).toBeGreaterThanOrEqual(paper.margin - 1e-9);
    expect(p.x + p.width).toBeLessThanOrEqual(paper.width - paper.margin + 1e-9);
    expect(p.y + p.height).toBeLessThanOrEqual(paper.height - paper.margin + 1e-9);
    for (const other of placements.slice(i + 1)) expect(overlaps(p, other)).toBe(false);
  });
}

describe("Quantidades e tamanhos", () => {
  it('oferece as quantidades fixas e "Preencher folha" como padrão', () => {
    expect(PHOTO_COUNTS).toEqual([1, 2, 4, 6, 8, 12, 15, 20]);
    expect(DEFAULT_COUNT).toBe(FILL_SHEET);
    expect(() => layoutSheet(a4, [{ sizeId: "3x4", count: 3 }])).toThrow();
  });
  it("oferece 3x4 (padrão), 4x6 e 5x7 cm em milímetros reais", () => {
    expect(PHOTO_SIZES.map((s) => [s.width, s.height])).toEqual([
      [30, 40],
      [40, 60],
      [50, 70],
    ]);
    expect(DEFAULT_SIZE.id).toBe("3x4");
  });
  it("exporta cada tamanho a pelo menos 300 DPI, na proporção certa", () => {
    for (const s of PHOTO_SIZES) {
      expect(s.pixelWidth / (s.width / 25.4)).toBeGreaterThanOrEqual(300);
      expect(s.pixelHeight / (s.height / 25.4)).toBeGreaterThanOrEqual(300);
      expect(s.pixelWidth / s.pixelHeight).toBeCloseTo(s.width / s.height);
    }
  });
});

describe("Um tamanho (SPEC-02)", () => {
  it("preencher folha: 36 fotos 3x4, 16 fotos 4x6 e 9 fotos 5x7", () => {
    expect(layoutSheet(a4, fill("3x4"))).toHaveLength(36);
    expect(layoutSheet(a4, fill("4x6"))).toHaveLength(16);
    expect(layoutSheet(a4, fill("5x7"))).toHaveLength(9);
  });
  it("quantidades que não cabem são recusadas", () => {
    expect(() => layoutSheet(a4, [{ sizeId: "5x7", count: 12 }])).toThrow();
    expect(layoutSheet(a4, [{ sizeId: "5x7", count: 8 }])).toHaveLength(8);
  });
  it("usa espaçamento de 2 mm, começa na grade centralizada e respeita margens", () => {
    const p = layoutSheet(a4, fill("4x6"));
    expect(p[1]!.x - p[0]!.x).toBe(42);
    expect(p[4]!.y - p[0]!.y).toBe(62);
    const last = p[p.length - 1]!;
    expect(p[0]!.x).toBeCloseTo(a4.width - (last.x + last.width));
    expect(p[0]!.y).toBe(a4.margin);
    for (const s of PHOTO_SIZES) expectValid(layoutSheet(a4, fill(s.id)));
  });
});

describe("Vários tamanhos (SPEC-04)", () => {
  it("não sobrepõe e respeita as margens ao misturar tamanhos", () => {
    const p = layoutSheet(a4, [
      { sizeId: "3x4", count: 6 },
      { sizeId: "4x6", count: 4 },
      { sizeId: "5x7", count: 4 },
    ]);
    expect(p).toHaveLength(14);
    expectValid(p);
  });
  it("agrupa por tamanho em faixas empilhadas na ordem 3x4, 4x6, 5x7", () => {
    const p = layoutSheet(a4, [
      { sizeId: "5x7", count: 4 },
      { sizeId: "3x4", count: 6 },
    ]);
    const maxY = (id: string) => Math.max(...p.filter((x) => x.sizeId === id).map((x) => x.y));
    const minY = (id: string) => Math.min(...p.filter((x) => x.sizeId === id).map((x) => x.y));
    expect(maxY("3x4")).toBeLessThan(minY("5x7"));
  });
  it("preencher com contagens fixas completa o espaço restante", () => {
    const p = layoutSheet(a4, [
      { sizeId: "3x4", count: 6 },
      { sizeId: "4x6", count: FILL_SHEET },
    ]);
    expect(count(p, "3x4")).toBe(6);
    expect(count(p, "4x6")).toBeGreaterThan(0);
    expectValid(p);
  });
  it("dois tamanhos em preencher dividem a folha em rodízio de linhas", () => {
    const p = layoutSheet(a4, fill("3x4", "5x7"));
    expect(count(p, "3x4")).toBeGreaterThan(0);
    expect(count(p, "5x7")).toBeGreaterThan(0);
    expectValid(p);
  });
  it("começa sempre no topo (margem superior), nunca no meio da folha", () => {
    const p = layoutSheet(a4, [
      { sizeId: "3x4", count: 6 },
      { sizeId: "5x7", count: 4 },
    ]);
    const top = Math.min(...p.map((x) => x.y));
    const bottom = Math.max(...p.map((x) => x.y + x.height));
    expect(top).toBe(a4.margin);
    expect(bottom).toBeLessThan(a4.height - a4.margin);
  });
  it("recusa seleção vazia, tamanho desconhecido e excesso de altura", () => {
    expect(() => layoutSheet(a4, [])).toThrow();
    expect(() => layoutSheet(a4, [{ sizeId: "9x9" as never, count: 1 }])).toThrow();
    expect(() =>
      layoutSheet(a4, [
        { sizeId: "5x7", count: 8 },
        { sizeId: "4x6", count: 8 },
      ]),
    ).toThrow();
  });
});

describe("Capacidade restante", () => {
  it("sozinho, 5x7 comporta 9 e 3x4 comporta 36", () => {
    expect(remainingCapacity(a4, [{ sizeId: "5x7", count: 1 }], "5x7")).toBe(9);
    expect(remainingCapacity(a4, [{ sizeId: "3x4", count: 1 }], "3x4")).toBe(36);
  });
  it("diminui quando outro tamanho ocupa a folha", () => {
    const alone = remainingCapacity(a4, [{ sizeId: "4x6", count: 1 }], "4x6");
    const shared = remainingCapacity(
      a4,
      [
        { sizeId: "5x7", count: 6 },
        { sizeId: "4x6", count: 1 },
      ],
      "4x6",
    );
    expect(shared).toBeLessThan(alone);
  });
});

describe("Papel 10x15 e linhas de corte (SPEC-05)", () => {
  const photo = PAPERS.foto10x15;
  it("tem 100 x 150 mm, margem de 5 mm e gira fotos só nesse papel", () => {
    expect([photo.width, photo.height, photo.margin, photo.gap]).toEqual([100, 150, 5, 2]);
    expect(photo.allowRotate).toBe(true);
    expect(a4.allowRotate).toBe(false);
  });
  it("comporta 8 fotos 3x4 em 2 colunas x 4 linhas, giradas e dentro das margens", () => {
    const p = layoutSheet(photo, [{ sizeId: "3x4", count: 8 }]);
    expect(p).toHaveLength(8);
    expect(p.every((x) => x.rotated && x.width === 40 && x.height === 30)).toBe(true);
    expect(new Set(p.map((x) => x.x)).size).toBe(2);
    expect(new Set(p.map((x) => x.y)).size).toBe(4);
    expectValid(p, photo);
  });
  it("preencher folha no 10x15 também dá 8 e mais que isso não cabe", () => {
    expect(layoutSheet(photo, fill("3x4"))).toHaveLength(8);
    expect(() => layoutSheet(photo, [{ sizeId: "3x4", count: 12 }])).toThrow();
  });
  it("A4 nunca gira fotos", () => {
    expect(layoutSheet(a4, fill("3x4")).some((x) => x.rotated)).toBe(false);
  });
  it("uma foto ou uma fileira também começam no topo", () => {
    expect(layoutSheet(a4, [{ sizeId: "3x4", count: 6 }])[0]!.y).toBe(a4.margin);
    expect(layoutSheet(a4, [{ sizeId: "5x7", count: 1 }])[0]!.y).toBe(a4.margin);
    expect(layoutSheet(PAPERS.foto10x15, [{ sizeId: "3x4", count: 2 }])[0]!.y).toBe(5);
  });
  it("gera um contorno de corte por foto", () => {
    const p = layoutSheet(a4, [{ sizeId: "3x4", count: 4 }]);
    const rects = cutLineRects(p);
    expect(rects).toHaveLength(4);
    expect(rects[0]).toEqual({ x: p[0]!.x, y: p[0]!.y, width: 30, height: 40 });
  });
});
