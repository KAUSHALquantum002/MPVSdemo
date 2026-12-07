import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, EyeOff, Lock, XCircle } from "lucide-react";
import { CANDIDATES, PRIMARY_CAPS } from "@/data/candidates";
import { formatBytes, formatGB } from "@/lib/calc";
import { SectionShell } from "@/components/layout/SectionShell";
import { Term } from "@/components/layout/Term";
import { cn } from "@/lib/utils";

const sorted = [...CANDIDATES].sort((a, b) => a.weightBytes - b.weightBytes);
const SMALL = sorted[0];
const LARGE = sorted[sorted.length - 1];
const CAP = PRIMARY_CAPS.low.bytes;
const FAIR = sorted.filter((c) => c.weightBytes <= CAP).slice(-2);

function Bar({ label, bytes, max, tone, cap }: { label: string; bytes: number; max: number; tone: string; cap?: number }) {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs"><span className="font-semibold">{label}</span><span className="font-mono" title={formatBytes(bytes) + " bytes"}>{formatGB(bytes, 1)}</span></div>
      <div className="relative h-6 rounded bg-background/60">
        <motion.div className={cn("h-full rounded", tone)} initial={{ width: 0 }} whileInView={{ width: (bytes / max) * 100 + "%" }} viewport={{ once: false }} transition={{ duration: reduce ? 0 : 0.8 }} />
        {cap ? <div className="absolute inset-y-[-4px] w-0.5 bg-foreground" style={{ left: (cap / max) * 100 + "%" }} aria-hidden /> : null}
      </div>
    </div>
  );
}

export function WhyThisMatters() {
  const [fair, setFair] = useState(false);
  const max = LARGE.weightBytes * 1.05;
  return (
    <SectionShell id="why" index="01" eyebrow="Why this project" title="Memory is the budget. Fairness is the hard part."
      lede={<>Large AI models use a lot of memory. <Term term="Quantization" /> stores some weights using fewer bits. This saves memory, but different parts of a multimodal model may not be equally sensitive to lower precision.</>}>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
          <p>Most simple quantization approaches treat the model uniformly. Our project asks whether memory should instead be distributed differently across the vision, connector, and language components.</p>
          <p className="border-l-2 border-connector pl-4 text-foreground">The difficult part is not merely finding the most accurate model. Every comparison must obey the same measured <Term term="Memory cap">memory cap</Term>. Otherwise, a larger model configuration could win simply because it uses more memory.</p>
        </div>
        <div className="rounded-2xl border border-border bg-card/70 p-5">
          <div role="tablist" aria-label="Comparison type" className="no-print mb-5 grid grid-cols-2 gap-1 rounded-lg bg-background/60 p-1">
            {[false, true].map((v) => (
              <button key={String(v)} role="tab" type="button" aria-selected={fair === v} onClick={() => setFair(v)} data-testid={v ? "tab-fair" : "tab-bad"}
                className={cn("rounded-md px-3 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", fair === v ? (v ? "bg-measured/20 text-measured" : "bg-warning/20 text-warning") : "text-muted-foreground")}>
                {v ? "Fair comparison" : "Bad comparison"}
              </button>
            ))}
          </div>
          {!fair ? (
            <div className="space-y-4" role="tabpanel">
              <Bar label="Candidate A" bytes={SMALL.weightBytes} max={max} tone="bg-nf4/70" />
              <Bar label="Candidate B" bytes={LARGE.weightBytes} max={max} tone="bg-fp16/70" />
              <p className="text-sm">B wins.</p>
              <p className="flex items-center gap-2 rounded-lg border border-warning/60 bg-warning/10 p-3 font-semibold text-warning"><XCircle className="h-5 w-5" aria-hidden />Not a controlled memory comparison.</p>
            </div>
          ) : (
            <div className="space-y-4" role="tabpanel">
              {FAIR.map((c, i) => <Bar key={c.id} label={"Candidate " + (i ? "B" : "A")} bytes={c.weightBytes} max={max} tone="bg-measured/60" cap={CAP} />)}
              <ul className="space-y-1.5 text-sm">
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-measured" aria-hidden />Both candidates are eligible under the same cap.</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-dev" aria-hidden />Selection uses only development data.</li>
                <li className="flex gap-2"><EyeOff className="h-4 w-4 text-test" aria-hidden />Test data remains hidden until selection is complete.</li>
              </ul>
              <p className="flex items-center gap-2 rounded-lg border border-measured/60 bg-measured/10 p-3 font-semibold text-measured"><Lock className="h-5 w-5" aria-hidden />Controlled comparison.</p>
            </div>
          )}
        </div>
      </div>
    </SectionShell>
  );
}
