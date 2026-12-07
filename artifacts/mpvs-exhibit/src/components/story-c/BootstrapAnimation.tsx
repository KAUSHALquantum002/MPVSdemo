import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Play, RotateCcw, Shuffle } from "lucide-react";
import {
  drawClusterResample, intervalIncludesZero, makeToyClusters, mulberry32, pairedDeltaPP, percentileInterval, round, toyDevWinner,
} from "@/lib/calc";
import { cn } from "@/lib/utils";

/** Toy demonstration settings — NOT project data. */
const TOY_SEED = 20240;
const TOY_GROUPS = 36;
const DEMO_RESAMPLES = 100;
const TOY_NAMES = ["Toy candidate X", "Toy candidate Y", "Toy candidate Z"];
const TOY_TONES = ["bg-fp16", "bg-nf4", "bg-connector"];

interface Draw { indices: number[]; delta: number; winner: number }

function precompute(): { base: number; draws: Draw[]; clusters: ReturnType<typeof makeToyClusters> } {
  const clusters = makeToyClusters(TOY_SEED, TOY_GROUPS);
  const rand = mulberry32(TOY_SEED + 1);
  const draws: Draw[] = [];
  for (let i = 0; i < DEMO_RESAMPLES; i++) {
    const indices = drawClusterResample(clusters.length, rand);
    const sample = indices.map((k) => clusters[k]);
    draws.push({ indices, delta: pairedDeltaPP(sample), winner: toyDevWinner(sample) });
  }
  return { base: pairedDeltaPP(clusters), draws, clusters };
}

export function BootstrapAnimation() {
  const reduce = useReducedMotion();
  const { base, draws, clusters } = useMemo(precompute, []);
  const [shown, setShown] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const run = () => {
    if (timer.current) window.clearInterval(timer.current);
    if (reduce) { setShown(DEMO_RESAMPLES); return; }
    setShown(0);
    setRunning(true);
    timer.current = window.setInterval(() => {
      setShown((s) => {
        if (s + 1 >= DEMO_RESAMPLES) {
          if (timer.current) window.clearInterval(timer.current);
          setRunning(false);
          return DEMO_RESAMPLES;
        }
        return s + 1;
      });
    }, 45);
  };
  const reset = () => { if (timer.current) window.clearInterval(timer.current); setRunning(false); setShown(0); };

  const visible = draws.slice(0, shown);
  const ci = visible.length >= 2 ? percentileInterval(visible.map((d) => d.delta)) : null;
  const current = visible[visible.length - 1];
  const counts = new Map<number, number>();
  current?.indices.forEach((k) => counts.set(k, (counts.get(k) ?? 0) + 1));
  const wins = [0, 0, 0];
  visible.forEach((d) => { wins[d.winner]++; });

  // histogram bins for the dot plot
  const all = draws.map((d) => d.delta);
  const min = Math.floor(Math.min(...all, -1)), max = Math.ceil(Math.max(...all, 1));
  const span = max - min || 1;
  const binW = 0.5;
  const bins = new Map<number, number>();
  const dots = visible.map((d) => {
    const b = Math.round(d.delta / binW);
    const n = bins.get(b) ?? 0;
    bins.set(b, n + 1);
    return { x: ((b * binW - min) / span) * 100, y: n };
  });
  const pct = (v: number) => ((v - min) / span) * 100;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Bootstrap simulation</h3>
          <p className="text-xs font-semibold uppercase tracking-wider text-planned">Demonstration with toy data — not project data</p>
        </div>
        <div className="no-print flex gap-2">
          <button type="button" onClick={run} disabled={running} data-testid="button-run-bootstrap"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            <Play aria-hidden className="h-4 w-4" /> Run bootstrap simulation
          </button>
          <button type="button" onClick={reset} aria-label="Reset bootstrap simulation" data-testid="button-reset-bootstrap"
            className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <RotateCcw aria-hidden className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-medium"><Shuffle aria-hidden className="h-4 w-4 text-primary" /> Groups drawn in resample {shown || "—"}</p>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9" role="img" aria-label={current ? `Resample ${shown}: ${counts.size} distinct groups drawn out of ${clusters.length}, some repeated` : "No resample drawn yet"}>
            {clusters.map((c) => {
              const n = counts.get(c.id) ?? 0;
              return (
                <div key={c.id} className={cn("relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-md border text-[10px] transition-colors",
                  n > 0 ? "border-primary/70 bg-primary/15" : "border-border bg-background/40 opacity-50")}>
                  <div className="flex gap-0.5">{c.a.map((_, i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-foreground/60" />)}</div>
                  {n > 1 ? <span className="absolute -right-1 -top-1 rounded-full bg-connector px-1 font-mono text-[9px] font-bold text-background">×{n}</span> : null}
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Each tile is one group (an identity or original image); dots are its questions. A drawn group brings all of its items with it, and a group drawn twice counts twice (×2).
          </p>
        </div>

        <div>
          <div className="relative h-44 rounded-lg border border-border bg-background/40" role="img"
            aria-label={ci ? `Distribution of ${shown} toy resampled deltas; 95% interval ${round(ci.low, 1)} to ${round(ci.high, 1)} percentage points` : "Empty distribution; run the simulation"}>
            <div className="absolute inset-x-3 bottom-6 top-3">
              <div className="absolute bottom-0 top-0 w-px bg-warning/70" style={{ left: `${pct(0)}%` }} />
              <span className="absolute -bottom-5 -translate-x-1/2 font-mono text-[10px] text-warning" style={{ left: `${pct(0)}%` }}>0</span>
              {ci ? <div className="absolute bottom-0 h-1 rounded bg-measured/70" style={{ left: `${pct(ci.low)}%`, width: `${pct(ci.high) - pct(ci.low)}%` }} /> : null}
              <div className="absolute bottom-0 top-0 w-0.5 bg-primary" style={{ left: `${pct(base)}%` }} />
              {dots.map((d, i) => (
                <motion.span key={i} initial={reduce ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
                  className="absolute h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-foreground/80" style={{ left: `${d.x}%`, bottom: `${4 + d.y * 7}px` }} />
              ))}
            </div>
            <span className="absolute bottom-1 left-2 font-mono text-[10px] text-muted-foreground">{min} pp</span>
            <span className="absolute bottom-1 right-2 font-mono text-[10px] text-muted-foreground">{max} pp</span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm" aria-live="polite">
            <div className="rounded-lg border border-border p-3"><dt className="text-xs text-muted-foreground">Point estimate (toy)</dt><dd className="font-mono text-lg" data-testid="text-boot-point">{round(base, 2).toFixed(2)} pp</dd></div>
            <div className="rounded-lg border border-border p-3"><dt className="text-xs text-muted-foreground">95% interval ({shown}/{DEMO_RESAMPLES})</dt><dd className="font-mono text-lg" data-testid="text-boot-ci">{ci ? `${ci.low.toFixed(2)} to ${ci.high.toFixed(2)}` : "—"}</dd></div>
            <div className="col-span-2 rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Does the interval include zero?</dt>
              <dd className="font-medium" data-testid="text-boot-zero">
                {ci ? (intervalIncludesZero(ci.low, ci.high) ? "Yes — this toy result would be statistically inconclusive." : "No — in this toy example the interval excludes zero.") : "Run the simulation to see."}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium">Selection stability (toy): how often each candidate wins when development groups are resampled</p>
        <ul className="mt-2 space-y-2">
          {TOY_NAMES.map((name, k) => {
            const p = shown ? (wins[k] / shown) * 100 : 0;
            return (
              <li key={name} className="grid grid-cols-[8.5rem_1fr_3.5rem] items-center gap-2 text-sm">
                <span className="text-muted-foreground">{name}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
                  <motion.div className={cn("h-full origin-left rounded-full", TOY_TONES[k])} animate={{ scaleX: p / 100 }} initial={false} transition={{ duration: reduce ? 0 : 0.2 }} />
                </div>
                <span className="text-right font-mono tabular-nums">{p.toFixed(0)}%</span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-5 rounded-lg border border-planned/40 bg-planned/10 p-3 text-xs text-muted-foreground">
        This widget draws {DEMO_RESAMPLES} visual resamples from deterministic, seeded toy data so you can watch the method work. The actual project analysis uses the frozen project resample count recorded in the analysis protocol, on real paired predictions.
      </p>
    </div>
  );
}
