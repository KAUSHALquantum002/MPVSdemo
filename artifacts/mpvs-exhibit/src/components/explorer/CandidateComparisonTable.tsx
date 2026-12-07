import { CheckCircle2, XCircle } from "lucide-react";
import { CANDIDATES } from "@/data/candidates";
import { formatBytes, formatGB, formatGiB, isEligible } from "@/lib/calc";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { cn } from "@/lib/utils";

/** Measured candidate table (all values measured on NVIDIA T4). */
export function CandidateComparisonTable({ capBytes, selectedId }: { capBytes: number; selectedId?: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[680px] text-sm">
        <caption className="caption-bottom p-2 text-left text-xs text-muted-foreground">
          Measured weight storage per candidate. <EvidenceBadge level="measured" detail="on NVIDIA T4" />
        </caption>
        <thead className="bg-card text-left font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          <tr>
            <th className="px-3 py-2">Candidate</th>
            <th className="px-3 py-2">Vision</th>
            <th className="px-3 py-2">Connector</th>
            <th className="px-3 py-2">Language</th>
            <th className="px-3 py-2 text-right">Bytes</th>
            <th className="px-3 py-2 text-right">GB</th>
            <th className="px-3 py-2 text-right">GiB</th>
            <th className="px-3 py-2">Under cap?</th>
          </tr>
        </thead>
        <tbody>
          {CANDIDATES.map((c) => {
            const ok = isEligible(c, capBytes);
            return (
              <tr key={c.id} className={cn("border-t border-border/60", c.id === selectedId && "bg-primary/10", !ok && "text-muted-foreground")} data-testid={"row-candidate-" + c.id}>
                <td className="px-3 py-2 font-mono text-xs">{c.id}</td>
                {(["vision", "connector", "language"] as const).map((k) => (
                  <td key={k} className={cn("px-3 py-2 font-mono text-xs font-bold", c[k] === "fp16" ? "text-fp16" : "text-nf4")}>{c[k].toUpperCase()}</td>
                ))}
                <td className="px-3 py-2 text-right font-mono text-xs tabular-nums">{formatBytes(c.weightBytes)}</td>
                <td className="px-3 py-2 text-right font-mono text-xs tabular-nums">{formatGB(c.weightBytes)}</td>
                <td className="px-3 py-2 text-right font-mono text-xs tabular-nums">{formatGiB(c.weightBytes)}</td>
                <td className="px-3 py-2">
                  {ok ? <span className="inline-flex items-center gap-1 text-measured"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden />Yes</span>
                      : <span className="inline-flex items-center gap-1"><XCircle className="h-3.5 w-3.5" aria-hidden />No</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
