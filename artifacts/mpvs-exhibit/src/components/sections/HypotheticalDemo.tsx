import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FileJson, FlaskConical } from "lucide-react";
import { HYPOTHETICAL_SCENARIOS } from "@/data/hypotheticalResults";
import { FINAL_RESULTS } from "@/data/observedResults";
import { HypotheticalWatermark } from "@/components/evidence/HypotheticalWatermark";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { AllocationChip, HypotheticalGate, SectionShell } from "@/components/story-c/SectionShell";
import {
  AccuracyMemoryScatter, ComponentPrecisionChart, ConfidenceIntervalsChart, DeltaByConditionChart, DevWinnerComparison,
  InvalidRateChart, SelectionFrequencyChart, SelectionStabilityChart,
} from "@/components/story-c/HypoCharts";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { deltaFromPercents, formatBytes, formatDelta, formatGB, formatGiB, intervalIncludesZero } from "@/lib/calc";
import { cn } from "@/lib/utils";

function ScenarioPanel() {
  const reduce = useReducedMotion();
  const [id, setId] = useState<"A" | "B" | "C">("A");
  const s = HYPOTHETICAL_SCENARIOS.find((x) => x.id === id)!;
  const delta = deltaFromPercents(s.targetSelectedAccuracy, s.cleanSelectedAccuracy);
  const cand = (c: string | null) => (c ? <AllocationChip id={c} /> : <span className="text-sm italic text-muted-foreground">not specified in this example</span>);
  return (
    <HypotheticalWatermark title="Three possible findings">
      <div role="tablist" aria-label="Hypothetical scenario" className="no-print mb-4 flex flex-wrap gap-2">
        {HYPOTHETICAL_SCENARIOS.map((x) => (
          <button key={x.id} role="tab" type="button" aria-selected={x.id === id} onClick={() => setId(x.id)} data-testid={`tab-scenario-${x.id}`}
            className={cn("rounded-lg border px-3 py-2 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              x.id === id ? "border-hypothetical bg-hypothetical/20" : "border-border hover:border-hypothetical/50")}>
            <span className="font-mono text-xs text-hypothetical">Scenario {x.id}</span>
            <span className="block font-semibold">{x.title}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={id} role="tabpanel" initial={reduce ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -12 }}
          className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
          <dl className="grid grid-cols-[9rem_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Dataset</dt><dd>{s.dataset}</dd>
            <dt className="text-muted-foreground">Target</dt><dd>{s.target}</dd>
            <dt className="text-muted-foreground">Cap</dt>
            <dd>
              <Tooltip><TooltipTrigger asChild><button type="button" className="font-mono underline decoration-dotted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">{formatBytes(s.capBytes)} bytes</button></TooltipTrigger>
                <TooltipContent>{formatGB(s.capBytes)} · {formatGiB(s.capBytes)} · exactly {formatBytes(s.capBytes)} bytes</TooltipContent></Tooltip>
            </dd>
            <dt className="text-muted-foreground">Clean-selected</dt><dd>{cand(s.cleanSelected)}</dd>
            <dt className="text-muted-foreground">Target-selected</dt><dd>{cand(s.targetSelected)}</dd>
            <dt className="text-muted-foreground">Clean-sel. accuracy</dt><dd className="font-mono">{s.cleanSelectedAccuracy.toFixed(1)}%</dd>
            <dt className="text-muted-foreground">Target-sel. accuracy</dt><dd className="font-mono">{s.targetSelectedAccuracy.toFixed(1)}%</dd>
            <dt className="text-muted-foreground">95% interval</dt>
            <dd className="font-mono">{s.intervalLow !== null && s.intervalHigh !== null ? `${formatDelta(s.intervalLow)} to ${formatDelta(s.intervalHigh)}${intervalIncludesZero(s.intervalLow, s.intervalHigh) ? " (crosses zero)" : ""}` : <span className="font-sans italic text-muted-foreground">not specified in this example</span>}</dd>
          </dl>
          <div className="flex flex-col justify-center rounded-xl border border-hypothetical/40 bg-background/50 p-5 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Example Δ</span>
            <span className="font-mono text-5xl font-semibold text-hypothetical" data-testid="text-scenario-delta">{formatDelta(delta)}</span>
            <p className="mt-3 text-sm">“{s.interpretation}”</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </HypotheticalWatermark>
  );
}

export function HypotheticalDemo() {
  const hasFinal = FINAL_RESULTS.length > 0;
  return (
    <SectionShell
      id="evidence-demo"
      number="19"
      eyebrow="Hypothetical final-results demo"
      title={<span className="flex flex-col gap-3"><span className="inline-flex w-fit items-center gap-2 rounded-md border-2 border-hypothetical bg-hypothetical/15 px-3 py-1 font-mono text-sm font-bold tracking-widest text-hypothetical sm:text-base"><FlaskConical aria-hidden className="h-4 w-4" />HYPOTHETICAL — FOR EXPLANATION ONLY</span>How the final analysis will be read</span>}
      intro="These are rehearsal numbers. They are neither measured nor predicted — they exist so you can practice reading the real charts before the real numbers arrive."
      className="bg-hypothetical/[0.03]"
    >
      <div className="mb-6 flex flex-wrap items-start gap-3 rounded-xl border border-border bg-card/60 p-4 text-sm">
        <FileJson aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <p>When inference is complete, the final JSON is placed in <code className="font-mono text-xs">FINAL_RESULTS</code> inside <code className="font-mono text-xs">src/data/observedResults.ts</code> and replaces these sample values.</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-muted-foreground">
            Final measured results loaded: <EvidenceBadge level={hasFinal ? "measured" : "in_progress"} detail={hasFinal ? `${FINAL_RESULTS.length} result points` : "awaiting complete predictions"} />
          </p>
        </div>
      </div>
      <HypotheticalGate what="This entire demo">
        <div className="space-y-6">
          <ScenarioPanel />
          <div className="grid gap-6 lg:grid-cols-2">
            <AccuracyMemoryScatter />
            <DeltaByConditionChart />
            <SelectionFrequencyChart />
            <DevWinnerComparison />
            <ComponentPrecisionChart />
            <InvalidRateChart />
            <ConfidenceIntervalsChart />
            <SelectionStabilityChart />
          </div>
        </div>
      </HypotheticalGate>
    </SectionShell>
  );
}
