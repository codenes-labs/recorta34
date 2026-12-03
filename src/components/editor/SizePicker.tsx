import { Checkbox } from "@/components/ui/checkbox";
import { PHOTO_SIZES, type PhotoSizeId } from "@/lib/print-layout";

type Props = {
  selected: PhotoSizeId[];
  onToggle: (id: PhotoSizeId) => void;
  only?: PhotoSizeId;
};

export function SizePicker({ selected, onToggle, only }: Props) {
  return (
    <div className="size-options" role="group" aria-labelledby="size-label">
      {PHOTO_SIZES.map((option) => {
        const checked = selected.includes(option.id);
        const locked =
          (checked && selected.length === 1) || (only !== undefined && only !== option.id);
        return (
          <label
            key={option.id}
            className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${
              checked ? "border-primary bg-accent text-primary" : "border-input"
            } ${locked ? "cursor-not-allowed" : ""}`}
            title={
              locked
                ? "Indisponível: ao menos um tamanho fica marcado e o papel 10x15 só aceita 3x4"
                : undefined
            }
          >
            <Checkbox
              checked={checked}
              disabled={locked}
              onCheckedChange={() => onToggle(option.id)}
              aria-label={`Tamanho ${option.label}`}
            />
            {option.label}
          </label>
        );
      })}
    </div>
  );
}
