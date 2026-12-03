import { describe, expect, it } from "vitest";
import { STEPS, canEnter, nextStep, prevStep } from "./steps";

describe("Passo a passo (SPEC-11)", () => {
  it("tem 4 passos: Foto, Folha, Recorte e Baixar", () => {
    expect(STEPS.map((s) => s.id)).toEqual(["photo", "sheet", "crop", "download"]);
  });
  it("sem foto, só o primeiro passo está disponível", () => {
    expect([0, 1, 2, 3].map((i) => canEnter(i, false))).toEqual([true, false, false, false]);
  });
  it("com foto, todos os passos estão disponíveis", () => {
    expect([0, 1, 2, 3].map((i) => canEnter(i, true))).toEqual([true, true, true, true]);
  });
  it("avança e volta respeitando os limites e a foto", () => {
    expect(nextStep(0, false)).toBe(0);
    expect(nextStep(0, true)).toBe(1);
    expect(nextStep(3, true)).toBe(3);
    expect(prevStep(2)).toBe(1);
    expect(prevStep(0)).toBe(0);
  });
  it("só o último passo permite baixar", () => {
    expect(STEPS.filter((s) => s.canDownload).map((s) => s.id)).toEqual(["download"]);
  });
});
