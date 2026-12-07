import { useState, type ReactNode } from "react";
import { BarChart3, FlaskConical, Table2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useEvidenceMode } from "@/components/evidence/EvidenceModeContext";
import { GLOSSARY } from "@/data/glossary";
import { cn } from "@/lib/utils";

/** Exhibit "room" wrapper: numbered placard + heading + intro. */
export function SectionShell({
  id, number, eyebrow, title, intro, children, className,
}: { id: string; number: string; eyebrow: string; title: ReactNode; intro?: ReactNode; children: ReactNode; className?: string }) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn("relative scroll-mt-24 px-4 py-20 sm:px-6 md:py-28", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 grid gap-6 md:grid-cols-[9rem_1fr]">
          <div className="flex items-start gap-3 md:flex-col md:gap-2">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">Room {number}</span>
            <span aria-hidden className="hidden h-px w-16 bg-gradient-to-r from-primary/70 to-transparent md:block" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{eyebrow}</span>
          </div>
          <div>
            <h2 id={headingId} className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              {title}
            </h2>
            {intro ? <div className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{intro}</div> : null}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Inline glossary term with tooltip (definition pulled from glossary data). */
export function Term({ term, children }: { term: string; children?: ReactNode }) {
  const entry = GLOSSARY.find((g) => g.term.toLowerCase() === term.toLowerCase());
  if (!entry) return <>{children ?? term}</>;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="cursor-help rounded-sm border-b border-dotted border-current/60 font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {children ?? term}
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-sm leading-snug">
        <span className="font-semibold">{entry.term}: </span>
        {entry.definition}
      </TooltipContent>
    </Tooltip>
  );
}

/** Chart/table toggle. Renders chart by default; table/text alternative on request (always in print). */
export function ChartOrTable({ label, chart, table }: { label: string; chart: ReactNode; table: ReactNode }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <div>
      <div className="no-print mb-2 flex justify-end">
        <div role="group" aria-label={`${label}: choose view`} className="inline-flex rounded-md border border-border bg-background/40 p-0.5 text-xs">
          {(["chart", "table"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              data-testid={`toggle-view-${v}-${label.replace(/\s+/g, "-").toLowerCase()}`}
              className={cn(
                "inline-flex items-center gap-1 rounded px-2 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                view === v ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v === "chart" ? <BarChart3 aria-hidden className="h-3.5 w-3.5" /> : <Table2 aria-hidden className="h-3.5 w-3.5" />}
              {v === "chart" ? "Chart" : "Table"}
            </button>
          ))}
        </div>
      </div>
      <div className={cn(view === "chart" ? "block" : "hidden", "print:hidden")} aria-hidden={view !== "chart"}>{chart}</div>
      <div className={cn(view === "table" ? "block" : "hidden", "print:block")}>
        <div className="overflow-x-auto">{table}</div>
      </div>
    </div>
  );
}

export function DataTable({ caption, headers, rows }: { caption: string; headers: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-border">
          {headers.map((h) => <th key={h} scope="col" className="px-2 py-2 font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-border/50">
            {r.map((c, j) => <td key={j} className={cn("px-2 py-1.5", j === 0 ? "font-mono text-xs" : "tabular-nums")}>{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Renders children only when hypothetical evidence is visible; otherwise an explanatory state. */
export function HypotheticalGate({ children, what }: { children: ReactNode; what: string }) {
  const { isVisible, setMode } = useEvidenceMode();
  if (isVisible("hypothetical")) return <>{children}</>;
  return (
    <div className="rounded-xl border border-dashed border-hypothetical/60 bg-hypothetical/5 p-6">
      <div className="flex items-start gap-3">
        <FlaskConical aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-hypothetical" />
        <div>
          <p className="font-semibold">Hidden in “Actual project evidence” mode</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {what} would use hypothetical example values, not project results. Final measured values are not available yet, so
            nothing is shown here in actual-evidence mode.
          </p>
          <button
            type="button"
            onClick={() => setMode("both")}
            data-testid="button-show-both-evidence"
            className="no-print mt-3 rounded-md border border-hypothetical/60 bg-hypothetical/15 px-3 py-1.5 text-sm font-semibold text-hypothetical hover:bg-hypothetical/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Switch to “Show both”
          </button>
        </div>
      </div>
    </div>
  );
}

const COMP_CLASS = { vision: "bg-vision", connector: "bg-connector", language: "bg-language" } as const;

/** Three-segment allocation chip, e.g. V FP16 · C NF4 · L NF4. Text + color. */
export function AllocationChip({ id }: { id: string }) {
  const m = /^v-(fp16|nf4)_c-(fp16|nf4)_l-(fp16|nf4)$/.exec(id);
  if (!m) return <span className="font-mono text-xs">{id}</span>;
  const parts: [keyof typeof COMP_CLASS, string][] = [["vision", m[1]], ["connector", m[2]], ["language", m[3]]];
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[11px]" aria-label={`Candidate ${id}`}>
      {parts.map(([k, p]) => (
        <span key={k} className={cn("inline-flex items-center gap-1 rounded px-1.5 py-0.5", p === "fp16" ? "bg-fp16/20 text-fp16" : "bg-nf4/20 text-nf4")}>
          <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", COMP_CLASS[k])} />
          {k[0].toUpperCase()} {p.toUpperCase()}
        </span>
      ))}
    </span>
  );
}

export const CHART = {
  fp16: "hsl(var(--c-fp16))",
  nf4: "hsl(var(--c-nf4))",
  vision: "hsl(var(--c-vision))",
  connector: "hsl(var(--c-connector))",
  language: "hsl(var(--c-language))",
  hypo: "hsl(var(--c-hypothetical))",
  test: "hsl(var(--c-test))",
  dev: "hsl(var(--c-dev))",
  darkness: "hsl(var(--c-darkness))",
  blur: "hsl(var(--c-blur))",
  grid: "hsl(var(--border))",
  axis: "hsl(var(--muted-foreground))",
  warning: "hsl(var(--c-warning))",
};

export const tooltipStyle = {
  contentStyle: { background: "hsl(var(--popover))", border: "1px solid hsl(var(--popover-border))", borderRadius: 8, fontSize: 12 },
  labelStyle: { color: "hsl(var(--foreground))" },
  itemStyle: { color: "hsl(var(--foreground))" },
};
