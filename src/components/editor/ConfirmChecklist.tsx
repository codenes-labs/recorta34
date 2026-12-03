import { Checkbox } from "@/components/ui/checkbox";

export type Confirmations = { noShadow: boolean; evenLight: boolean };

type Props = { value: Confirmations; onChange: (value: Confirmations) => void };

export function ConfirmChecklist({ value, onChange }: Props) {
  return (
    <fieldset className="mb-3 grid gap-2 text-sm">
      <legend className="mb-1 text-xs text-muted-foreground">Confirme antes de baixar</legend>
      <label className="flex cursor-pointer items-center gap-2">
        <Checkbox
          checked={value.noShadow}
          onCheckedChange={(checked) => onChange({ ...value, noShadow: checked === true })}
          aria-label="Sem sombra no rosto"
        />
        Sem sombra no rosto
      </label>
      <label className="flex cursor-pointer items-center gap-2">
        <Checkbox
          checked={value.evenLight}
          onCheckedChange={(checked) => onChange({ ...value, evenLight: checked === true })}
          aria-label="Iluminação uniforme"
        />
        Iluminação uniforme
      </label>
    </fieldset>
  );
}
