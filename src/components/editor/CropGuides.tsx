import { headSizeHint } from "@/lib/photo-quality";
import type { PhotoSize } from "@/lib/print-layout";

type Measured = { faceWidthMm: number; headHeightMm: number } | null;

/** Cabeça ideal em foto de documento: cerca de 21 mm em 40 mm de altura (52,5%). */
function headGuideMm(size: PhotoSize) {
  return (21 / 40) * size.height;
}

const label = "text-xs font-semibold text-white [text-shadow:0_0_3px_rgba(0,0,0,0.9)]";

/** Medidas sobre a moldura do recorte: largura, altura e guia da altura da cabeça. */
export function CropGuides({
  size,
  frame,
}: {
  size: PhotoSize;
  frame: { width: number; height: number } | null;
}) {
  if (!frame) return null;
  const head = headGuideMm(size);
  const top = ((size.height - head) / 2 / size.height) * 100;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ width: frame.width, height: frame.height }}
    >
      <div
        className="absolute inset-x-0 border-y border-dashed border-white/80"
        style={{ top: `${top}%`, height: `${(head / size.height) * 100}%` }}
      />
      <span className={`${label} absolute left-1`} style={{ top: `calc(${top}% + 2px)` }}>
        cabeça ≈ {Math.round(head)} mm
      </span>
      <span className={`${label} absolute inset-x-0 top-1 text-center`}>{size.width} mm</span>
      <span
        className={`${label} absolute right-1 top-1/2 origin-right`}
        style={{ transform: "translateY(-50%) rotate(90deg) translateX(50%)" }}
      >
        {size.height} mm
      </span>
    </div>
  );
}

export function MeasureCaption({ size, measured }: { size: PhotoSize; measured: Measured }) {
  const hint = measured ? headSizeHint(measured.headHeightMm, size.height) : "ok";
  return (
    <p className="mt-3 grid gap-1 text-xs text-muted-foreground">
      <span>
        Recorte final · {size.width / 10} × {size.height / 10} cm · guia tracejada: cabeça com cerca
        de {Math.round(headGuideMm(size))} mm
      </span>
      {measured && hint !== "ok" && (
        <span className="font-medium text-destructive">
          {hint === "too-large"
            ? "A cabeça está maior que o ideal: diminua o zoom para mostrar mais ombros e espaço acima do cabelo."
            : "A cabeça está menor que o ideal: aumente o zoom ou aproxime o enquadramento."}
        </span>
      )}
      {measured && (
        <span>
          Medido na foto: rosto ≈ {Math.round(measured.faceWidthMm)} mm de largura · cabeça ≈{" "}
          {Math.round(measured.headHeightMm)} mm
        </span>
      )}
    </p>
  );
}
