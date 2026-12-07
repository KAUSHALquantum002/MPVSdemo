import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, ZoomIn } from "lucide-react";
import { NF4_POLICY } from "@/data/candidates";
import { SectionShell } from "@/components/layout/SectionShell";
import { Term } from "@/components/layout/Term";
import { cn } from "@/lib/utils";

const FP16_POINTS = ["Higher-precision reference for this experiment", "Approximately 16 bits per stored floating-point value", "Uses more weight memory", "Does not guarantee better accuracy on every individual sample"];
const NF4_POINTS = ["A supported 4-bit quantization format", "Used through bitsandbytes on NVIDIA/CUDA", "Supported linear weights are stored in quantized form", "Computation still uses FP16", "Some parameters, normalization layers, biases, embeddings, and the output head may remain at higher precision"];

function WeightBlock({ kind }: { kind: "fp16" | "nf4" }) {
  const reduce = useReducedMotion();
  const n = kind === "fp16" ? 4 : 8;
  return (
    <div>
      <div className={cn("grid gap-1", kind === "fp16" ? "grid-cols-4" : "grid-cols-8")} role="img" aria-label={kind === "fp16" ? "FP16 weight block: 16 large blue cells, one per 16-bit value" : "NF4 weight block: 64 small violet cells plus a row of quantization metadata"}>
        {Array.from({ length: n * n }).map((_, i) => (
          <motion.span key={i} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: reduce ? 0 : i * 0.008 }}
            className={cn("aspect-square rounded-sm", kind === "fp16" ? "bg-fp16/70" : "bg-nf4/70")} style={{ opacity: 0.45 + ((i * 37) % 11) / 20 }} />
        ))}
      </div>
      {kind === "nf4" ? (
        <div className="mt-2 flex gap-1" aria-hidden>
          {["absmax", "absmax", "quant map", "shape"].map((m, i) => <span key={i} className="flex-1 rounded-sm border border-dashed border-nf4 py-1 text-center font-mono text-[9px] text-nf4">{m}</span>)}
        </div>
      ) : null}
      <p className="mt-2 text-xs text-muted-foreground">{kind === "fp16" ? "Same area, fewer values: each cell holds 16 bits." : "Same area, more values: each cell holds 4 bits, plus metadata needed to decode them."}</p>
    </div>
  );
}

export function PrecisionFormats() {
  const [zoom, setZoom] = useState<"fp16" | "nf4">("fp16");
  return (
    <SectionShell id="formats" index="03" eyebrow="Number formats" title={<>Two ways to store a weight: <span className="text-fp16">FP16</span> and <span className="text-nf4">NF4</span>.</>}>
      <div className="grid gap-4 md:grid-cols-2">
        {([["fp16", FP16_POINTS, "border-fp16/60", "text-fp16"], ["nf4", NF4_POINTS, "border-nf4/60", "text-nf4"]] as const).map(([k, pts, b, t]) => (
          <button key={k} type="button" aria-pressed={zoom === k} onClick={() => setZoom(k)} data-testid={"card-format-" + k}
            className={cn("rounded-2xl border-2 bg-card/70 p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", zoom === k ? b : "border-border hover:border-foreground/30")}>
            <p className={cn("font-mono text-3xl font-bold", t)}><Term term={k.toUpperCase()}>{k.toUpperCase()}</Term></p>
            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">{pts.map((p) => <li key={p} className="flex gap-2"><span aria-hidden className={t}>·</span>{p}</li>)}</ul>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold"><ZoomIn className="h-3.5 w-3.5" aria-hidden />Zoom into one weight block</span>
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 rounded-2xl border border-border bg-card/50 p-5 md:grid-cols-[minmax(0,320px)_1fr]">
        <motion.div key={zoom} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}><WeightBlock kind={zoom} /></motion.div>
        <div className="space-y-3 text-sm">
          <h3 className="font-serif text-xl font-semibold">Inside one weight block</h3>
          <p className="text-muted-foreground">Switch between the two cards above to compare. An &ldquo;NF4 component&rdquo; does not mean every tensor in that component is literally four bits: only supported linear weights are quantized, the rest stays at higher precision, and quantization metadata adds bytes of its own.</p>
          <h4 className="pt-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">Fixed experimental NF4 policy</h4>
          <dl className="grid grid-cols-2 gap-2 font-mono text-xs">
            {[["Quantization type", NF4_POLICY.quantType], ["Compute dtype", NF4_POLICY.computeDtype], ["Double quantization", NF4_POLICY.doubleQuant ? "enabled" : "disabled"], ["Quantizer", NF4_POLICY.quantizer], ["NF4 validation requires", NF4_POLICY.requires]].map(([a, v]) => (
              <div key={a} className="rounded-md bg-background/60 p-2"><dt className="text-muted-foreground">{a}</dt><dd className="font-bold">{v}</dd></div>
            ))}
            <div className="col-span-2 rounded-md bg-background/60 p-2"><dd>{NF4_POLICY.reconstruction}</dd></div>
          </dl>
        </div>
      </div>
      <div className="mt-4 flex gap-3 rounded-xl border border-warning/60 bg-warning/10 p-4">
        <ShieldCheck className="h-5 w-5 shrink-0 text-warning" aria-hidden />
        <p className="font-semibold">We never turn one quantized model into another candidate. Every candidate starts from the same immutable original checkpoint.</p>
      </div>
    </SectionShell>
  );
}
