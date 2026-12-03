import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buildPixPayload, type DonateConfig } from "@/lib/donate";

type Props = { open: boolean; onOpenChange: (open: boolean) => void; config: DonateConfig };

/** Apoio por Pix (SPEC-09): QR e "copia e cola" gerados no navegador, sem valor fixo. */
export function DonateDialog({ open, onOpenChange, config }: Props) {
  const [copied, setCopied] = useState(false);
  const payload = buildPixPayload({
    key: config.pixKey,
    name: config.receiverName,
    city: config.city,
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Apoie o Recorta34</DialogTitle>
          <DialogDescription>
            O Recorta34 é grátis e continua assim. Se ele te ajudou, um Pix de qualquer valor ajuda
            a manter no ar.
          </DialogDescription>
        </DialogHeader>
        <div className="mx-auto rounded-md bg-white p-3">
          <QRCodeSVG value={payload} size={176} marginSize={0} />
        </div>
        <Button variant="outline" onClick={() => void copy()}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copiado!" : "Copiar Pix copia e cola"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          No app do {config.bankName} vai aparecer o nome <strong>{config.receiverName}</strong>.
          Você escolhe o valor na hora de pagar.
        </p>
      </DialogContent>
    </Dialog>
  );
}
