import type { Component, Precision } from "@/data/types";
import { cn } from "@/lib/utils";

export const COMPONENT_META: Record<Component, { label: string; color: string; ring: string }> = {
  vision: { label: "Vision", color: "text-vision", ring: "border-vision" },
  connector: { label: "Connector", color: "text-connector", ring: "border-connector" },
  language: { label: "Language", color: "text-language", ring: "border-language" },
};

export interface Allocation { vision: Precision; connector: Precision; language: Precision }

export function PrecisionToggles({ value, onChange, size = "lg" }: { value: Allocation; onChange: (a: Allocation) => void; size?: "lg" | "sm" }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {(Object.keys(COMPONENT_META) as Component[]).map((k) => (
        <fieldset key={k} className={cn("rounded-xl border-2 bg-card/60 p-3", COMPONENT_META[k].ring)}>
          <legend className={cn("px-1 font-mono text-xs uppercase tracking-widest", COMPONENT_META[k].color)}>{COMPONENT_META[k].label}</legend>
          <div role="radiogroup" aria-label={COMPONENT_META[k].label + " precision"} className="grid grid-cols-2 gap-1.5">
            {(["fp16", "nf4"] as Precision[]).map((p) => {
              const on = value[k] === p;
              return (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  data-testid={"toggle-" + k + "-" + p}
                  onClick={() => onChange({ ...value, [k]: p })}
                  className={cn(
                    "rounded-lg border font-mono font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    size === "lg" ? "py-3 text-lg" : "py-1.5 text-sm",
                    on
                      ? p === "fp16" ? "border-fp16 bg-fp16/25 text-fp16" : "border-nf4 bg-nf4/25 text-nf4"
                      : "border-border text-muted-foreground hover:border-foreground/40",
                  )}
                >
                  {p.toUpperCase()}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
