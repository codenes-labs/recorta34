import { Button } from "@/components/ui/button";
import { PAPERS, type PaperId } from "@/lib/print-layout";

type Props = { value: PaperId; onChange: (id: PaperId) => void };

export function PaperPicker({ value, onChange }: Props) {
  return (
    <div className="size-options" role="group" aria-label="Tipo de papel">
      {Object.values(PAPERS).map((paper) => (
        <Button
          key={paper.id}
          variant={value === paper.id ? "quantityActive" : "quantity"}
          aria-pressed={value === paper.id}
          onClick={() => onChange(paper.id)}
        >
          {paper.label}
        </Button>
      ))}
    </div>
  );
}
