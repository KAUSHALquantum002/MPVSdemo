import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Calculator, RotateCcw } from "lucide-react";
import { classifyDelta, deltaFromPercents, formatDelta } from "@/lib/calc";
import { cn } from "@/lib/utils";

/** Worked example from the spec (illustrative inputs, not project results). */
const EXAMPLE = { target: "86", clean: "84" };

const READING = {
  positive: { text: "Target-aware development selection performed better on target test data.", tone: "text-measured border-measured/50 bg-measured/10" },
  zero: { text: "Both strategies performed equally, possibly because they selected the same candidate.", tone: "text-foreground border-border bg-secondary/40" },
  negative: { text: "Clean development selection performed better.", tone: "text-test border-test/50 bg-test/10" },
} as const;

function parsePct(s: string): number | null {
  if (s.trim() === "") return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}

export function DeltaCalculator() {
  const reduce = useReducedMotion();
  const [target, setTarget] = useState(EXAMPLE.target);
  const [clean, setClean] = useState(EXAMPLE.clean);
  const t = parsePct(target);
  const c = parsePct(clean);
  const delta = t !== null && c !== null ? deltaFromPercents(t, c) : null;
  const reading = delta !== null ? classifyDelta(delta) : null;

  const field = (id: string, label: string, value: string, set: (v: string) => void, tone: string) => (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1.5 flex items-center rounded-lg border border-input bg-background/60 focus-within:ring-2 focus-within:ring-ring">
        <span aria-hidden className={cn("ml-3 h-2.5 w-2.5 rounded-full", tone)} />
        <input
          id={id}
          inputMode="decimal"
          type="number"
          min={0}
          max={100}
          step="0.1"
          value={value}
          onChange={(e) => set(e.target.value)}
          data-testid={`input-${id}`}
          aria-invalid={parsePct(value) === null}
          className="w-full bg-transparent px-3 py-2.5 font-mono text-lg tabular-nums outline-none"
        />
        <span className="pr-3 text-muted-foreground">%</span>
      </div>
      {parsePct(value) === null ? <span className="mt-1 block text-xs text-warning">Enter a percentage from 0 to 100.</span> : null}
    </label>
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold"><Calculator aria-hidden className="h-5 w-5 text-primary" /> Δ calculator</h3>
        <button
          type="button"
          onClick={() => { setTarget(EXAMPLE.target); setClean(EXAMPLE.clean); }}
          data-testid="button-reset-delta"
          className="no-print inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw aria-hidden className="h-3.5 w-3.5" /> Reset example
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("delta-target", "Target-selected accuracy on target test", target, setTarget, "bg-test")}
        {field("delta-clean", "Clean-selected accuracy on target test", clean, setClean, "bg-clean")}
      </div>
      <div className="mt-6 rounded-xl border border-border bg-background/50 p-5 text-center" aria-live="polite">
        <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Δ = {t ?? "?"} − {c ?? "?"}</div>
        <motion.div
          key={delta ?? "none"}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 font-mono text-5xl font-semibold tabular-nums sm:text-6xl"
          data-testid="text-delta-result"
        >
          {delta !== null ? formatDelta(delta, 2).replace(" pp", "") : "—"}
          <span className="ml-2 text-lg text-muted-foreground">percentage points</span>
        </motion.div>
        {reading ? (
          <p className={cn("mx-auto mt-4 max-w-md rounded-lg border px-3 py-2 text-sm", READING[reading].tone)}>
            <span className="font-semibold capitalize">{reading} Δ: </span>{READING[reading].text}
          </p>
        ) : null}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Calculator values are typed by you. They are not project results and carry no evidence level.
      </p>
    </div>
  );
}
