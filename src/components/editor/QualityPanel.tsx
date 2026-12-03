import { CheckCircle2, LoaderCircle, Sparkles, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QualityWarning } from "@/lib/photo-quality";

export type Analysis = {
  status: "loading" | "done" | "unavailable";
  warnings: QualityWarning[];
};

type Props = {
  analysis: Analysis;
  /** Retoque com IA (SPEC-08). Sem a função, o botão aparece desabilitado, "em breve". */
  onEnhance?: () => void;
};

const tips = [
  "Rosto de frente, olhando para a câmera",
  "Sem sombra no rosto, com luz uniforme dos dois lados",
  "Fundo liso e claro, sem óculos escuros ou boné",
];

export function QualityPanel({ analysis, onEnhance }: Props) {
  return (
    <div className="mt-4 grid gap-3 text-sm">
      {analysis.status === "loading" && (
        <p className="flex items-center gap-2 text-muted-foreground" role="status">
          <LoaderCircle size={15} className="animate-spin" />
          Analisando a foto no seu aparelho…
        </p>
      )}
      {analysis.status === "done" && analysis.warnings.length === 0 && (
        <p className="flex items-center gap-2 font-medium text-primary" role="status">
          <CheckCircle2 size={16} />
          Foto parece boa: rosto de frente e luz equilibrada.
        </p>
      )}
      {analysis.status === "done" && analysis.warnings.length > 0 && (
        <div className="grid gap-2 rounded-md border border-destructive/40 p-3" role="status">
          <p className="flex items-center gap-2 font-medium text-destructive">
            <TriangleAlert size={16} />
            Pontos de atenção
          </p>
          <ul className="list-disc pl-5">
            {analysis.warnings.map((warning) => (
              <li key={warning.code}>{warning.message}</li>
            ))}
          </ul>
        </div>
      )}
      {analysis.status === "unavailable" && (
        <p className="text-muted-foreground" role="status">
          Não foi possível analisar automaticamente. Confira as dicas abaixo.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!onEnhance}
          onClick={onEnhance}
          title="Fundo branco, luz equilibrada e enquadramento automático"
        >
          <Sparkles />
          Melhorar com IA
        </Button>
        {!onEnhance && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            em breve
          </span>
        )}
      </div>
      <ul className="list-disc pl-5 text-xs text-muted-foreground">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </div>
  );
}
