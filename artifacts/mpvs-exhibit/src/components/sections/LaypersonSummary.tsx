import type { ReactNode } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import { Compass, FlaskConical, Microscope, Printer, RotateCcw } from "lucide-react";
import { LAYPERSON_SUMMARY } from "@/data/project";
import { useEvidenceMode } from "@/components/evidence/EvidenceModeContext";
import { SectionShell } from "@/components/story-c/SectionShell";

function scrollTo(id: string, smooth: boolean) {
  window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }), 30);
}

const BTN = "inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function LaypersonSummary() {
  const reduce = useReducedMotion();
  const { setMode } = useEvidenceMode();
  const action = (label: string, Icon: typeof Compass, onClick: () => void, cls: string, id: string): ReactNode => (
    <button type="button" onClick={onClick} className={`${BTN} ${cls}`} data-testid={id}><Icon aria-hidden className="h-4 w-4" />{label}</button>
  );
  return (
    <SectionShell id="summary" number="28" eyebrow="In plain words" title="The whole project, in six sentences">
      <ol className="space-y-6">
        {LAYPERSON_SUMMARY.map((s, i) => (
          <motion.li key={i} initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: reduce ? 0 : i * 0.05 }}
            className="grid grid-cols-[2.5rem_1fr] gap-4 sm:grid-cols-[3.5rem_1fr]">
            <span className="font-mono text-2xl font-semibold text-primary/70 sm:text-3xl">{i + 1}</span>
            <p className="text-xl leading-snug sm:text-2xl">“{s}”</p>
          </motion.li>
        ))}
      </ol>
      <div className="no-print mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {action("Replay the tour", RotateCcw, () => scrollTo("overview", !reduce), "border-border bg-card hover:bg-secondary", "button-replay-tour")}
        <Link href="/explorer" className={`${BTN} border-primary bg-primary text-primary-foreground hover:opacity-90`} data-testid="link-open-explorer">
          <Compass aria-hidden className="h-4 w-4" />Open Experiment Explorer
        </Link>
        {action("View measured evidence", Microscope, () => { setMode("actual"); scrollTo("pilot", !reduce); }, "border-measured/60 bg-measured/10 text-measured hover:bg-measured/20", "button-view-measured")}
        {action("View hypothetical analysis demo", FlaskConical, () => { setMode("both"); scrollTo("evidence-demo", !reduce); }, "border-hypothetical/60 bg-hypothetical/10 text-hypothetical hover:bg-hypothetical/20", "button-view-hypothetical")}
        {action("Download a printable project summary", Printer, () => window.print(), "border-border bg-card hover:bg-secondary", "button-print-summary")}
      </div>
    </SectionShell>
  );
}
