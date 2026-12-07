import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PILOT_RESULTS } from "@/data/observedResults";

const color = (c: string) => (c.startsWith("Clean") ? "hsl(var(--c-clean))" : c.startsWith("Dark") ? "hsl(var(--c-fp16))" : "hsl(var(--c-blur))");

export function PilotResultsChart() {
  const [table, setTable] = useState(false);
  return (
    <div>
      <div className="no-print mb-3 flex justify-end">
        <Button size="sm" variant="outline" data-testid="button-toggle-pilot-table" aria-pressed={table} onClick={() => setTable(!table)}>
          {table ? <><BarChart3 className="mr-1 h-4 w-4" aria-hidden />Chart view</> : <><Table2 className="mr-1 h-4 w-4" aria-hidden />Table view</>}
        </Button>
      </div>
      {table ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm tabular-nums">
            <caption className="sr-only">Measured pilot accuracy by condition</caption>
            <thead className="text-left font-mono text-xs uppercase text-muted-foreground"><tr><th className="py-2">Condition</th><th>Total</th><th>Correct</th><th>Accuracy</th></tr></thead>
            <tbody>{PILOT_RESULTS.map((r) => (
              <tr key={r.condition} className="border-t border-border"><th scope="row" className="py-2 text-left font-medium">{r.condition}</th><td>{r.total}</td><td>{r.correct}</td><td>{r.accuracyPercent.toFixed(2)}%</td></tr>
            ))}</tbody>
          </table>
        </div>
      ) : (
        <div className="h-72" role="img" aria-label={`Bar chart of measured pilot accuracy: ${PILOT_RESULTS.map((r) => `${r.condition} ${r.accuracyPercent.toFixed(2)}%`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...PILOT_RESULTS]} margin={{ top: 24, right: 8, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="condition" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} interval={0} />
              <YAxis domain={[80, 95]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} unit="%" />
              <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))" }}
                formatter={(v: number, _n, p) => [`${v.toFixed(2)}% (${p.payload.correct}/${p.payload.total})`, "Accuracy"]} />
              <Bar dataKey="accuracyPercent" radius={[4, 4, 0, 0]}>
                {PILOT_RESULTS.map((r) => <Cell key={r.condition} fill={color(r.condition)} />)}
                <LabelList dataKey="accuracyPercent" position="top" formatter={(v: number) => `${v.toFixed(2)}%`} style={{ fill: "hsl(var(--foreground))", fontSize: 11 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Y-axis starts at 80% to make small differences visible — they are small.</p>
    </div>
  );
}
