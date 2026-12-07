import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Circle } from "lucide-react";
import { MILESTONES } from "@/data/project";
import { EXPERIMENT_PROGRESS } from "@/data/experimentProgress";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { SectionShell } from "@/components/story-c/SectionShell";
import { isExperimentComplete, progressSummary } from "@/lib/calc";
import { cn } from "@/lib/utils";

export function MilestoneTimeline() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const m = MILESTONES[active];
  const summary = progressSummary(EXPERIMENT_PROGRESS.candidates, EXPERIMENT_PROGRESS.totalPerCandidate);
  const complete = isExperimentComplete(EXPERIMENT_PROGRESS.status, summary);

  return (
    <SectionShell id="milestones" number="21" eyebrow="Project milestones" title="Where the project stands, M0 to M5"
      intro="Each milestone carries its own evidence badge. Nothing is called finished until the data says so.">
      <ol role="tablist" aria-label="Milestones" className="no-print relative grid grid-cols-3 gap-2 sm:grid-cols-6">
        <span aria-hidden className="absolute left-0 right-0 top-5 hidden h-px bg-border sm:block" />
        {MILESTONES.map((x, i) => {
          const done = x.evidence === "measured";
          return (
            <li key={x.id} className="relative">
              <button type="button" role="tab" aria-selected={i === active} aria-controls="milestone-panel" onClick={() => setActive(i)} data-testid={`tab-milestone-${x.id}`}
                className="group flex w-full flex-col items-center gap-2 rounded-lg p-1 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className={cn("relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 bg-background font-mono text-sm font-bold transition-transform",
                  done ? "border-measured text-measured" : "border-progress text-progress", i === active && "scale-110 ring-4 ring-primary/25")}>
                  {x.id}
                </span>
                <span className="text-xs leading-tight text-muted-foreground group-hover:text-foreground">{x.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <motion.div key={m.id} id="milestone-panel" role="tabpanel" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-2xl font-bold">{m.id}</span>
          <h3 className="text-xl font-semibold">{m.title}</h3>
          <EvidenceBadge level={m.evidence} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Status: {m.status}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {m.items.map((it) => (
            <li key={it} className="flex items-center gap-2 text-sm">
              {m.evidence === "measured" ? <Check aria-hidden className="h-4 w-4 text-measured" /> : <Circle aria-hidden className="h-4 w-4 text-progress" />}
              {it}
            </li>
          ))}
        </ul>
        {m.id === "M5" ? (
          <p className="mt-4 rounded-lg border border-progress/40 bg-progress/10 p-3 text-sm" data-testid="text-final-status">
            Final experiment: {complete ? "completed according to the progress data file." : `not complete — ${summary.completed.toLocaleString("en-US")} of ${summary.required.toLocaleString("en-US")} predictions recorded (${summary.percent.toFixed(1)}%).`}
          </p>
        ) : null}
      </motion.div>
      {/* Print: all milestones expanded */}
      <div className="hidden print:block">
        {MILESTONES.map((x) => (
          <div key={x.id} className="mb-3"><p className="font-semibold">{x.id} — {x.title} <EvidenceBadge level={x.evidence} /></p><p className="text-sm">Status: {x.status}</p>
            <ul className="list-disc pl-5 text-sm">{x.items.map((i) => <li key={i}>{i}</li>)}</ul></div>
        ))}
      </div>
    </SectionShell>
  );
}
