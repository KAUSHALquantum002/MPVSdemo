import { motion, useReducedMotion } from "framer-motion";
import { Link2, Users } from "lucide-react";
import { BootstrapAnimation } from "@/components/story-c/BootstrapAnimation";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { SectionShell, Term } from "@/components/story-c/SectionShell";

function PairedStrip() {
  const reduce = useReducedMotion();
  const items = [1, 1, 0, 1, 1, 1, 0, 1];
  const other = [1, 0, 0, 1, 1, 1, 1, 1];
  return (
    <div className="space-y-2" role="img" aria-label="Eight question variants; each answered by both selected candidates; comparison is made item by item">
      {[{ n: "Target-selected", v: items, c: "border-test" }, { n: "Clean-selected", v: other, c: "border-clean" }].map((row, r) => (
        <div key={row.n} className="grid grid-cols-[7rem_1fr] items-center gap-2">
          <span className="text-xs text-muted-foreground">{row.n}</span>
          <div className="grid grid-cols-8 gap-1">
            {row.v.map((ok, i) => (
              <motion.span key={i} initial={reduce ? false : { opacity: 0, y: r ? 6 : -6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: reduce ? 0 : i * 0.06 }}
                className={`flex h-7 items-center justify-center rounded border-2 font-mono text-[10px] ${row.c} ${ok ? "bg-measured/20" : "bg-warning/20"}`}>
                {ok ? "✓" : "×"}
              </motion.span>
            ))}
          </div>
        </div>
      ))}
      <div className="grid grid-cols-[7rem_1fr] gap-2"><span className="text-xs text-muted-foreground">Same item</span>
        <div className="grid grid-cols-8 gap-1">{items.map((_, i) => <span key={i} className="text-center font-mono text-[10px] text-muted-foreground">q{i + 1}</span>)}</div>
      </div>
    </div>
  );
}

export function UncertaintySection() {
  return (
    <SectionShell
      id="uncertainty"
      number="18"
      eyebrow="Paired, cluster-aware uncertainty"
      title="Why ordinary error bars would lie a little"
      intro={<>Two independent error bars assume the two candidates answered different, unrelated questions. They did not: both answered the <em>same</em> items, and many items share a face or a photo. The analysis respects both facts.</>}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <article className="rounded-2xl border border-border bg-card p-5">
          <h3 className="flex items-center gap-2 font-semibold"><Link2 aria-hidden className="h-5 w-5 text-primary" /> <Term term="Paired evaluation">Paired comparison</Term></h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>The same question variant is answered by both selected candidates.</li>
            <li>Compare their results on the same items.</li>
          </ul>
          <div className="mt-4"><PairedStrip /></div>
          <p className="mt-2 text-[11px] text-muted-foreground">Illustration only; check marks are not project predictions.</p>
        </article>
        <article className="rounded-2xl border border-border bg-card p-5">
          <h3 className="flex items-center gap-2 font-semibold"><Users aria-hidden className="h-5 w-5 text-primary" /> Cluster-aware resampling</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>POPE resamples whole original-image groups.</li>
            <li>CelebA resamples whole identity groups.</li>
            <li>All questions and variants associated with the sampled group move together.</li>
            <li>Repeated bootstrap draws of the same group must be preserved.</li>
          </ul>
          <div className="mt-4 rounded-lg border border-border bg-background/40 p-3 text-sm">
            <p className="font-semibold"><Term term="Selection stability" /></p>
            <p className="mt-1 text-muted-foreground">“Development groups are resampled, and the selection process is repeated. This shows how often each candidate would win if the development sample changed.”</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2"><EvidenceBadge level="in_progress" detail="method implemented and unit-tested, awaiting complete predictions" /></div>
        </article>
      </div>
      <div className="mt-8"><BootstrapAnimation /></div>
    </SectionShell>
  );
}
