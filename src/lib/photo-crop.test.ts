import { describe, expect, it } from "vitest";
import { centeredCrop, rotatedSize } from "./photo-crop";

describe("Recorte centralizado", () => {
  it("usa a altura inteira em foto larga e centraliza", () => {
    const crop = centeredCrop({ width: 4000, height: 2000 }, 3 / 4);
    expect(crop.height).toBe(2000);
    expect(crop.width).toBeCloseTo(1500);
    expect(crop.x).toBeCloseTo(1250);
    expect(crop.y).toBe(0);
  });
  it("usa a largura inteira em foto alta", () => {
    const crop = centeredCrop({ width: 1000, height: 4000 }, 3 / 4);
    expect(crop.width).toBe(1000);
    expect(crop.height).toBeCloseTo(1333.33, 1);
    expect(crop.y).toBeCloseTo((4000 - crop.height) / 2);
  });
  it("troca largura e altura a 90 graus", () => {
    expect(rotatedSize(400, 300, 90)).toEqual({ width: 300, height: 400 });
    expect(rotatedSize(400, 300, 0)).toEqual({ width: 400, height: 300 });
  });
});
