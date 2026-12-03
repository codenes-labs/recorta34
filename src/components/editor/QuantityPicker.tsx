import { Button } from "@/components/ui/button";
import { FILL_SHEET, PHOTO_COUNTS, type PhotoCount, type PhotoSize } from "@/lib/print-layout";

type Props = {
  size: PhotoSize;
  count: PhotoCount;
  capacity: number;
  showTitle: boolean;
  onChange: (count: PhotoCount) => void;
};

export function QuantityPicker({ size, count, capacity, showTitle, onChange }: Props) {
  return (
    <div>
      {showTitle && (
        <div className="settings-title settings-gap">
          <span>Quantidade de {size.label}</span>
        </div>
      )}
      <div className="count-options" role="group" aria-label={`Quantidade de fotos ${size.label}`}>
        {PHOTO_COUNTS.map((value) => (
          <Button
            key={value}
            variant={count === value ? "quantityActive" : "quantity"}
            aria-pressed={count === value}
            disabled={value > capacity}
            onClick={() => onChange(value)}
          >
            {value}
          </Button>
        ))}
        <Button
          className="fill-option"
          variant={count === FILL_SHEET ? "quantityActive" : "quantity"}
          aria-pressed={count === FILL_SHEET}
          onClick={() => onChange(FILL_SHEET)}
        >
          Preencher folha
        </Button>
      </div>
    </div>
  );
}
