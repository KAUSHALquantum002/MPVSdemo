import type { ReactNode } from "react";
import { HYPOTHETICAL_EXPLANATION, HYPOTHETICAL_LABEL } from "@/data/hypotheticalResults";
import { cn } from "@/lib/utils";
import { EvidenceBadge } from "./EvidenceBadge";

/**
 * REQUIRED wrapper for every chart or panel that shows hypothetical data.
 * Provides: purple border, visible "HYPOTHETICAL — NOT A PROJECT RESULT" watermark,
 * and the replacement explanation. Do not render hypothetical numbers outside this frame.
 */
export function HypotheticalWatermark({ children, title, className }: { children: ReactNode; title?: string; className?: string }) {
  return (
    <figure
      data-hypothetical="true"
      className={cn("relative overflow-hidden rounded-xl border-2 border-hypothetical bg-hypothetical/5 p-4", className)}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <EvidenceBadge level="hypothetical" />
        {title ? <figcaption className="text-sm font-semibold">{title}</figcaption> : null}
      </div>
      <div className="relative">
        {children}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
        >
          <span className="-rotate-12 text-center text-lg font-black tracking-widest text-hypothetical/30 sm:text-2xl print:text-hypothetical/60">
            {HYPOTHETICAL_LABEL}
          </span>
        </div>
      </div>
      <p className="mt-3 text-xs text-hypothetical">
        <span className="sr-only">{HYPOTHETICAL_LABEL}. </span>
        {HYPOTHETICAL_EXPLANATION}
      </p>
    </figure>
  );
}
