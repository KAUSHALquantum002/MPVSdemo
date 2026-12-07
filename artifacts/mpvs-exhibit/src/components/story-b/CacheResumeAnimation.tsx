import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HardDrive, Play, PlugZap, Power, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CANDIDATES } from "@/data/candidates";
import { CELEBA_MANIFEST } from "@/data/datasets";
import { CACHE_RESUME_STORY as S } from "@/data/storyB";
import { formatBytes } from "@/lib/calc";
import { cn } from "@/lib/utils";

const STEPS = [
  { Icon: Play, t: `Candidate reaches ${formatBytes(S.interruptedAt)} predictions.` },
  { Icon: PlugZap, t: "Colab disconnects." },
  { Icon: Power, t: "The runtime restarts." },
  { Icon: HardDrive, t: "The cache is read from persistent storage." },
  { Icon: RotateCw, t: `Generation resumes at prediction ${formatBytes(S.resumeAt)}.` },
];

/** Illustrative walkthrough (not live data). */
export function CacheResumeAnimation() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (step >= STEPS.length - 1) { setPlaying(false); return; }
    const id = window.setTimeout(() => setStep((s) => s + 1), reduce ? 50 : 1100);
    return () => clearTimeout(id);
  }, [playing, step, reduce]);
  const total = CELEBA_MANIFEST.variantsPerCandidate;
  const focusIdx = CANDIDATES.findIndex((c) => c.id === S.illustrativeCandidate);
  const pctFor = (i: number) => {
    if (step < 0) return 0;
    const base = ((i * 37) % 9) / 9; // illustrative stagger
    return i === focusIdx ? (S.interruptedAt + (step >= 4 ? 260 : 0)) / total : Math.min(base * 0.35, 1);
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="rounded-full border border-planned/60 bg-planned/10 px-2 py-0.5 text-xs text-planned">Illustrative walkthrough — not live progress</span>
        <Button size="sm" className="no-print" data-testid="button-play-cache" onClick={() => { setStep(0); setPlaying(true); }}>
          <Play className="mr-1 h-4 w-4" aria-hidden />{step < 0 ? "Play timeout story" : "Replay"}
        </Button>
        <Button size="sm" variant="outline" className="no-print" disabled={playing || step >= STEPS.length - 1} data-testid="button-step-cache" onClick={() => setStep((s) => s + 1)}>Next step</Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <ul className={cn("space-y-2 rounded-lg p-1 transition-opacity", step >= 1 && step <= 2 && "opacity-40")} aria-label="Illustrative candidate cache progress">
          {CANDIDATES.map((c, i) => (
            <li key={c.id} className="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-3 text-xs">
              <span className={cn("truncate font-mono", i === focusIdx && "text-progress font-semibold")}>{c.id}</span>
              <div className="h-3 overflow-hidden rounded-full bg-muted">
                <motion.div className={cn("h-full origin-left rounded-full", i === focusIdx ? "bg-progress" : "bg-fp16/60")}
                  initial={false} animate={{ scaleX: pctFor(i) }} transition={{ duration: reduce ? 0 : 0.8 }} style={{ width: "100%" }} />
              </div>
            </li>
          ))}
        </ul>
        <ol className="space-y-2" aria-live="polite">
          {STEPS.map(({ Icon, t }, i) => (
            <li key={t} className={cn("flex items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors",
              i === step ? "border-progress bg-progress/10" : i < step ? "border-border text-muted-foreground" : "border-border/40 text-muted-foreground/60")}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden /><span><span className="font-mono text-xs">{i + 1}.</span> {t}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
