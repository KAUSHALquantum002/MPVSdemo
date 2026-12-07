import { useMemo } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Scatter, ScatterChart, Tooltip as RTooltip, XAxis, YAxis, ZAxis,
} from "recharts";
import { CANDIDATES, PRIMARY_CAPS } from "@/data/candidates";
import {
  HYPOTHETICAL_CANDIDATE_ACCURACY, HYPOTHETICAL_DELTA_GRID, HYPOTHETICAL_SELECTION_STABILITY,
} from "@/data/hypotheticalResults";
import { HypotheticalWatermark } from "@/components/evidence/HypotheticalWatermark";
import { bytesToGB, COMPONENTS, eligibleCandidates, formatBytes, formatDelta, formatGB, intervalIncludesZero, parseCandidateId, selectWinner } from "@/lib/calc";
import { AllocationChip, CHART, ChartOrTable, DataTable, tooltipStyle } from "./SectionShell";

const AXIS = { stroke: CHART.axis, fontSize: 11 };
const capLabel = (bytes: number) => Object.values(PRIMARY_CAPS).find((c) => c.bytes === bytes)?.label ?? formatGB(bytes);
const CAPS = Object.values(PRIMARY_CAPS);
const short = (id: string) => id.replace(/v-|c-|l-/g, "").replace(/_/g, "·").toUpperCase();

function joined() {
  return HYPOTHETICAL_CANDIDATE_ACCURACY.map((h) => {
    const c = CANDIDATES.find((x) => x.id === h.candidateId)!;
    return { ...h, weightBytes: c.weightBytes, gb: bytesToGB(c.weightBytes), order: CANDIDATES.indexOf(c) };
  });
}

type Strategy = "cleanDev" | "targetDev" | "mixedDev";
const STRATS: { key: Strategy; label: string }[] = [
  { key: "cleanDev", label: "Clean-selected" },
  { key: "targetDev", label: "Target-selected" },
  { key: "mixedDev", label: "Mixed 50%" },
];

function winners() {
  const rows = joined();
  return CAPS.map((cap) => {
    const eligible = new Set(eligibleCandidates(CANDIDATES, cap.bytes).map((c) => c.id));
    const pool = rows.filter((r) => eligible.has(r.candidateId));
    const out: Record<Strategy, string | null> = { cleanDev: null, targetDev: null, mixedDev: null };
    for (const s of STRATS) {
      out[s.key] = selectWinner(pool.map((r) => ({ candidateId: r.candidateId, weightBytes: r.weightBytes, accuracy: r[s.key], order: r.order })))?.candidateId ?? null;
    }
    return { cap, eligibleCount: pool.length, ...out };
  });
}

export function AccuracyMemoryScatter() {
  const data = joined();
  return (
    <HypotheticalWatermark title="1. Target-test accuracy versus measured weight memory">
      <ChartOrTable label="accuracy vs memory"
        chart={
          <div className="h-64" role="img" aria-label="Scatter of hypothetical target-test accuracy against measured weight memory for eight candidates">
            <ResponsiveContainer>
              <ScatterChart margin={{ top: 10, right: 16, bottom: 20, left: 0 }}>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" />
                <XAxis type="number" dataKey="gb" name="Weight" unit=" GB" domain={[1.4, 4.7]} tick={AXIS} label={{ value: "Measured weight storage (GB)", position: "insideBottom", offset: -10, fill: CHART.axis, fontSize: 11 }} />
                <YAxis type="number" dataKey="targetTest" name="Accuracy" unit="%" domain={[80, 90]} tick={AXIS} />
                <ZAxis range={[90, 90]} />
                <RTooltip {...tooltipStyle} formatter={(v: number, n: string) => [n === "Weight" ? `${v.toFixed(3)} GB` : `${v}%`, n]} />
                <Scatter data={data}>
                  {data.map((d) => <Cell key={d.candidateId} fill={parseCandidateId(d.candidateId)?.language === "fp16" ? CHART.fp16 : CHART.nf4} />)}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
            <p className="text-xs text-muted-foreground">Dot color: language backbone <span className="text-fp16">FP16</span> or <span className="text-nf4">NF4</span>.</p>
          </div>
        }
        table={<DataTable caption="Hypothetical accuracy vs memory" headers={["Candidate", "Weight bytes", "GB", "Target test %"]}
          rows={data.map((d) => [d.candidateId, formatBytes(d.weightBytes), d.gb.toFixed(3), d.targetTest.toFixed(1)])} />}
      />
    </HypotheticalWatermark>
  );
}

export function DeltaByConditionChart() {
  const conds = [...new Set(HYPOTHETICAL_DELTA_GRID.map((d) => d.condition))];
  const data = conds.map((c) => {
    const row: Record<string, string | number> = { condition: c };
    for (const cap of CAPS) row[cap.label] = HYPOTHETICAL_DELTA_GRID.find((d) => d.condition === c && d.capBytes === cap.bytes)?.delta ?? 0;
    return row;
  });
  return (
    <HypotheticalWatermark title="2. Δ by corruption condition and memory cap">
      <ChartOrTable label="delta by condition"
        chart={
          <div className="h-64" role="img" aria-label="Grouped bars of hypothetical delta per corruption condition at low and higher caps">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="condition" tick={{ ...AXIS, fontSize: 10 }} interval={0} />
                <YAxis tick={AXIS} unit=" pp" />
                <RTooltip {...tooltipStyle} formatter={(v: number) => formatDelta(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey={CAPS[0].label} fill={CHART.dev} radius={[3, 3, 0, 0]} />
                <Bar dataKey={CAPS[1].label} fill={CHART.test} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        }
        table={<DataTable caption="Hypothetical delta grid" headers={["Condition", "Cap", "Cap bytes", "Δ"]}
          rows={HYPOTHETICAL_DELTA_GRID.map((d) => [d.condition, capLabel(d.capBytes), formatBytes(d.capBytes), formatDelta(d.delta)])} />}
      />
    </HypotheticalWatermark>
  );
}

export function SelectionFrequencyChart() {
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    winners().forEach((w) => STRATS.forEach((s) => { const id = w[s.key]; if (id) m.set(id, (m.get(id) ?? 0) + 1); }));
    return [...m.entries()].map(([id, n]) => ({ id: short(id), full: id, n }));
  }, []);
  return (
    <HypotheticalWatermark title="3. Candidate selection frequency (across caps × strategies)">
      <ChartOrTable label="selection frequency"
        chart={
          <div className="h-56" role="img" aria-label="Bar chart of how many cap and strategy combinations selected each candidate in the hypothetical example">
            <ResponsiveContainer>
              <BarChart data={counts} layout="vertical" margin={{ left: 30, right: 16 }}>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={AXIS} />
                <YAxis type="category" dataKey="id" tick={{ ...AXIS, fontSize: 10 }} width={110} />
                <RTooltip {...tooltipStyle} />
                <Bar dataKey="n" name="Times selected" fill={CHART.hypo} radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        }
        table={<DataTable caption="Hypothetical selection counts" headers={["Candidate", "Times selected"]} rows={counts.map((c) => [c.full, c.n])} />}
      />
    </HypotheticalWatermark>
  );
}

export function DevWinnerComparison() {
  const ws = winners();
  return (
    <HypotheticalWatermark title="4. Clean versus target development winner">
      <div className="space-y-3">
        {ws.map((w) => (
          <div key={w.cap.label} className="rounded-lg border border-border bg-background/40 p-3">
            <p className="text-sm font-semibold">{w.cap.label} <span className="font-mono text-xs font-normal text-muted-foreground" title={`${formatBytes(w.cap.bytes)} bytes`}>{formatGB(w.cap.bytes)} · {w.eligibleCount} eligible</span></p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <div><p className="text-xs text-muted-foreground">Clean-selected</p>{w.cleanDev ? <AllocationChip id={w.cleanDev} /> : "—"}</div>
              <div><p className="text-xs text-muted-foreground">Target-selected</p>{w.targetDev ? <AllocationChip id={w.targetDev} /> : "—"}</div>
            </div>
            <p className="mt-2 text-xs">{w.cleanDev === w.targetDev ? "Same winner: Δ would be exactly zero by construction." : "Different winners: Δ measures the cost of choosing on clean images."}</p>
          </div>
        ))}
      </div>
    </HypotheticalWatermark>
  );
}

export function ComponentPrecisionChart() {
  const rows = joined();
  const data = COMPONENTS.map((k) => {
    const avg = (p: "fp16" | "nf4") => {
      const xs = rows.filter((r) => parseCandidateId(r.candidateId)?.[k] === p).map((r) => r.targetTest);
      return Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100;
    };
    return { component: k[0].toUpperCase() + k.slice(1), FP16: avg("fp16"), NF4: avg("nf4") };
  });
  return (
    <HypotheticalWatermark title="5. Component precision comparison (mean target-test accuracy)">
      <ChartOrTable label="component precision"
        chart={
          <div className="h-56" role="img" aria-label="Mean hypothetical accuracy of candidates with each component in FP16 versus NF4">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="component" tick={AXIS} />
                <YAxis domain={[80, 90]} tick={AXIS} unit="%" />
                <RTooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="FP16" fill={CHART.fp16} radius={[3, 3, 0, 0]} />
                <Bar dataKey="NF4" fill={CHART.nf4} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        }
        table={<DataTable caption="Hypothetical component means" headers={["Component", "FP16 mean %", "NF4 mean %"]} rows={data.map((d) => [d.component, d.FP16, d.NF4])} />}
      />
      <p className="mt-2 text-xs text-muted-foreground">Averages mix other components too, so this is descriptive only. One-component claims need the pairs in Room 20.</p>
    </HypotheticalWatermark>
  );
}

export function InvalidRateChart() {
  const data = HYPOTHETICAL_CANDIDATE_ACCURACY.map((h) => ({ id: short(h.candidateId), full: h.candidateId, rate: h.invalidRatePercent }));
  return (
    <HypotheticalWatermark title="6. Invalid-answer rate by candidate">
      <ChartOrTable label="invalid rate"
        chart={
          <div className="h-56" role="img" aria-label="Hypothetical invalid-answer rate per candidate">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="id" tick={{ ...AXIS, fontSize: 9 }} interval={0} angle={-25} textAnchor="end" />
                <YAxis tick={AXIS} unit="%" />
                <RTooltip {...tooltipStyle} />
                <Bar dataKey="rate" name="Invalid %" fill={CHART.warning} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        }
        table={<DataTable caption="Hypothetical invalid rate" headers={["Candidate", "Invalid answers %"]} rows={data.map((d) => [d.full, d.rate.toFixed(1)])} />}
      />
      <p className="mt-2 text-xs text-muted-foreground">Invalid answers count as incorrect, so they are already inside every accuracy above.</p>
    </HypotheticalWatermark>
  );
}

export function ConfidenceIntervalsChart() {
  const rows = HYPOTHETICAL_DELTA_GRID;
  const lo = Math.floor(Math.min(...rows.map((r) => r.low))) - 0.5;
  const hi = Math.ceil(Math.max(...rows.map((r) => r.high))) + 0.5;
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  return (
    <HypotheticalWatermark title="7. Δ with 95% confidence intervals">
      <ChartOrTable label="confidence intervals"
        chart={
          <div role="img" aria-label="Forest plot of hypothetical delta intervals; every interval crosses zero">
            <div className="relative space-y-2 py-2">
              <div className="absolute bottom-0 top-0 w-px bg-warning/70" style={{ left: `calc(10.5rem + (100% - 10.5rem) * ${x(0) / 100})` }} />
              {rows.map((r, i) => (
                <div key={i} className="grid grid-cols-[10.5rem_1fr] items-center text-xs">
                  <span className="truncate text-muted-foreground">{r.condition} · {capLabel(r.capBytes)}</span>
                  <div className="relative h-4">
                    <div className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-hypothetical" style={{ left: `${x(r.low)}%`, width: `${x(r.high) - x(r.low)}%` }} />
                    <div className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-foreground" style={{ left: `${x(r.delta)}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-[10.5rem_1fr] font-mono text-[10px] text-muted-foreground"><span /><div className="flex justify-between"><span>{lo} pp</span><span>0</span><span>+{hi} pp</span></div></div>
          </div>
        }
        table={<DataTable caption="Hypothetical intervals" headers={["Condition", "Cap", "Δ", "95% CI", "Includes 0?"]}
          rows={rows.map((r) => [r.condition, capLabel(r.capBytes), formatDelta(r.delta), `${formatDelta(r.low)} to ${formatDelta(r.high)}`, intervalIncludesZero(r.low, r.high) ? "Yes" : "No"])} />}
      />
    </HypotheticalWatermark>
  );
}

export function SelectionStabilityChart() {
  const data = HYPOTHETICAL_SELECTION_STABILITY.map((s) => ({ id: short(s.candidateId), full: s.candidateId, Clean: s.cleanStrategyPercent, Target: s.targetStrategyPercent }));
  return (
    <HypotheticalWatermark title="8. Development selection stability (share of resamples won)">
      <ChartOrTable label="selection stability"
        chart={
          <div className="h-56" role="img" aria-label="Share of development resamples in which each candidate won, clean versus target strategy">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
                <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="id" tick={{ ...AXIS, fontSize: 10 }} interval={0} />
                <YAxis tick={AXIS} unit="%" />
                <RTooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Clean" fill={CHART.axis} radius={[3, 3, 0, 0]} />
                <Bar dataKey="Target" fill={CHART.test} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        }
        table={<DataTable caption="Hypothetical selection stability" headers={["Candidate", "Clean strategy %", "Target strategy %"]} rows={data.map((d) => [d.full, d.Clean, d.Target])} />}
      />
    </HypotheticalWatermark>
  );
}
