import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Ban, Clock, FlaskConical, Hourglass, Trophy } from "lucide-react";
import { CANDIDATES, PRIMARY_CAPS } from "@/data/candidates";
import { CELEBA_CONDITIONS } from "@/data/datasets";
import { FINAL_RESULTS } from "@/data/observedResults";
import { HYPOTHETICAL_CANDIDATE_ACCURACY } from "@/data/hypotheticalResults";
import { EXPERIMENT_PROGRESS } from "@/data/experimentProgress";
import type { Precision } from "@/data/types";
import { buildCandidateId, eligibleCandidates, findCandidate, isCapUseful, isEligible, isExperimentComplete, mixedAccuracy, progressSummary, selectWinner } from "@/lib/calc";
import { useEvidenceMode } from "@/components/evidence/EvidenceModeContext";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { HypotheticalWatermark } from "@/components/evidence/HypotheticalWatermark";
import { EvidenceModeControl } from "@/components/layout/EvidenceModeControl";
import { ByteValue } from "@/components/layout/ByteValue";
import { PrecisionToggles, type Allocation } from "@/components/explorer/PrecisionToggles";
import { PrecisionAllocationDiagram } from "@/components/explorer/PrecisionAllocationDiagram";
import { MemoryCapSlider, CAP_MIN, CAP_MAX } from "@/components/explorer/MemoryCapSlider";
import { MemoryBar } from "@/components/explorer/MemoryBar";
import { CandidateGrid } from "@/components/explorer/CandidateGrid";
import { AccuracyMemoryScatter } from "@/components/explorer/AccuracyMemoryScatter";
import { cn } from "@/lib/utils";

const STRATEGIES = [
  { id: "clean", label: "Clean-selected", share: 0, desc: "Best eligible candidate on clean development images." },
  { id: "target", label: "Target-selected", share: 1, desc: "Best eligible candidate on development images with the target corruption." },
  { id: "mixed25", label: "Mixed 25%", share: 0.25, desc: "Fixed group-level mixture with 25% target-condition groups." },
  { id: "mixed50", label: "Mixed 50%", share: 0.5, desc: "Fixed group-level mixture with 50% target-condition groups." },
  { id: "mixed75", label: "Mixed 75%", share: 0.75, desc: "Fixed group-level mixture with 75% target-condition groups." },
] as const;
type StrategyId = (typeof STRATEGIES)[number]["id"];

const prec = (v: string | null, d: Precision): Precision => (v === "fp16" || v === "nf4" ? v : d);

function readParams() {
  const q = new URLSearchParams(window.location.search);
  const cap = Number(q.get("cap"));
  const cond = q.get("condition");
  const strat = q.get("strategy");
  return {
    alloc: { vision: prec(q.get("vision"), "fp16"), connector: prec(q.get("connector"), "fp16"), language: prec(q.get("language"), "nf4") } as Allocation,
    cap: Number.isFinite(cap) && cap >= CAP_MIN && cap <= CAP_MAX ? cap : PRIMARY_CAPS.low.bytes,
    condition: CELEBA_CONDITIONS.some((c) => c.severityId === cond && c.kind !== "clean") ? (cond as string) : CELEBA_CONDITIONS.find((c) => c.kind !== "clean")!.severityId,
    strategy: (STRATEGIES.some((s) => s.id === strat) ? strat : "clean") as StrategyId,
  };
}

export default function Explorer() {
  const init = useMemo(readParams, []);
  const [alloc, setAlloc] = useState<Allocation>(init.alloc);
  const [cap, setCap] = useState(init.cap);
  const [condition, setCondition] = useState(init.condition);
  const [strategy, setStrategy] = useState<StrategyId>(init.strategy);
  const { isVisible } = useEvidenceMode();

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("cap", String(cap));
    url.searchParams.set("vision", alloc.vision);
    url.searchParams.set("connector", alloc.connector);
    url.searchParams.set("language", alloc.language);
    url.searchParams.set("condition", condition);
    url.searchParams.set("strategy", strategy);
    window.history.replaceState(null, "", url.toString());
  }, [alloc, cap, condition, strategy]);

  const id = buildCandidateId(alloc.vision, alloc.connector, alloc.language);
  const cand = findCandidate(CANDIDATES, id)!;
  const pool = eligibleCandidates(CANDIDATES, cap);
  const useful = isCapUseful(CANDIDATES, cap);
  const cond = CELEBA_CONDITIONS.find((c) => c.severityId === condition)!;
  const strat = STRATEGIES.find((s) => s.id === strategy)!;
  const prog = progressSummary(EXPERIMENT_PROGRESS.candidates, EXPERIMENT_PROGRESS.totalPerCandidate);
  const complete = isExperimentComplete(EXPERIMENT_PROGRESS.status, prog);
  const finalHere = FINAL_RESULTS.filter((r) => r.condition === cond.label && r.capBytes === cap && r.evidence === "measured");

  const winners = useMemo(() => STRATEGIES.map((s) => {
    const rows = pool.map((c) => {
      const h = HYPOTHETICAL_CANDIDATE_ACCURACY.find((x) => x.candidateId === c.id)!;
      return { candidateId: c.id, weightBytes: c.weightBytes, accuracy: mixedAccuracy(h.cleanDev, h.targetDev, s.share), order: CANDIDATES.indexOf(c), testAcc: h.targetTest };
    });
    const w = selectWinner(rows);
    return { s, w, test: w ? HYPOTHETICAL_CANDIDATE_ACCURACY.find((x) => x.candidateId === w.candidateId)!.targetTest : null };
  }), [pool]);
  const active = winners.find((x) => x.s.id === strategy)!;

  return (
    <main className="lab-grid min-h-[100dvh]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">Experiment Explorer · sandbox</p>
            <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Run the selection yourself.</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">Measured facts (storage, eligibility) are always shown. Selection outcomes only appear from real final results, or as clearly marked hypothetical examples.</p>
          </div>
          <EvidenceModeControl />
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
          <aside className="space-y-5" aria-label="Explorer controls">
            <div>
              <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">1 · Precision allocation</h2>
              <PrecisionToggles value={alloc} onChange={setAlloc} size="sm" />
            </div>
            <div>
              <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">2 · Memory cap</h2>
              <MemoryCapSlider capBytes={cap} onChange={setCap} />
            </div>
            <div>
              <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">3 · Target corruption</h2>
              <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Target corruption condition">
                {CELEBA_CONDITIONS.filter((c) => c.kind !== "clean").map((c) => (
                  <button key={c.severityId} type="button" role="radio" aria-checked={condition === c.severityId} onClick={() => setCondition(c.severityId)} data-testid={"button-condition-" + c.severityId}
                    className={cn("rounded-lg border px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", condition === c.severityId ? (c.kind === "darkness" ? "border-fp16 bg-darkness" : "border-blur bg-blur/20") : "border-border text-muted-foreground hover:text-foreground")}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">4 · Selection strategy</h2>
              <div className="space-y-1.5" role="radiogroup" aria-label="Selection strategy">
                {STRATEGIES.map((s) => (
                  <button key={s.id} type="button" role="radio" aria-checked={strategy === s.id} onClick={() => setStrategy(s.id)} data-testid={"button-strategy-" + s.id}
                    className={cn("w-full rounded-lg border px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", strategy === s.id ? "border-dev bg-dev/15" : "border-border hover:border-foreground/40")}>
                    <span className="text-sm font-semibold">{s.label}</span>
                    <span className="block text-xs text-muted-foreground">{s.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <section className="space-y-5" aria-label="Explorer results">
            <div className="rounded-2xl border border-border bg-card/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-lg font-bold" data-testid="text-explorer-candidate">{id}</p>
                <EvidenceBadge level="measured" detail="on NVIDIA T4" />
              </div>
              <div className="mt-4"><PrecisionAllocationDiagram allocation={alloc} compact /></div>
              <div className="mt-4"><MemoryBar bytes={cand.weightBytes} capBytes={cap} /></div>
              <p className="mt-3 text-sm">
                {isEligible(cand, cap) ? "This candidate is eligible under the cap." : "This candidate exceeds the cap and cannot be selected by any strategy."}{" "}
                {pool.length} eligible at <ByteValue bytes={cap} compact />.
              </p>
            </div>

            <CandidateGrid capBytes={cap} selectedId={id} onSelect={(cid) => { const c = findCandidate(CANDIDATES, cid); if (c) setAlloc({ vision: c.vision, connector: c.connector, language: c.language }); }} />

            {!useful ? (
              <div className="flex gap-3 rounded-xl border border-warning/60 bg-warning/10 p-4" role="alert">
                <Ban className="h-5 w-5 shrink-0 text-warning" aria-hidden />
                <p>Fewer than two candidates are eligible, so no selection can be simulated. Raise the cap.</p>
              </div>
            ) : (
              <>
                {isVisible("measured") ? (
                  finalHere.length > 0 ? (
                    <div className="rounded-xl border border-measured/50 bg-card/70 p-4">
                      <div className="mb-2 flex items-center justify-between"><h3 className="font-semibold">Final results for {cond.label}</h3><EvidenceBadge level="measured" /></div>
                      <ul className="space-y-1 font-mono text-sm">{finalHere.map((r) => <li key={r.strategy + r.candidateId}>{r.strategy}: {r.candidateId} · {r.accuracyPercent}%</li>)}</ul>
                    </div>
                  ) : (
                    <div className="flex gap-3 rounded-xl border border-progress/50 bg-progress/10 p-4">
                      <Hourglass className="h-5 w-5 shrink-0 text-progress" aria-hidden />
                      <div>
                        <p className="flex flex-wrap items-center gap-2 font-semibold">Awaiting complete predictions <EvidenceBadge level="in_progress" /></p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {complete ? "The experiment is marked complete, but no final result is recorded for this cap and condition yet." : "The final sweep is still running (" + prog.percent.toFixed(1) + "% of " + prog.required.toLocaleString("en-US") + " predictions recorded). Real selection outcomes for " + strat.label + " on " + cond.label + " appear here once every candidate covers the identical variant set."}{" "}
                          <Link href="/" onClick={() => window.setTimeout(() => document.getElementById("cache")?.scrollIntoView(), 120)} className="inline-flex items-center gap-1 underline underline-offset-4" data-testid="link-progress-board"><Clock className="h-3.5 w-3.5" aria-hidden />See the progress board</Link>
                        </p>
                      </div>
                    </div>
                  )
                ) : null}

                {isVisible("hypothetical") ? (
                  <>
                    <HypotheticalWatermark title={"Selection outcome · " + strat.label + " · " + cond.label}>
                      <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
                        <div>
                          <p className="flex items-center gap-2 text-xs text-muted-foreground"><Trophy className="h-4 w-4 text-hypothetical" aria-hidden />Winner under this strategy</p>
                          <p className="mt-1 font-mono text-lg font-bold">{active.w?.candidateId}</p>
                          <p className="mt-1 text-sm">Development accuracy {active.w?.accuracy}% · target-test accuracy {active.test}%</p>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[300px] text-xs">
                            <thead className="text-left text-muted-foreground"><tr><th className="p-1">Strategy</th><th className="p-1">Selected</th><th className="p-1 text-right">Test %</th></tr></thead>
                            <tbody>{winners.map(({ s, w, test }) => <tr key={s.id} className={cn("border-t border-border/50", s.id === strategy && "bg-hypothetical/10")}><td className="p-1">{s.label}</td><td className="p-1 font-mono">{w?.candidateId}</td><td className="p-1 text-right font-mono">{test}</td></tr>)}</tbody>
                          </table>
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">Sample data has one target column, so every target condition shows the same illustrative values. Mixed strategies blend clean and target sample accuracies by group share. Tie-breaking: higher development accuracy, then lower measured storage, then frozen candidate order.</p>
                    </HypotheticalWatermark>
                    <AccuracyMemoryScatter capBytes={cap} highlightId={id} />
                  </>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-hypothetical/60 p-4 text-sm">
                    <p className="flex items-center gap-2"><FlaskConical className="h-4 w-4 text-hypothetical" aria-hidden />Want to see how the outcome will be read? Switch to a mode that includes the hypothetical demo.</p>
                    <HypoSwitch />
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function HypoSwitch() {
  const { setMode } = useEvidenceMode();
  return (
    <button type="button" onClick={() => setMode("both")} data-testid="button-switch-both" className="no-print rounded-md border border-hypothetical px-3 py-1.5 text-hypothetical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Show both</button>
  );
}
