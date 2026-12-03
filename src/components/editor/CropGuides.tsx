import type { PhotoSize } from "@/lib/print-layout";

type Props = {
  src: string;
  size: PhotoSize;
  /** Medidas detectadas no recorte (mm); ausentes quando a análise não está disponível. */
  measured: { faceWidthMm: number; headHeightMm: number } | null;
};

const SCALE = 4; // px por mm na prévia ampliada

/** Prévia do recorte com largura, altura e guia da altura da cabeça (~21 mm em 40 mm). */
export function MeasureOverlay({ src, size, measured }: Props) {
  const width = (size.width / 10) * 10 * SCALE * 0.5;
  const height = (size.height / 10) * 10 * SCALE * 0.5;
  const headMm = (21 / 40) * size.height;
  const headTop = (size.height - headMm) / 2 / size.height;
  return (
    <figure className="final-preview" style={{ alignItems: "flex-start" }}>
      <div className="relative" style={{ width, height }}>
        <img
          src={src}
          alt={`Recorte final ${size.label} com medidas`}
          className="h-full w-full rounded-sm object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 border-y border-dashed border-primary"
          style={{ top: `${headTop * 100}%`, height: `${(headMm / size.height) * 100}%` }}
        />
        <span className="absolute -top-4 left-0 right-0 text-center text-[10px] text-muted-foreground">
          {size.width} mm
        </span>
        <span
          className="absolute -right-8 top-1/2 text-[10px] text-muted-foreground"
          style={{ transform: "translateY(-50%)" }}
        >
          {size.height} mm
        </span>
      </div>
      <figcaption className="grid gap-1 pl-6 text-xs text-muted-foreground">
        <span>
          Recorte final · {size.width / 10} × {size.height / 10} cm
        </span>
        <span>Guia tracejada: cabeça com cerca de {Math.round(headMm)} mm</span>
        {measured && (
          <span>
            Medido: rosto ≈ {Math.round(measured.faceWidthMm)} mm de largura · cabeça ≈{" "}
            {Math.round(measured.headHeightMm)} mm
          </span>
        )}
      </figcaption>
    </figure>
  );
}
