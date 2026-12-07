import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ImageIcon } from "lucide-react";
import { SPLIT_GROUP_VARIANTS } from "@/data/storyB";
import { cn } from "@/lib/utils";

type Mode = "incorrect" | "correct";

/** Incorrect (corrupt-then-split) vs correct (split-then-corrupt) flow. */
export function SplitFlowDiagram() {
  const [mode, setMode] = useState<Mode>("incorrect");
  const reduce = useReducedMotion();
  const dest = (i: number) => (mode === "correct" ? "development" : i === 0 ? "development" : i === 2 ? "test" : i % 2 ? "development" : "test");
  return (
    <div className="rounded-xl border border-border bg-card/70 p-5">
      <div role="tablist" aria-label="Split order" className="no-print mb-5 inline-flex rounded-lg border border-border p-1">
        {(["incorrect", "correct"] as Mode[]).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} data-testid={`tab-split-${m}`} onClick={() => setMode(m)}
            className={cn("rounded-md px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              mode === m ? (m === "incorrect" ? "bg-warning/20 text-warning" : "bg-measured/20 text-measured") : "text-muted-foreground")}>
            {m === "incorrect" ? "Incorrect: corrupt, then split" : "Correct: split, then corrupt"}
          </button>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-[auto_1fr]">
        <div className="flex items-center gap-3 rounded-lg border border-border bg-background/50 p-4 md:flex-col md:justify-center">
          <ImageIcon className="h-8 w-8 text-clean" aria-hidden />
          <div className="text-sm font-semibold">Original image</div>
          {mode === "correct" ? <span className="rounded-full bg-dev/20 px-2 py-0.5 text-xs text-dev">Assigned: development</span> : null}
        </div>
        <ul className="space-y-2 border-l border-dashed border-border pl-4" aria-label="Transformed versions and their split">
          {SPLIT_GROUP_VARIANTS.map((v, i) => {
            const d = dest(i);
            return (
              <motion.li key={`${mode}-${v}`} initial={reduce ? false : { opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                className="flex items-center justify-between gap-3 rounded-md bg-background/40 px-3 py-2 text-sm">
                <span>├── {v}</span>
                <span className={cn("rounded-full border px-2 py-0.5 font-mono text-xs", d === "test" ? "border-test/60 text-test" : "border-dev/60 text-dev")}>
                  {d}
                </span>
              </motion.li>
            );
          })}
        </ul>
      </div>
      {mode === "incorrect" ? (
        <div role="alert" className="mt-5 flex gap-3 rounded-lg border-2 border-warning bg-warning/10 p-4 text-warning">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
          <p className="font-semibold">Leakage: The experiment has indirectly seen the same image during development.</p>
        </div>
      ) : (
        <div className="mt-5 flex gap-3 rounded-lg border border-measured/60 bg-measured/10 p-4 text-measured">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
          <p>Assign the original image or identity to pilot, development, or test first. Keep all questions and all transformed versions in that same split.</p>
        </div>
      )}
    </div>
  );
}
