import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { ARCHITECTURE } from "@/data/candidates";
import type { Component } from "@/data/types";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { SectionShell } from "@/components/layout/SectionShell";
import { PrecisionAllocationDiagram } from "@/components/explorer/PrecisionAllocationDiagram";

type Part = Component | "head";
const INFO: Record<Part, { name: string; desc: string; fact: string }> = {
  vision: { name: "Vision encoder", desc: "Converts image pixels into visual representations.", fact: ARCHITECTURE.visionLinearModules + " supported linear modules" },
  connector: { name: "Connector", desc: "Maps visual representations into the language model’s representation space.", fact: ARCHITECTURE.connectorLinearModules + " supported linear module" },
  language: { name: "Language backbone", desc: "Combines the image representation and question to generate the answer.", fact: ARCHITECTURE.languageLinearModules + " supported linear modules" },
  head: { name: "Output head", desc: "Produces output tokens. It remains FP16 in every candidate.", fact: ARCHITECTURE.outputHead },
};

export function ModelComponents() {
  const [active, setActive] = useState<Part>("vision");
  const i = INFO[active];
  return (
    <SectionShell id="model" index="02" eyebrow="The model" title="One model, opened into three components."
      lede="Click any part of the pipeline. Each component can be stored in FP16 or NF4 independently; the output head never changes.">
      <PrecisionAllocationDiagram active={active} onSelectComponent={setActive} />
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl border border-border bg-card/70 p-5" aria-live="polite">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Selected component</p>
            <h3 className="mt-1 font-serif text-2xl font-semibold">{i.name}</h3>
            <p className="mt-2 text-muted-foreground">{i.desc}</p>
            <p className="mt-4 flex flex-wrap items-center gap-2 font-mono text-sm">{i.fact} <EvidenceBadge level="measured" detail="on NVIDIA T4" /></p>
          </motion.div>
        </AnimatePresence>
        <dl className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-card/40 p-4 text-sm">
          {[
            ["Vision encoder", ARCHITECTURE.visionLinearModules, "text-vision"],
            ["Connector", ARCHITECTURE.connectorLinearModules, "text-connector"],
            ["Language backbone", ARCHITECTURE.languageLinearModules, "text-language"],
            ["Total controlled", ARCHITECTURE.totalControlledLinearModules, "text-foreground"],
          ].map(([k, v, c]) => (
            <div key={String(k)} className="rounded-lg bg-background/50 p-3">
              <dt className="text-xs text-muted-foreground">{k} linear modules</dt>
              <dd className={"font-mono text-2xl font-bold " + c}>{v}</dd>
            </div>
          ))}
          <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background/50 p-3">
            <span className="text-xs">Output head: <strong className="text-fp16">{ARCHITECTURE.outputHead}</strong></span>
            <EvidenceBadge level="measured" detail="on NVIDIA T4" />
          </div>
        </dl>
      </div>
      <div className="mt-4 flex gap-3 rounded-xl border border-connector/60 bg-connector/10 p-4 text-sm">
        <AlertTriangle className="h-5 w-5 shrink-0 text-connector" aria-hidden />
        <p><strong>Important limitation. </strong>The connector is only one supported linear layer and about {ARCHITECTURE.connectorStorageSharePercent}% of model weight storage. A small connector effect may mean either that connector precision does not matter much or simply that the connector is too small to create a measurable difference.</p>
      </div>
    </SectionShell>
  );
}
