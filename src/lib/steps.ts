// Passos do fluxo (puro, sem DOM). Ver docs/specs/SPEC-11-passo-a-passo.md.

export const STEPS = [
  { id: "photo", label: "Foto", canDownload: false },
  { id: "sheet", label: "Folha", canDownload: false },
  { id: "crop", label: "Recorte", canDownload: false },
  { id: "download", label: "Baixar", canDownload: true },
] as const;

type StepId = (typeof STEPS)[number]["id"];

export function canEnter(step: number, hasImage: boolean) {
  return step === 0 || hasImage;
}

export function nextStep(step: number, hasImage: boolean) {
  const target = Math.min(step + 1, STEPS.length - 1);
  return canEnter(target, hasImage) ? target : step;
}

export function prevStep(step: number) {
  return Math.max(step - 1, 0);
}
