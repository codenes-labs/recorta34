import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { QualityWarning } from "@/lib/photo-quality";

type Props = {
  warnings: QualityWarning[];
  onReplace: () => void;
  onContinue: () => void;
};

export function QualityDialog({ warnings, onReplace, onContinue }: Props) {
  return (
    <Dialog open={warnings.length > 0} onOpenChange={(open) => !open && onContinue()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Antes de seguir</DialogTitle>
          <DialogDescription>
            A análise automática, feita no seu aparelho, encontrou pontos de atenção:
          </DialogDescription>
        </DialogHeader>
        <ul className="list-disc pl-5 text-sm">
          {warnings.map((warning) => (
            <li key={warning.code}>{warning.message}</li>
          ))}
        </ul>
        <DialogFooter>
          <Button variant="outline" onClick={onReplace}>
            Trocar foto
          </Button>
          <Button onClick={onContinue}>Continuar mesmo assim</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
