import { useState } from "react";
import { CartesianGrid, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { CANDIDATES } from "@/data/candidates";
import { HYPOTHETICAL_CANDIDATE_ACCURACY } from "@/data/hypotheticalResults";
import { bytesToGB, formatBytes, isEligible } from "@/lib/calc";
import { HypotheticalWatermark } from "@/components/evidence/HypotheticalWatermark";
import { cn } from "@/lib/utils";

/** HYPOTHETICAL accuracy vs measured memory. Always watermarked. */
export function AccuracyMemoryScatter({ capBytes, highlightId }: { capBytes: number; highlightId?: string }) {
  const [table, setTable] = useState(false);
  const rows = HYPOTHETICAL_CANDIDATE_ACCURACY.map((h) => {
    const c = CANDIDATES.find((x) => x.id === h.candidateId)!;
    return { id: h.candidateId, gb: Number(bytesToGB(c.weightBytes).toFixed(3)), bytes: c.weightBytes, acc: h.targetTest, eligible: isEligible(c, capBytes) };
  });
  return (
    <HypotheticalWatermark title="Target-test accuracy vs measured weight storage">
      <div className="no-print mb-2 flex justify-end">
        <button type="button" onClick={() => setTable((t) => !t)} data-testid="button-toggle-scatter-table" className="rounded-md border border-border px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{table ? "Show chart" : "Show table"}</button>
      </div>
      {table ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="text-left text-xs text-muted-foreground"><tr><th className="p-1.5">Candidate</th><th className="p-1.5 text-right">Weight (GB, measured)</th><th className="p-1.5 text-right">Accuracy % (hypothetical)</th><th className="p-1.5">Eligible</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-border/50"><td className="p-1.5 font-mono text-xs">{r.id}</td><td className="p-1.5 text-right font-mono text-xs" title={formatBytes(r.bytes) + " bytes"}>{r.gb}</td><td className="p-1.5 text-right font-mono text-xs">{r.acc}</td><td className="p-1.5 text-xs">{r.eligible ? "Yes" : "No"}</td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="h-72" role="img" aria-label="Hypothetical scatter of accuracy against measured weight storage for eight candidates. Use the table toggle for values.">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 16, bottom: 24, left: 0 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
              <XAxis type="number" dataKey="gb" name="Weight" unit=" GB" domain={["dataMin - 0.3", "dataMax + 0.3"]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} label={{ value: "Measured weight storage (GB)", position: "insideBottom", offset: -12, fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <YAxis type="number" dataKey="acc" name="Accuracy" unit="%" domain={["dataMin - 1", "dataMax + 1"]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <ReferenceLine x={Number(bytesToGB(capBytes).toFixed(3))} stroke="hsl(var(--foreground))" strokeDasharray="4 2" label={{ value: "cap", fill: "hsl(var(--foreground))", fontSize: 11, position: "top" }} />
              <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", fontSize: 12 }} formatter={(v: number, n: string) => [v, n + " (hyp.)"]} />
              <Scatter data={rows}>
                {rows.map((r) => <Cell key={r.id} fill={r.eligible ? "hsl(var(--c-hypothetical))" : "hsl(var(--c-planned) / 0.5)"} stroke={r.id === highlightId ? "hsl(var(--foreground))" : "none"} strokeWidth={2} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
      <p className={cn("mt-2 text-xs text-muted-foreground")}>Memory positions are measured; accuracies are sample values. Gray points are over the cap.</p>
    </HypotheticalWatermark>
  );
}
