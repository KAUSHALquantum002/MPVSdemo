import { Clock } from "lucide-react";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { CANDIDATES } from "@/data/candidates";
import { EXPERIMENT_PROGRESS as P } from "@/data/experimentProgress";
import { PILOT_THROUGHPUT } from "@/data/observedResults";
import { estimateRemainingHours, formatBytes, isExperimentComplete, progressSummary } from "@/lib/calc";

/** Driven only by src/data/experimentProgress.ts. */
export function ExperimentProgressBoard() {
  const s = progressSummary(P.candidates, P.totalPerCandidate, CANDIDATES.length);
  const done = isExperimentComplete(P.status, s);
  const hours = estimateRemainingHours(s.remaining, PILOT_THROUGHPUT.secondsPerAnswer);
  const stats: [string, string][] = [
    ["Completed", formatBytes(s.completed)], ["Required", formatBytes(s.required)],
    ["Completion", `${s.percent.toFixed(1)}%`], ["Remaining", formatBytes(s.remaining)],
  ];
  return (
    <div className="rounded-xl border-2 border-progress/60 bg-card/70 p-5" data-testid="board-progress">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h3 className="mr-2 text-lg font-semibold">Final sweep progress · <span className="font-mono text-base">{P.dataset}</span></h3>
        <EvidenceBadge level={done ? "measured" : "in_progress"} />
        <span className="text-xs text-muted-foreground">updatedAt: <span className="font-mono">{P.updatedAt}</span></span>
      </div>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {stats.map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-mono text-xl tabular-nums" data-testid={`text-progress-${k.toLowerCase()}`}>{v}</dd></div>)}
        <div className="col-span-2 sm:col-span-1">
          <dt className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" aria-hidden />Estimate</dt>
          <dd className="font-mono text-xl tabular-nums">≈ {hours.toFixed(1)} GPU h</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">
        Estimate only: remaining predictions × {PILOT_THROUGHPUT.secondsPerAnswer} s per answer (measured in the pilot, batch size 1). Real runtime varies by candidate and session.
      </p>
      <ul className="mt-4 space-y-1.5">
        {CANDIDATES.map((c) => {
          const n = Math.min(P.candidates[c.id] ?? 0, P.totalPerCandidate);
          const pct = (n / P.totalPerCandidate) * 100;
          return (
            <li key={c.id} className="grid grid-cols-[minmax(0,11rem)_1fr_auto] items-center gap-3 text-xs">
              <span className="truncate font-mono">{c.id}</span>
              <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={n} aria-valuemin={0} aria-valuemax={P.totalPerCandidate} aria-label={`${c.id} progress`}>
                <div className="h-full bg-progress" style={{ width: `${pct}%` }} />
              </div>
              <span className="font-mono tabular-nums text-muted-foreground">{formatBytes(n)} / {formatBytes(P.totalPerCandidate)}</span>
            </li>
          );
        })}
      </ul>
      {!done ? <p className="mt-3 text-sm text-progress">Analysis is blocked until every candidate covers the identical variant set.</p> : null}
    </div>
  );
}
