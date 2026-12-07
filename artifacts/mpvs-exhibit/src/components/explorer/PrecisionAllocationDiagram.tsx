import { Fragment } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Lock } from "lucide-react";
import type { Component } from "@/data/types";
import { cn } from "@/lib/utils";
import { COMPONENT_META, type Allocation } from "./PrecisionToggles";

const BG: Record<Component, string> = { vision: "bg-vision", connector: "bg-connector", language: "bg-language" };

function Pulse({ vertical }: { vertical?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className={cn("relative flex shrink-0 items-center justify-center", vertical ? "h-6 w-full md:hidden" : "hidden h-full w-8 md:flex")}>
      <div className={cn("bg-border", vertical ? "h-full w-px" : "h-px w-full")} />
      {reduce ? null : (
        <motion.span
          className="absolute h-1.5 w-1.5 rounded-full bg-foreground/80"
          initial={vertical ? { y: -10, opacity: 0 } : { x: -14, opacity: 0 }}
          animate={vertical ? { y: 10, opacity: [0, 1, 0] } : { x: 14, opacity: [0, 1, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}

/**
 * Image → Vision → Connector → Language → (FP16 output head) → Yes/No.
 * Components can be clickable when onSelectComponent is provided.
 */
export function PrecisionAllocationDiagram({
  allocation,
  active,
  onSelectComponent,
  compact,
}: {
  allocation?: Allocation;
  active?: Component | "head" | null;
  onSelectComponent?: (c: Component | "head") => void;
  compact?: boolean;
}) {
  const comps: Component[] = ["vision", "connector", "language"];
  const box = "flex flex-col justify-center rounded-xl border-2 px-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div role="group" aria-label="Model pipeline: image, vision encoder, connector, language backbone, output head, yes/no answer" className="flex flex-col items-stretch md:flex-row">
      <div className={cn("flex items-center justify-center rounded-xl border border-dashed border-border bg-background/40 px-3 font-mono text-xs text-muted-foreground", compact ? "py-2" : "py-4")}>Image + question</div>
      <Pulse vertical /><Pulse />
      {comps.map((c) => {
        const p = allocation?.[c];
        const isActive = active === c;
        const Inner = (
          <>
            <span className={cn("font-mono text-[11px] uppercase tracking-widest", COMPONENT_META[c].color)}>{c === "language" ? "Language backbone" : c === "vision" ? "Vision encoder" : "Connector"}</span>
            {p ? (
              <span className={cn("mt-1 inline-flex w-fit items-center rounded-md px-1.5 py-0.5 font-mono text-sm font-bold", p === "fp16" ? "bg-fp16/20 text-fp16" : "bg-nf4/20 text-nf4")}>{p.toUpperCase()}</span>
            ) : null}
            {!compact ? <span aria-hidden className={cn("mt-2 h-1 rounded-full", BG[c], c === "connector" ? "w-3" : "w-full")} /> : null}
          </>
        );
        const cls = cn(box, compact ? "min-h-16 py-2" : "min-h-24 py-3", "flex-1", isActive ? cn(COMPONENT_META[c].ring, "bg-card shadow-lg") : "border-border bg-card/60", c === "connector" && "md:flex-[0.6]");
        return (
          <Fragment key={c}>
            {onSelectComponent ? (
              <button type="button" aria-pressed={isActive} onClick={() => onSelectComponent(c)} className={cn(cls, "hover:border-foreground/40")} data-testid={"diagram-" + c}>{Inner}</button>
            ) : (
              <div className={cls} data-testid={"diagram-" + c}>{Inner}</div>
            )}
            <Pulse vertical /><Pulse />
          </Fragment>
        );
      })}
      {onSelectComponent ? (
        <button type="button" aria-pressed={active === "head"} onClick={() => onSelectComponent("head")} className={cn(box, compact ? "py-2" : "py-3", active === "head" ? "border-fp16 bg-card" : "border-border bg-card/60 hover:border-foreground/40")} data-testid="diagram-head">
          <span className="font-mono text-[11px] uppercase tracking-widest text-fp16">Output head</span>
          <span className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-fp16"><Lock className="h-3 w-3" aria-hidden />FP16</span>
        </button>
      ) : (
        <div className={cn(box, compact ? "py-2" : "py-3", "border-border bg-card/60")}>
          <span className="font-mono text-[11px] uppercase tracking-widest text-fp16">Output head</span>
          <span className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-fp16"><Lock className="h-3 w-3" aria-hidden />FP16 always</span>
        </div>
      )}
      <Pulse vertical /><Pulse />
      <div className="flex items-center justify-center rounded-xl border border-measured/50 bg-measured/10 px-4 py-3 font-serif text-lg font-semibold text-measured">Yes / No</div>
    </div>
  );
}
