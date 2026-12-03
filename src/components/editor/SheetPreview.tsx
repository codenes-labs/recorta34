import { FileImage } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import {
  PHOTO_SIZES,
  type Paper,
  type PhotoSizeId,
  type Placement,
  sheetTotals,
} from "@/lib/print-layout";

type Props = {
  paper: Paper;
  placements: Placement[];
  previews: Partial<Record<PhotoSizeId, string>>;
  cutLines: boolean;
  /** Largura da folha em px; padrão 228 (o CSS de .paper). */
  width?: number;
  /** Marca d'água "recorta34" só na prévia (SPEC-12); o PDF não tem. */
  watermark?: boolean;
  /** Clicar na folha amplia no lugar (2,5×) e clicar de novo volta (SPEC-12). */
  zoomable?: boolean;
};

const ZOOM = 2.5;
const BASE_WIDTH = 228;

export function SheetPreview({
  paper,
  placements,
  previews,
  cutLines,
  width,
  watermark = false,
  zoomable = false,
}: Props) {
  const [zoomed, setZoomed] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const focus = useRef<{ x: number; y: number } | null>(null);
  const patternId = useId();
  const totals = sheetTotals(placements);
  const total = placements.length;
  const parts = PHOTO_SIZES.filter((s) => (totals[s.id] ?? 0) > 0 || placements.length === 0).map(
    (s) => `${s.label}: ${totals[s.id] ?? 0}`,
  );
  const paperNode = (
    <div
      className="paper"
      style={{
        aspectRatio: `${paper.width} / ${paper.height}`,
        ...(width || zoomed ? { width: (width ?? BASE_WIDTH) * (zoomed ? ZOOM : 1) } : {}),
      }}
      aria-label={`Folha ${paper.label} com ${total} fotos`}
    >
      <div className="paper-layout">
        {placements.map((placement, i) => {
          const preview = previews[placement.sizeId];
          return (
            <div
              className={`paper-photo ${preview ? "filled" : ""}`}
              key={i}
              style={{
                left: `${(placement.x / paper.width) * 100}%`,
                top: `${(placement.y / paper.height) * 100}%`,
                ...(cutLines ? { border: "1px solid #787878" } : {}),
                width: `${(placement.width / paper.width) * 100}%`,
                height: `${(placement.height / paper.height) * 100}%`,
              }}
            >
              {preview && placement.rotated ? (
                <img
                  src={preview}
                  alt={`Foto ${i + 1}`}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: `${(placement.height / placement.width) * 100}%`,
                    height: `${(placement.width / placement.height) * 100}%`,
                    transform: "translate(-50%, -50%) rotate(90deg)",
                  }}
                />
              ) : preview ? (
                <img src={preview} alt={`Foto ${i + 1}`} />
              ) : (
                <FileImage strokeWidth={1} />
              )}
            </div>
          );
        })}
      </div>
      {watermark && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <defs>
            <pattern
              id={patternId}
              width="210"
              height="120"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-30)"
            >
              <text
                x="14"
                y="64"
                fontFamily="DM Sans, Arial, sans-serif"
                fontSize="22"
                fontWeight="700"
                fill="#007352"
                fillOpacity="0.22"
              >
                recorta34
              </text>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      )}
    </div>
  );
  function toggleZoom(event: MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    focus.current = {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
    setZoomed((value) => !value);
  }

  // Ao ampliar, centra o ponto clicado; ao voltar, rola ao início.
  useLayoutEffect(() => {
    const box = scroller.current;
    const point = focus.current;
    if (!box || !point) return;
    focus.current = null;
    const sheet = box.firstElementChild as HTMLElement | null;
    if (!sheet) return;
    if (!zoomed) {
      box.scrollLeft = 0;
      box.scrollTop = 0;
      return;
    }
    box.scrollLeft = sheet.offsetLeft + point.x * sheet.offsetWidth - box.clientWidth / 2;
    box.scrollTop = sheet.offsetTop + point.y * sheet.offsetHeight - box.clientHeight / 2;
  }, [zoomed]);

  return (
    <div className="paper-stage">
      {zoomable ? (
        <div
          ref={scroller}
          style={{ height: ((width ?? BASE_WIDTH) * paper.height) / paper.width + 2 }}
          className={`relative w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${zoomed ? "overflow-auto" : "overflow-hidden"}`}
        >
          <div
            className={`mx-auto w-fit ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            role="button"
            tabIndex={0}
            aria-label={zoomed ? "Voltar ao tamanho normal" : "Ampliar a folha"}
            onClick={toggleZoom}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                focus.current = { x: 0.5, y: 0.5 };
                setZoomed((value) => !value);
              }
            }}
          >
            {paperNode}
          </div>
        </div>
      ) : (
        paperNode
      )}
      {zoomable && (
        <p className="mt-2 text-center text-xs text-muted-foreground">
          {zoomed ? "Clique na folha para voltar." : "Clique na folha para ampliar."}
        </p>
      )}
      <>
        <span className="paper-caption">
          {total} {total === 1 ? "foto" : "fotos"} · {paper.width} × {paper.height} mm
        </span>
        {Object.keys(totals).length > 1 && (
          <span className="paper-caption" style={{ marginTop: 4 }}>
            {parts.join(" · ")}
          </span>
        )}
      </>
    </div>
  );
}
