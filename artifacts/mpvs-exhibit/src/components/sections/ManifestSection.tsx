import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionShell, Panel } from "@/components/story-b/SectionShell";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { CELEBA_MANIFEST } from "@/data/datasets";
import { formatBytes } from "@/lib/calc";

const fmt = formatBytes;

export function ManifestSection() {
  const m = CELEBA_MANIFEST;
  const rows = Object.entries(m.splits) as [string, { questions: number; groups: number; no: number; yes: number }][];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? 4 : 0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!inView || reduce) { setStep(4); return; }
    setStep(0);
    const ids = [1, 2, 3, 4].map((s) => window.setTimeout(() => setStep(s), s * 650));
    return () => ids.forEach(clearTimeout);
  }, [inView, reduce, run]);
  const terms = [
    { v: fmt(m.devTestQuestions), l: "questions", c: "text-foreground" },
    { v: `× ${m.conditions}`, l: "conditions", c: "text-blur" },
    { v: `× ${m.candidates}`, l: "precision candidates", c: "text-nf4" },
    { v: `= ${fmt(m.totalPredictions)}`, l: "generated answers", c: "text-measured" },
  ];
  return (
    <SectionShell id="manifest" number={9} kicker="Frozen recipe" title="The frozen CelebA experiment manifest"
      intro="A manifest is a structured list of exactly which questions, images, labels, identities, splits, and corruption settings belong to the experiment. It acts like a signed experiment recipe.">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Panel label={`manifest · ${m.id}`}>
          <div className="mb-3 flex items-center gap-2"><ScrollText className="h-4 w-4 text-muted-foreground" aria-hidden /><EvidenceBadge level="measured" /></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <caption className="sr-only">Measured CelebA manifest by split</caption>
              <thead className="text-left font-mono text-xs uppercase text-muted-foreground">
                <tr><th className="py-2">Split</th><th>Question records</th><th>Identity groups</th><th>"no"</th><th>"yes"</th></tr>
              </thead>
              <tbody className="tabular-nums">
                {rows.map(([k, r]) => (
                  <tr key={k} className="border-t border-border" data-testid={`row-manifest-${k}`}>
                    <th scope="row" className={`py-2 text-left font-semibold capitalize ${k === "development" ? "text-dev" : k === "test" ? "text-test" : "text-planned"}`}>{k}</th>
                    <td>{fmt(r.questions)}</td><td>{fmt(r.groups)}</td><td>{fmt(r.no)}</td><td>{fmt(r.yes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 rounded-md border border-planned/50 bg-planned/10 p-3 text-sm">
            The pilot is separate and disjoint from development and test: no pilot identity appears in either.
          </p>
        </Panel>
        <Panel label="How many answers?" className="flex flex-col justify-between">
          <div ref={ref} className="space-y-2" aria-label={`${fmt(m.devTestQuestions)} questions times ${m.conditions} conditions times ${m.candidates} candidates equals ${fmt(m.totalPredictions)} generated answers`}>
            {terms.map((t, i) => (
              <motion.div key={`${run}-${i}`} initial={false} animate={{ opacity: step >= i + 1 || reduce ? 1 : 0.15, x: step >= i + 1 || reduce ? 0 : 8 }}
                className="flex items-baseline justify-between gap-4 border-b border-border/60 pb-2">
                <span className={`font-mono text-3xl font-semibold tabular-nums sm:text-4xl ${t.c}`}>{t.v}</span>
                <span className="text-sm text-muted-foreground">{t.l}</span>
              </motion.div>
            ))}
          </div>
          <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
            <li>The full development-and-test base contains {fmt(m.devTestQuestions)} question records.</li>
            <li>Five image conditions produce {fmt(m.variantsPerCandidate)} variants per candidate.</li>
            <li>Eight candidates produce {fmt(m.totalPredictions)} final predictions.</li>
          </ul>
          <Button variant="ghost" size="sm" className="no-print mt-3 self-start" data-testid="button-replay-multiplication" onClick={() => setRun((r) => r + 1)}>Replay</Button>
        </Panel>
      </div>
    </SectionShell>
  );
}
