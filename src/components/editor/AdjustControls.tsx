import { Contrast, FlipHorizontal2, RotateCcw, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { Adjustments } from "@/lib/photo-adjust";

type Props = {
  value: Adjustments;
  onChange: (patch: Partial<Adjustments>) => void;
  onReset: () => void;
};

export function AdjustControls({ value, onChange, onReset }: Props) {
  return (
    <div className="mt-4 grid gap-3">
      <div className="editor-controls" style={{ marginTop: 0 }}>
        <Sun size={17} />
        <span className="w-16 shrink-0 text-xs text-muted-foreground">Brilho</span>
        <Slider
          aria-label="Brilho"
          min={-100}
          max={100}
          step={1}
          value={[value.brightness]}
          onValueChange={(v) => v[0] !== undefined && onChange({ brightness: v[0] })}
        />
        <span className="zoom-value">{value.brightness}</span>
      </div>
      <div className="editor-controls" style={{ marginTop: 0 }}>
        <Contrast size={17} />
        <span className="w-16 shrink-0 text-xs text-muted-foreground">Contraste</span>
        <Slider
          aria-label="Contraste"
          min={-100}
          max={100}
          step={1}
          value={[value.contrast]}
          onValueChange={(v) => v[0] !== undefined && onChange({ contrast: v[0] })}
        />
        <span className="zoom-value">{value.contrast}</span>
      </div>
      <div className="flex gap-2">
        <Button
          variant={value.flip ? "quantityActive" : "quantity"}
          aria-pressed={value.flip}
          onClick={() => onChange({ flip: !value.flip })}
        >
          <FlipHorizontal2 />
          Espelhar
        </Button>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw />
          Redefinir ajustes
        </Button>
      </div>
    </div>
  );
}
