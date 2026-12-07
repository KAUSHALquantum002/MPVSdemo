import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Boxes, Cpu, SunDim } from "lucide-react";
import { PROJECT } from "@/data/project";
import { CANDIDATES } from "@/data/candidates";
import { PILOT_ENVIRONMENT } from "@/data/observedResults";
import { CELEBA_CONDITIONS } from "@/data/datasets";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { Term } from "@/components/layout/Term";
import { SyntheticDogScene } from "@/components/story-a/SyntheticDogScene";
import { scrollToId } from "@/lib/anchorNav";

export function Hero() {
  const reduce = useReducedMotion();
  const kinds = new Set(CELEBA_CONDITIONS.map((c) => c.kind)).size;
  const fade = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: d } });
  return (
    <section id="overview" aria-labelledby="overview-heading" className="lab-grid relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-vision/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-language/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-20 pt-14 sm:px-6 md:pt-20 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div>
          <motion.p {...fade(0)} className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">An interactive research exhibit · {PROJECT.title}</motion.p>
          <motion.h1 id="overview-heading" {...fade(0.08)} className="mt-5 font-serif text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            {PROJECT.heroHeadline}
          </motion.h1>
          <motion.p {...fade(0.16)} className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{PROJECT.heroBody}</motion.p>
          <motion.p {...fade(0.2)} className="mt-3 text-sm text-muted-foreground">
            Key terms: <Term term="Vision-language model" />, <Term term="FP16" />, <Term term="NF4" />, <Term term="Distribution shift" />.
          </motion.p>
          <motion.div {...fade(0.26)} className="no-print mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => scrollToId("why")} data-testid="button-start-tour"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              Start interactive tour <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden />
            </button>
            <span className="text-sm text-muted-foreground">{PROJECT.subtitle}</span>
          </motion.div>
        </div>
        <motion.div {...fade(0.3)}><SyntheticDogScene /></motion.div>
      </div>
      <div className="relative mx-auto grid max-w-6xl gap-3 px-4 pb-20 sm:px-6 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_1.6fr]">
        {[
          { Icon: Cpu, big: "1", title: "One pretrained VLM", body: PILOT_ENVIRONMENT.model },
          { Icon: Boxes, big: String(CANDIDATES.length), title: "Eight precision candidates", body: "Every FP16/NF4 mix of vision, connector and language" },
          { Icon: SunDim, big: String(kinds), title: "Clean, darkness, and Gaussian-blur conditions", body: CELEBA_CONDITIONS.map((c) => c.label).join(" · ") },
        ].map(({ Icon, big, title, body }) => (
          <div key={title} className="rounded-xl border border-border bg-card/70 p-4">
            <div className="flex items-center justify-between"><Icon className="h-4 w-4 text-muted-foreground" aria-hidden /><EvidenceBadge level="measured" /></div>
            <p className="mt-3 font-serif text-4xl font-semibold">{big}</p>
            <p className="mt-1 font-semibold">{title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{body}</p>
          </div>
        ))}
        <div className="rounded-xl border-2 border-primary/60 bg-primary/10 p-5 md:col-span-3 lg:col-span-1">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Core question</p>
          <p className="mt-2 font-serif text-xl leading-snug sm:text-2xl">{PROJECT.coreQuestion}</p>
        </div>
      </div>
    </section>
  );
}
