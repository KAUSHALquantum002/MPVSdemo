import type { ReactNode } from "react";
import { useState } from "react";
import { Fingerprint } from "lucide-react";
import { CANDIDATES } from "@/data/candidates";
import { FINGERPRINT } from "@/data/project";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { CopyButton } from "@/components/story-c/CopyButton";
import { AllocationChip, SectionShell, Term } from "@/components/story-c/SectionShell";

function Row({ k, v, copy }: { k: ReactNode; v: string | number | null; copy?: string }) {
  const missing = v === null;
  return (
    <div className="grid gap-1 border-b border-border/60 py-2.5 last:border-0 sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:gap-3">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
      <dd className={missing ? "text-sm italic text-planned" : "break-all font-mono text-sm"} data-testid={`text-fp-${copy ?? "row"}`}>{missing ? "Not loaded" : v}</dd>
      {copy ? <CopyButton value={missing ? null : String(v)} label={copy} /> : <span />}
    </div>
  );
}

export function ReproducibilityFingerprint() {
  const [cand, setCand] = useState(CANDIDATES[CANDIDATES.length - 1].id);
  const F = FINGERPRINT;
  return (
    <SectionShell id="reproducibility" number="24" eyebrow="Reproducibility panel" title="The experiment fingerprint"
      intro={<>Everything needed to rerun the same experiment and get the same answers. Missing hashes say “Not loaded” — they are never invented. See <Term term="Revision" /> and <Term term="Protocol freeze" />.</>}>
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-7">
        <Fingerprint aria-hidden className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 text-primary/5" />
        <div className="mb-4 flex flex-wrap items-center gap-2"><EvidenceBadge level="measured" detail="environment recorded" /></div>
        <div className="mb-5 grid gap-2 rounded-xl border border-border bg-background/40 p-4 sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:gap-3">
          <label htmlFor="fp-candidate" className="text-xs uppercase tracking-wide text-muted-foreground">Candidate ID</label>
          <div className="space-y-1.5">
            <select id="fp-candidate" value={cand} onChange={(e) => setCand(e.target.value)} data-testid="select-fp-candidate"
              className="w-full rounded-md border border-input bg-background px-2 py-1.5 font-mono text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {CANDIDATES.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
            </select>
            <AllocationChip id={cand} />
          </div>
          <CopyButton value={cand} label="candidate id" />
        </div>
        <dl>
          <Row k="Model ID" v={F.modelId} />
          <Row k="Model revision" v={F.modelRevision} copy="model revision" />
          <Row k="Protocol hash" v={F.protocolHash} copy="protocol hash" />
          <Row k="Manifest hash" v={F.manifestHash} copy="manifest hash" />
          <Row k="Runtime signature" v={F.runtimeSignature} copy="runtime signature" />
          <Row k="Seed" v={F.seed} />
          {Object.entries(F.packages).map(([name, ver]) => <Row key={name} k={name} v={ver} />)}
          <Row k="GPU" v={F.gpu} />
          <Row k="Batch size" v={F.batchSize} />
          <Row k="Quantization" v={F.quantization} />
          <Row k="Answer parser" v={F.parserId} />
        </dl>
      </div>
    </SectionShell>
  );
}
