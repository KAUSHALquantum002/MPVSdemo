import { useState } from "react";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { ARCHITECTURE, CANDIDATES } from "@/data/candidates";
import { HYPOTHETICAL_CANDIDATE_ACCURACY } from "@/data/hypotheticalResults";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { HypotheticalWatermark } from "@/components/evidence/HypotheticalWatermark";
import { AllocationChip, HypotheticalGate, SectionShell } from "@/components/story-c/SectionShell";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { COMPONENTS, deltaFromPercents, differingComponents, formatBytes, formatDelta, formatGB, formatGiB, isIdentifiableComparison, parseCandidateId } from "@/lib/calc";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "Connector", a: "v-nf4_c-nf4_l-nf4", b: "v-nf4_c-fp16_l-nf4" },
  { label: "Vision", a: "v-nf4_c-fp16_l-nf4", b: "v-fp16_c-fp16_l-nf4" },
  { label: "Language", a: "v-fp16_c-fp16_l-nf4", b: "v-fp16_c-fp16_l-fp16" },
];
const TONE = { vision: "text-vision", connector: "text-connector", language: "text-language" } as const;

export function ComponentSensitivity() {
  const [a, setA] = useState(PRESETS[0].a);
  const [b, setB] = useState(PRESETS[0].b);
  const ca = CANDIDATES.find((c) => c.id === a)!;
  const cb = CANDIDATES.find((c) => c.id === b)!;
  const diff = differingComponents(a, b);
  const identifiable = isIdentifiableComparison(a, b);
  const pa = parseCandidateId(a), pb = parseCandidateId(b);
  const others = COMPONENTS.filter((k) => !diff.includes(k));
  const extra = cb.weightBytes - ca.weightBytes;
  const ha = HYPOTHETICAL_CANDIDATE_ACCURACY.find((h) => h.candidateId === a);
  const hb = HYPOTHETICAL_CANDIDATE_ACCURACY.find((h) => h.candidateId === b);

  const select = (id: string, value: string, set: (v: string) => void, label: string) => (
    <label htmlFor={id} className="block text-sm">
      <span className="font-medium">{label}</span>
      <select id={id} value={value} onChange={(e) => set(e.target.value)} data-testid={`select-${id}`}
        className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {CANDIDATES.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
      </select>
      <span className="mt-1.5 block"><AllocationChip id={value} /></span>
    </label>
  );

  return (
    <SectionShell id="sensitivity" number="20" eyebrow="Component-sensitivity explorer" title="Change one component, hold the rest still"
      intro="A comparison only says something about a component when that component is the only thing that changed. Pick two candidates and see whether the comparison earns that claim.">
      <div className="no-print mb-5 flex flex-wrap gap-2" role="group" aria-label="Preset one-component comparisons">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" onClick={() => { setA(p.a); setB(p.b); }} data-testid={`button-preset-${p.label.toLowerCase()}`}
            aria-pressed={a === p.a && b === p.b}
            className={cn("rounded-full border px-3 py-1.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              a === p.a && b === p.b ? "border-primary bg-primary/15" : "border-border hover:border-primary/50")}>
            {p.label} comparison
          </button>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
          {select("cand-a", a, setA, "Candidate A")}
          {select("cand-b", b, setB, "Candidate B")}
        </div>
        <div className="space-y-4">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-4">
              <dt className="text-xs text-muted-foreground">Component changed</dt>
              <dd className="mt-1 text-lg font-semibold" data-testid="text-component-changed">
                {diff.length === 0 ? "None — same candidate" : diff.map((k) => <span key={k} className={cn("mr-2 capitalize", TONE[k])}>{k} ({pa![k].toUpperCase()} → {pb![k].toUpperCase()})</span>)}
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <dt className="flex items-center justify-between gap-2 text-xs text-muted-foreground">Additional measured memory (B − A) <EvidenceBadge level="measured" /></dt>
              <dd className="mt-1">
                <Tooltip><TooltipTrigger asChild>
                  <button type="button" className="font-mono text-lg font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="text-extra-memory">
                    {extra >= 0 ? "+" : "−"}{formatGB(Math.abs(extra))}
                  </button></TooltipTrigger>
                  <TooltipContent>{extra >= 0 ? "+" : "−"}{formatBytes(Math.abs(extra))} bytes · {formatGiB(Math.abs(extra))}</TooltipContent>
                </Tooltip>
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <dt className="text-xs text-muted-foreground">All other components match?</dt>
              <dd className="mt-1 flex items-center gap-2 font-semibold">
                {diff.length === 1 ? <><CheckCircle2 aria-hidden className="h-5 w-5 text-measured" /> Yes — {others.join(" and ")} identical</> :
                  <><XCircle aria-hidden className="h-5 w-5 text-warning" /> No — {diff.length} components differ</>}
              </dd>
            </div>
            <div className={cn("rounded-xl border p-4", identifiable ? "border-measured/50 bg-measured/10" : "border-warning/50 bg-warning/10")}>
              <dt className="text-xs text-muted-foreground">Identifiable comparison?</dt>
              <dd className="mt-1 font-semibold" data-testid="text-identifiable">{identifiable ? "Yes — one-component comparison" : "No"}</dd>
            </div>
          </dl>
          {!identifiable ? (
            <p role="alert" className="flex gap-2 rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm">
              <AlertTriangle aria-hidden className="h-4 w-4 shrink-0 text-warning" />
              {diff.length === 0 ? "These are the same candidate; there is nothing to compare." : "More than one component changed, so any accuracy difference cannot be attributed to a single component. No causal component-sensitivity claim is made."}
            </p>
          ) : null}
          {diff.includes("connector") ? (
            <p className="flex gap-2 rounded-lg border border-connector/50 bg-connector/10 p-3 text-sm">
              <AlertTriangle aria-hidden className="h-4 w-4 shrink-0 text-connector" />
              Connector limitation: it controls only {ARCHITECTURE.connectorLinearModules} supported linear module (about {ARCHITECTURE.connectorStorageSharePercent}% of weight storage). A small difference may mean connector precision matters little — or that the connector is too small to create a measurable difference.
            </p>
          ) : null}
          <HypotheticalGate what="The accuracy difference">
            <HypotheticalWatermark title="Accuracy difference on target test (B − A)">
              {ha && hb ? (
                <p className="text-sm">
                  <span className="font-mono text-3xl font-semibold text-hypothetical">{formatDelta(deltaFromPercents(hb.targetTest, ha.targetTest))}</span>
                  <span className="ml-2 text-muted-foreground">({hb.targetTest.toFixed(1)}% vs {ha.targetTest.toFixed(1)}%)</span>
                  {!identifiable ? <span className="mt-1 block text-xs text-warning">Not interpretable as a single-component effect.</span> : null}
                </p>
              ) : <p className="text-sm text-muted-foreground">No example value for this pair.</p>}
            </HypotheticalWatermark>
          </HypotheticalGate>
        </div>
      </div>
    </SectionShell>
  );
}
