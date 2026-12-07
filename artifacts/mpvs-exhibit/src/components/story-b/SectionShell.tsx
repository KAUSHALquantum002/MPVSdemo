import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared exhibit-panel frame for sections 8–16. */
export function SectionShell({
  id, number, kicker, title, intro, children, className,
}: { id: string; number: number; kicker: string; title: string; intro?: ReactNode; children: ReactNode; className?: string }) {
  const hid = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={hid} className={cn("relative scroll-mt-24 border-t border-border/60 px-4 py-20 sm:px-8", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 grid gap-6 md:grid-cols-[7rem_1fr]">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <span className="block text-4xl font-light tracking-tight text-foreground/30 tabular-nums">{String(number).padStart(2, "0")}</span>
            {kicker}
          </div>
          <div>
            <h2 id={hid} className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h2>
            {intro ? <div className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{intro}</div> : null}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

export function Panel({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card/70 p-5 shadow-sm", className)}>
      {label ? <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div> : null}
      {children}
    </div>
  );
}
