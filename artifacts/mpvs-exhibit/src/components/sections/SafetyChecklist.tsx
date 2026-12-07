import { useState } from "react";
import { ChevronDown, FileCode2, SearchCheck, ShieldAlert, ShieldCheck } from "lucide-react";
import { SAFETY_CHECKS } from "@/data/project";
import { SectionShell } from "@/components/story-c/SectionShell";
import { cn } from "@/lib/utils";

export function SafetyChecklist() {
  const [open, setOpen] = useState<Set<number>>(new Set([0]));
  const toggle = (i: number) => setOpen((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const all = open.size === SAFETY_CHECKS.length;
  return (
    <SectionShell id="safety" number="22" eyebrow="Validation and failure gates" title="Scientific safety checklist"
      intro={`${SAFETY_CHECKS.length} ways this experiment could quietly fool itself, and the gate that stops each one. Open any check.`}>
      <div className="no-print mb-3 flex justify-end">
        <button type="button" onClick={() => setOpen(all ? new Set() : new Set(SAFETY_CHECKS.map((_, i) => i)))} data-testid="button-toggle-all-checks"
          className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {all ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <ul className="grid gap-2 md:grid-cols-2">
        {SAFETY_CHECKS.map((c, i) => {
          const isOpen = open.has(i);
          return (
            <li key={c.title} className={cn("rounded-xl border bg-card transition-colors", isOpen ? "border-primary/50" : "border-border")}>
              <button type="button" aria-expanded={isOpen} aria-controls={`check-${i}`} onClick={() => toggle(i)} data-testid={`button-check-${i}`}
                className="flex w-full items-center gap-3 p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                <ShieldCheck aria-hidden className="h-5 w-5 shrink-0 text-measured" />
                <span className="flex-1 text-sm font-medium"><span className="mr-2 font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>{c.title}</span>
                <ChevronDown aria-hidden className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
              </button>
              <div id={`check-${i}`} className={cn("space-y-2 px-4 pb-4 text-sm print:block", isOpen ? "block" : "hidden")}>
                <p className="flex gap-2"><ShieldAlert aria-hidden className="h-4 w-4 shrink-0 text-warning" /><span><b>What can go wrong: </b><span className="text-muted-foreground">{c.risk}</span></span></p>
                <p className="flex gap-2"><SearchCheck aria-hidden className="h-4 w-4 shrink-0 text-primary" /><span><b>How it is detected: </b><span className="text-muted-foreground">{c.detection}</span></span></p>
                <p className="flex gap-2"><FileCode2 aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" /><span><b>Module: </b><code className="font-mono text-xs">{c.module}</code></span></p>
              </div>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
