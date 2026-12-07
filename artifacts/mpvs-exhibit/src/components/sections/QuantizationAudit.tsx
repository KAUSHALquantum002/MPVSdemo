import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Pause, Play, ShieldCheck } from "lucide-react";
import { M1_AUDIT } from "@/data/candidates";
import { formatBytes } from "@/lib/calc";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { SectionShell } from "@/components/layout/SectionShell";
import { cn } from "@/lib/utils";

const STEPS = [
  "Request a precision allocation.",
  "Load a fresh original checkpoint.",
  "Apply the supported NF4 policy.",
  "Discover actual module paths and classes.",
  "Inspect tensor dtype and quantization state.",
  "Measure unique storage.",
  "Compare requested allocation with actual allocation.",
  "Run one synthetic inference.",
  "Generate an effective configuration signature.",
  "Reject unsupported, mismatched, duplicated, or failed candidates.",
];
const GATE = ["Load succeeded", "Requested allocation matches realized allocation", "No unexpected quantized modules", "Effective signature is distinct", "Synthetic inference succeeded", "Weight storage was measured"];

export function QuantizationAudit() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setStep((s) => { if (s >= STEPS.length - 1) { setPlaying(false); return s; } return s + 1; }), reduce ? 400 : 1100);
    return () => window.clearInterval(t);
  }, [playing, reduce]);
  const results: [string, string][] = [
    ["Requested candidates", String(M1_AUDIT.requested)],
    ["Successfully loaded", String(M1_AUDIT.loaded)],
    ["Successful smoke inferences", String(M1_AUDIT.smokeInferences)],
    ["Distinct effective signatures", String(M1_AUDIT.distinctSignatures)],
    ["Mismatched modules", String(M1_AUDIT.mismatchedModules)],
    ["Unclassified quantized modules", String(M1_AUDIT.unclassifiedQuantizedModules)],
    ["Reproduction vs stored T4 reference", M1_AUDIT.exactT4Reproduction ? "Exact, byte-for-byte" : "Not exact"],
    ["Largest candidate weight storage", formatBytes(M1_AUDIT.largestWeightBytes) + " bytes"],
    ["Smallest candidate weight storage", formatBytes(M1_AUDIT.smallestWeightBytes) + " bytes"],
    ["Largest synthetic-inference peak reserved CUDA memory", "≈ " + M1_AUDIT.largestPeakReservedGiB + " GiB"],
  ];
  return (
    <SectionShell id="audit" index="05" eyebrow="M1 quantization audit" title="Trust the bytes, not the label."
      lede="Before any candidate answers a single question, it has to pass an audit that checks what was actually stored.">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="rounded-2xl border border-border bg-card/60 p-4">
          <div className="no-print mb-3 flex items-center justify-between">
            <p className="font-mono text-xs text-muted-foreground">Step {step + 1} / {STEPS.length}</p>
            <button type="button" onClick={() => { if (step >= STEPS.length - 1) setStep(0); setPlaying((p) => !p); }} data-testid="button-play-audit"
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {playing ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}{playing ? "Pause" : "Play audit"}
            </button>
          </div>
          <ol className="relative space-y-1">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button type="button" onClick={() => { setPlaying(false); setStep(i); }} aria-current={i === step ? "step" : undefined} data-testid={"button-audit-step-" + (i + 1)}
                  className={cn("flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", i === step ? "bg-primary/15" : "hover:bg-background/60", i > step && "text-muted-foreground")}>
                  <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px]", i < step ? "border-measured bg-measured/20 text-measured" : i === step ? "border-primary text-primary" : "border-border")}>
                    {i < step ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
                  </span>
                  {s}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl border border-measured/40 bg-card/60 p-4">
            <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Measured M1 results</h3><EvidenceBadge level="measured" detail="on NVIDIA T4" /></div>
            <dl className="grid gap-1.5 text-sm">
              {results.map(([k, v]) => (
                <div key={k} className="flex flex-wrap justify-between gap-2 border-b border-border/50 pb-1.5 last:border-0"><dt className="text-muted-foreground">{k}</dt><dd className="font-mono font-semibold">{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl border-2 border-dashed border-measured/60 p-4">
            <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-measured" aria-hidden />Candidate may enter the experiment only if:</p>
            <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
              {GATE.map((g, i) => (
                <motion.li key={g} initial={reduce ? false : { opacity: 0, x: -6 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-measured" aria-hidden />{g}
                </motion.li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">All {M1_AUDIT.requested} requested candidates passed this gate.</p>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
