import { FileImage } from "lucide-react";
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
};

export function SheetPreview({ paper, placements, previews, cutLines }: Props) {
  const totals = sheetTotals(placements);
  const total = placements.length;
  const parts = PHOTO_SIZES.filter((s) => (totals[s.id] ?? 0) > 0 || placements.length === 0).map(
    (s) => `${s.label}: ${totals[s.id] ?? 0}`,
  );
  return (
    <div className="paper-stage">
      <div
        className="paper"
        style={{ aspectRatio: `${paper.width} / ${paper.height}` }}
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
      </div>
      <span className="paper-caption">
        {total} {total === 1 ? "foto" : "fotos"} · {paper.width} × {paper.height} mm
      </span>
      {Object.keys(totals).length > 1 && (
        <span className="paper-caption" style={{ marginTop: 4 }}>
          {parts.join(" · ")}
        </span>
      )}
    </div>
  );
}
