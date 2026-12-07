import { useState } from "react";
import { Info, RefreshCcw } from "lucide-react";
import { SectionShell, Panel } from "@/components/story-b/SectionShell";
import { CorruptionComparison } from "@/components/story-b/CorruptionComparison";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { CELEBA_CONDITIONS, POPE_COCO } from "@/data/datasets";
import type { CorruptionKind } from "@/data/types";
import { cn } from "@/lib/utils";

const REPRO = ["Same image", "Same corruption kind", "Same severity", "Same software behavior", "Same output pixels"];

export function CorruptionLab() {
  const [preset, setPreset] = useState<{ kind: CorruptionKind; value: number | null } | undefined>();
  return (
    <SectionShell id="corruption-lab" number={10} kicker="Bench" title="Image corruption lab"
      intro="A synthetic face stands in for real data. Darken it, blur it, and drag the divider to compare.">
      <div className="space-y-8">
        <Panel><CorruptionComparison preset={preset} /></Panel>
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">Conditions frozen for the CelebA core experiment</h3>
            <EvidenceBadge level="measured" detail="frozen protocol" />
          </div>
          <ol className="grid gap-2 sm:grid-cols-5">
            {CELEBA_CONDITIONS.map((c, i) => (
              <li key={c.severityId}>
                <button data-testid={`button-condition-${c.severityId}`} onClick={() => setPreset({ kind: c.kind, value: c.value })}
                  className={cn("w-full rounded-lg border p-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    c.kind === "clean" ? "border-clean/50" : c.kind === "darkness" ? "border-fp16/40 bg-darkness/50" : "border-blur/50 bg-blur/10")}>
                  <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                  <div className="font-semibold">{c.kind === "clean" ? "Clean" : c.kind === "darkness" ? `Darkness, factor ${c.value!.toFixed(2)}` : `Gaussian blur, radius ${c.value!.toFixed(2)}`}</div>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Panel label="Darkness"><p className="text-sm">A factor below 1 multiplies pixel brightness. A smaller factor produces a darker image.</p></Panel>
          <Panel label="Gaussian blur"><p className="text-sm">The radius controls how broadly nearby pixels are blended.</p></Panel>
          <Panel label="Reproducibility">
            <ol className="space-y-1 text-sm">
              {REPRO.map((r, i) => <li key={r} className="flex items-center gap-2"><span className="font-mono text-xs text-muted-foreground">{i < 4 ? "+" : "="}</span>{r}</li>)}
            </ol>
            <RefreshCcw className="mt-2 h-4 w-4 text-measured" aria-hidden />
          </Panel>
        </div>
        <div className="flex gap-3 rounded-lg border border-connector/50 bg-connector/10 p-4 text-sm">
          <Info className="h-5 w-5 shrink-0 text-connector" aria-hidden />
          <p><strong>POPE note.</strong> {POPE_COCO.corruptionNote} The project does not silently assume the same blur radius has the same visual effect across image resolutions.</p>
        </div>
      </div>
    </SectionShell>
  );
}
