import { CheckCircle2, CircleDashed, FlaskConical, Loader } from "lucide-react";
import type { EvidenceLevel } from "@/data/types";
import { cn } from "@/lib/utils";

const CONFIG: Record<EvidenceLevel, { label: string; className: string; Icon: typeof CheckCircle2 }> = {
  measured: { label: "Measured", className: "bg-measured/15 text-measured border-measured/50", Icon: CheckCircle2 },
  in_progress: { label: "In progress", className: "bg-progress/15 text-progress border-progress/50", Icon: Loader },
  hypothetical: { label: "Hypothetical example", className: "bg-hypothetical/15 text-hypothetical border-hypothetical/60", Icon: FlaskConical },
  planned: { label: "Planned", className: "bg-planned/15 text-planned border-planned/50", Icon: CircleDashed },
};

export function evidenceLabel(level: EvidenceLevel): string {
  return CONFIG[level].label;
}

/** Evidence badge. Uses icon + text, never color alone. `detail` appends e.g. "on NVIDIA T4". */
export function EvidenceBadge({ level, detail, className }: { level: EvidenceLevel; detail?: string; className?: string }) {
  const { label, className: tone, Icon } = CONFIG[level];
  return (
    <span
      data-evidence={level}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap print:border-black print:text-black",
        tone,
        className,
      )}
    >
      <Icon aria-hidden className="h-3.5 w-3.5" />
      {label}
      {detail ? <span className="font-normal opacity-90"> {detail}</span> : null}
    </span>
  );
}
