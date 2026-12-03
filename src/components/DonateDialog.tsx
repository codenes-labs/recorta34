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
import { AMOUNT_PRESETS, buildPixPayload, parseAmount, type DonateConfig } from "@/lib/donate";

type Props = { open: boolean; onOpenChange: (open: boolean) => void; config: DonateConfig };

/** Apoio por Pix (SPEC-09): QR e "copia e cola" gerados no navegador, sem valor fixo. */
export function DonateDialog({ open, onOpenChange, config }: Props) {
  const [copied, setCopied] = useState(false);
  // "any" = sem valor (escolhe no banco); número = valor sugerido; "custom" = campo digitado.
  const [choice, setChoice] = useState<"any" | "custom" | number>("any");
  const [custom, setCustom] = useState("");
  const customAmount = parseAmount(custom);
  const amount = choice === "any" ? undefined : choice === "custom" ? customAmount : choice;
  const customInvalid = choice === "custom" && custom.trim() !== "" && customAmount === null;
  const payload = buildPixPayload({
    key: config.pixKey,
    name: config.receiverName,
    city: config.city,
    ...(amount ? { amount } : {}),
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
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Valor">
          {AMOUNT_PRESETS.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={choice === value ? "quantityActive" : "quantity"}
              aria-pressed={choice === value}
              onClick={() => setChoice(value)}
            >
              R$ {value}
            </Button>
          ))}
          <Button
            size="sm"
            variant={choice === "custom" ? "quantityActive" : "quantity"}
            aria-pressed={choice === "custom"}
            onClick={() => setChoice("custom")}
          >
            Outro valor
          </Button>
          <Button
            size="sm"
            variant={choice === "any" ? "quantityActive" : "quantity"}
            aria-pressed={choice === "any"}
            onClick={() => setChoice("any")}
          >
            Qualquer valor
          </Button>
        </div>
        {choice === "custom" && (
          <div className="grid gap-1">
            <label className="text-xs text-muted-foreground" htmlFor="donate-amount">
              Valor em reais (de 1 a 10.000)
            </label>
            <input
              id="donate-amount"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Ex.: 15 ou 7,50"
              value={custom}
              onChange={(event) => setCustom(event.target.value)}
              aria-invalid={customInvalid}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            />
            {customInvalid && (
              <p className="text-xs text-destructive" role="alert">
                Digite um valor entre 1 e 10.000.
              </p>
            )}
          </div>
        )}
        <div className="mx-auto rounded-md bg-white p-3">
          {choice === "custom" && amount === null ? (
            <p className="grid size-44 place-items-center text-center text-xs text-muted-foreground">
              Digite um valor para gerar o QR.
            </p>
          ) : (
            <QRCodeSVG value={payload} size={176} marginSize={0} />
          )}
        </div>
        <Button
          variant="outline"
          onClick={() => void copy()}
          disabled={choice === "custom" && amount === null}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "Copiado!" : "Copiar Pix copia e cola"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Ao confirmar, o seu banco vai mostrar o nome <strong>{config.receiverName}</strong>.
          {amount
            ? ` Valor: R$ ${amount.toFixed(2).replace(".", ",")}.`
            : " Você escolhe o valor na hora de pagar."}
        </p>
      </DialogContent>
    </Dialog>
  );
}
