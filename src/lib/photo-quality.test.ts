import { describe, expect, it } from "vitest";
import {
  LIMITS,
  evaluateQuality,
  headHeightMm,
  headSizeHint,
  luminanceBalance,
  noseOffsetRatio,
  type FaceAnalysis,
} from "./photo-quality";

function frontal(overrides: Partial<FaceAnalysis> = {}): FaceAnalysis {
  return {
    box: { x: 0.3, y: 0.2, width: 0.4, height: 0.4 },
    eyes: [
      { x: 0.4, y: 0.35 },
      { x: 0.6, y: 0.35 },
    ],
    nose: { x: 0.5, y: 0.45 },
    leftLuma: 0.5,
    rightLuma: 0.5,
    ...overrides,
  };
}

function image(width: number, height: number, leftLuma: number, rightLuma: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const v = Math.round((x < width / 2 ? leftLuma : rightLuma) * 255);
      data.set([v, v, v, 255], (y * width + x) * 4);
    }
  return data;
}

describe("Qualidade da foto (SPEC-07)", () => {
  it("rosto frontal e luz uniforme não geram avisos", () => {
    expect(evaluateQuality(frontal())).toEqual([]);
  });
  it("sem rosto gera aviso próprio", () => {
    expect(evaluateQuality(null).map((w) => w.code)).toEqual(["no-face"]);
  });
  it("nariz deslocado em relação aos olhos indica rosto não frontal", () => {
    const turned = frontal({ nose: { x: 0.62, y: 0.45 } });
    expect(noseOffsetRatio(turned.eyes, turned.nose)).toBeGreaterThan(LIMITS.maxNoseOffset);
    expect(evaluateQuality(turned).map((w) => w.code)).toContain("not-frontal");
  });
  it("diferença grande de luz entre os lados gera aviso de iluminação", () => {
    const warnings = evaluateQuality(frontal({ leftLuma: 0.2, rightLuma: 0.7 }));
    expect(warnings.map((w) => w.code)).toEqual(["uneven-light"]);
  });
  it("mede o brilho médio do lado esquerdo e direito do rosto", () => {
    const data = image(100, 100, 0.2, 0.8);
    const balance = luminanceBalance(data, 100, 100, { x: 0.2, y: 0.2, width: 0.6, height: 0.6 });
    expect(balance.left).toBeCloseTo(0.2, 1);
    expect(balance.right).toBeCloseTo(0.8, 1);
  });
  it("estima a altura da cabeça em milímetros a partir da caixa do rosto", () => {
    expect(headHeightMm({ x: 0, y: 0, width: 0.3, height: 0.4 }, 40)).toBeCloseTo(0.4 * 1.3 * 40);
  });
  it("compara a cabeça com o ideal de 21 mm em 40 mm", () => {
    expect(headSizeHint(21, 40)).toBe("ok");
    expect(headSizeHint(52, 40)).toBe("too-large");
    expect(headSizeHint(12, 40)).toBe("too-small");
    expect(headSizeHint(31.5, 60)).toBe("ok");
  });
});
