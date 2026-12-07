import { useState } from "react";
import { Ban, LayoutGrid, Play, Table2 } from "lucide-react";
import { CANDIDATES, PRIMARY_CAPS } from "@/data/candidates";
import { buildCandidateId, eligibleCandidates, findCandidate, isCapUseful, isEligible } from "@/lib/calc";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { SectionShell } from "@/components/layout/SectionShell";
import { PrecisionToggles, type Allocation } from "@/components/explorer/PrecisionToggles";
import { PrecisionAllocationDiagram } from "@/components/explorer/PrecisionAllocationDiagram";
import { MemoryBar } from "@/components/explorer/MemoryBar";
import { MemoryCapSlider } from "@/components/explorer/MemoryCapSlider";
import { CandidateGrid } from "@/components/explorer/CandidateGrid";
import { CandidateComparisonTable } from "@/components/explorer/CandidateComparisonTable";
import { parseCandidateId } from "@/lib/calc";
import { cn } from "@/lib/utils";

export function PrecisionAllocatorSection() {
  const [alloc, setAlloc] = useState<Allocation>({ vision: "fp16", connector: "fp16", language: "nf4" });
  const [cap, setCap] = useState<number>(PRIMARY_CAPS.low.bytes);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [ran, setRan] = useState(false);
  const id = buildCandidateId(alloc.vision, alloc.connector, alloc.language);
  const cand = findCandidate(CANDIDATES, id);
  const ok = cand ? isEligible(cand, cap) : false;
  const useful = isCapUseful(CANDIDATES, cap);
  const pool = eligibleCandidates(CANDIDATES, cap);
  const quantized = (["vision", "connector", "language"] as const).filter((k) => alloc[k] === "nf4");
  const names = { vision: "vision encoder", connector: "connector", language: "language backbone" };
  const pick = (cid: string) => { const p = parseCandidateId(cid); if (p) setAlloc(p); };

  return (
    <SectionShell id="allocator" index="04" eyebrow="Try it" title="Allocate the precision yourself."
      lede="Flip each component between FP16 and NF4, then move the memory cap. Every number here is measured weight storage, not an estimate from labels.">
      <PrecisionToggles value={alloc} onChange={(a) => { setAlloc(a); setRan(false); }} />
      <div className="mt-5 rounded-2xl border border-border bg-card/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Candidate ID · v-{"{vision}"}_c-{"{connector}"}_l-{"{language}"}</p>
            <p className="mt-1 font-mono text-xl font-bold sm:text-2xl" data-testid="text-candidate-id" aria-live="polite">{id}</p>
          </div>
          <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold", ok ? "border-measured/60 bg-measured/15 text-measured" : "border-warning/60 bg-warning/15 text-warning")} data-testid="status-candidate-eligible">
            {ok ? "Eligible under this cap" : <><Ban className="h-4 w-4" aria-hidden />Over this cap</>}
          </span>
        </div>
        <div className="mt-4"><PrecisionAllocationDiagram allocation={alloc} compact /></div>
        <div className="mt-4">{cand ? <MemoryBar bytes={cand.weightBytes} capBytes={cap} /> : null}</div>
        <p className="mt-3 text-sm text-muted-foreground">
          {quantized.length === 0 ? "Nothing is quantized: every supported linear weight stays in FP16. This is the full-precision reference."
            : "Quantized to NF4: " + quantized.map((k) => names[k]).join(", ") + ". " + (quantized.length === 3 ? "This is the smallest candidate." : "The remaining components keep FP16 weights.") + " The output head stays FP16 in every case."}{" "}
          <EvidenceBadge level="measured" detail="on NVIDIA T4" />
        </p>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="space-y-4">
          <MemoryCapSlider capBytes={cap} onChange={(b) => { setCap(b); setRan(false); }} />
          <div className="rounded-xl border border-border bg-card/70 p-4">
            <button type="button" disabled={!useful} onClick={() => setRan(true)} data-testid="button-run-simulator"
              className="no-print inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {useful ? <Play className="h-4 w-4" aria-hidden /> : <Ban className="h-4 w-4" aria-hidden />}
              {useful ? "Form the eligible pool" : "Blocked: fewer than two eligible candidates"}
            </button>
            {ran && useful ? (
              <p className="mt-3 text-sm" role="status">
                {pool.length} candidates enter development selection: <span className="font-mono text-xs">{pool.map((p) => p.id).join(", ")}</span>. Every strategy compares exactly this pool.
              </p>
            ) : null}
          </div>
        </div>
        <div>
          <div className="no-print mb-2 flex justify-end gap-1" role="group" aria-label="Candidate view">
            {([["grid", LayoutGrid, "Cards"], ["table", Table2, "Table"]] as const).map(([v, Icon, l]) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} data-testid={"button-view-" + v}
                className={cn("inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", view === v ? "border-primary bg-primary/15" : "border-border text-muted-foreground")}>
                <Icon className="h-3.5 w-3.5" aria-hidden />{l}
              </button>
            ))}
          </div>
          {view === "grid" ? <CandidateGrid capBytes={cap} selectedId={id} onSelect={pick} /> : <CandidateComparisonTable capBytes={cap} selectedId={id} />}
        </div>
      </div>
    </SectionShell>
  );
}
