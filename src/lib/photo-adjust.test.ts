import { describe, expect, it } from "vitest";
import { NO_ADJUSTMENTS, applyAdjustments, cssFilter, flipAxis } from "./photo-adjust";

const px = (...values: number[]) => new Uint8ClampedArray(values);

describe("Ajustes manuais (SPEC-06)", () => {
  it("0 de brilho e 0 de contraste não alteram os pixels", () => {
    const data = px(10, 120, 250, 255, 0, 64, 128, 200);
    const before = Array.from(data);
    applyAdjustments(data, NO_ADJUSTMENTS);
    expect(Array.from(data)).toEqual(before);
  });
  it("brilho positivo clareia e negativo escurece, sempre entre 0 e 255", () => {
    const light = px(100, 100, 100, 255);
    applyAdjustments(light, { ...NO_ADJUSTMENTS, brightness: 50 });
    expect(light[0]).toBeGreaterThan(100);
    const dark = px(100, 100, 100, 255);
    applyAdjustments(dark, { ...NO_ADJUSTMENTS, brightness: -50 });
    expect(dark[0]).toBeLessThan(100);
    const extreme = px(250, 5, 128, 255);
    applyAdjustments(extreme, { ...NO_ADJUSTMENTS, brightness: 100 });
    expect(Math.max(...extreme)).toBeLessThanOrEqual(255);
    expect(Math.min(...extreme)).toBeGreaterThanOrEqual(0);
  });
  it("contraste positivo afasta do cinza médio e negativo aproxima", () => {
    const high = px(200, 60, 128, 255);
    applyAdjustments(high, { ...NO_ADJUSTMENTS, contrast: 50 });
    expect(high[0]).toBeGreaterThan(200);
    expect(high[1]).toBeLessThan(60);
    const low = px(200, 60, 128, 255);
    applyAdjustments(low, { ...NO_ADJUSTMENTS, contrast: -50 });
    expect(low[0]).toBeLessThan(200);
    expect(low[1]).toBeGreaterThan(60);
  });
  it("é crescente no brilho e preserva o canal alfa", () => {
    const outputs = [-80, -20, 0, 20, 80].map((brightness) => {
      const data = px(120, 120, 120, 77);
      applyAdjustments(data, { ...NO_ADJUSTMENTS, brightness });
      expect(data[3]).toBe(77);
      return data[0]!;
    });
    expect([...outputs].sort((a, b) => a - b)).toEqual(outputs);
  });
  it("gera o filtro CSS equivalente para a prévia ao vivo", () => {
    expect(cssFilter(NO_ADJUSTMENTS)).toBe("brightness(1) contrast(1)");
    expect(cssFilter({ ...NO_ADJUSTMENTS, brightness: 50, contrast: -25 })).toBe(
      "brightness(1.5) contrast(0.75)",
    );
  });
  it("espelhar na horizontal vista inverte o eixo certo conforme a rotação", () => {
    expect(flipAxis(0)).toBe("x");
    expect(flipAxis(180)).toBe("x");
    expect(flipAxis(90)).toBe("y");
    expect(flipAxis(270)).toBe("y");
  });
});
