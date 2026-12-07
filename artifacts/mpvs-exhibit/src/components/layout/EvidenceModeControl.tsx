import type { EvidenceMode } from "@/data/types";
import { useEvidenceMode } from "@/components/evidence/EvidenceModeContext";
import { cn } from "@/lib/utils";

const OPTIONS: { value: EvidenceMode; label: string; short: string }[] = [
  { value: "actual", label: "Actual project evidence", short: "Actual" },
  { value: "hypothetical", label: "Hypothetical final-results demo", short: "Hypothetical" },
  { value: "both", label: "Show both", short: "Both" },
];

export function EvidenceModeControl({ className }: { className?: string }) {
  const { mode, setMode } = useEvidenceMode();
  return (
    <div role="radiogroup" aria-label="Evidence mode" className={cn("no-print flex items-center gap-2", className)}>
      <span className="hidden font-mono text-[11px] uppercase tracking-widest text-muted-foreground sm:inline">Evidence mode</span>
      <div className="flex rounded-full border border-border bg-background/60 p-0.5">
        {OPTIONS.map((o) => {
          const active = mode === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              title={o.label}
              data-testid={"button-evidence-" + o.value}
              onClick={() => setMode(o.value)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? o.value === "actual"
                    ? "bg-measured/20 text-measured"
                    : o.value === "hypothetical"
                      ? "bg-hypothetical/25 text-hypothetical"
                      : "bg-foreground/10 text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="lg:hidden">{o.short}</span>
              <span className="hidden lg:inline">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
