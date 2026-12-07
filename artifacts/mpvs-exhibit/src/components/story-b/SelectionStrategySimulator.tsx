import { useMemo, useState } from "react";
import { Crown, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { HypotheticalWatermark } from "@/components/evidence/HypotheticalWatermark";
import { useEvidenceMode } from "@/components/evidence/EvidenceModeContext";
import { CANDIDATES, PRIMARY_CAPS } from "@/data/candidates";
import { HYPOTHETICAL_CANDIDATE_ACCURACY } from "@/data/hypotheticalResults";
import { MIXTURE_TARGET_SHARES } from "@/data/storyB";
import { blendAccuracy, eligibleCandidates, isCapUseful, isEligible, selectWinner } from "@/lib/calc";
import { BytesValue } from "./BytesValue";
import { cn } from "@/lib/utils";

type CapKey = keyof typeof PRIMARY_CAPS;

export function SelectionStrategySimulator() {
  const { isVisible, setMode } = useEvidenceMode();
  const [capKey, setCapKey] = useState<CapKey>("low");
  const [share, setShare] = useState<number>(MIXTURE_TARGET_SHARES[1]);
  const cap = PRIMARY_CAPS[capKey].bytes;
  const showHypo = isVisible("hypothetical");

  const rows = useMemo(() => CANDIDATES.map((c, order) => {
    const h = HYPOTHETICAL_CANDIDATE_ACCURACY.find((x) => x.candidateId === c.id);
    return { c, order, eligible: isEligible(c, cap), clean: h?.cleanDev ?? null, target: h?.targetDev ?? null,
      mixed: h ? blendAccuracy(h.cleanDev, h.targetDev, share) : null };
  }), [cap, share]);

  const winners = useMemo(() => {
    const pick = (key: "clean" | "target" | "mixed") => selectWinner(rows.filter((r) => r.eligible && r[key] !== null)
      .map((r) => ({ candidateId: r.c.id, weightBytes: r.c.weightBytes, accuracy: r[key]!, order: r.order })))?.candidateId ?? null;
    return { clean: pick("clean"), target: pick("target"), mixed: pick("mixed") };
  }, [rows]);

  const useful = isCapUseful(CANDIDATES, cap);
  const nElig = eligibleCandidates(CANDIDATES, cap).length;

  const controls = (
    <div className="no-print mb-4 flex flex-wrap items-center gap-3">
      <div role="radiogroup" aria-label="Memory cap" className="inline-flex rounded-lg border border-border p-1">
        {(Object.keys(PRIMARY_CAPS) as CapKey[]).map((k) => (
          <button key={k} role="radio" aria-checked={capKey === k} data-testid={`button-cap-${k}`} onClick={() => setCapKey(k)}
            className={cn("rounded-md px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", capKey === k ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
            {PRIMARY_CAPS[k].label}
          </button>
        ))}
      </div>
      <span className="text-sm">Cap <BytesValue bytes={cap} /> · {nElig} eligible <EvidenceBadge level="measured" /></span>
      {!useful ? <span className="text-sm text-warning">Fewer than two eligible candidates — selection cannot run.</span> : null}
    </div>
  );

  if (!showHypo) {
    return (
      <div className="rounded-xl border border-dashed border-hypothetical/60 bg-card/60 p-6">
        {controls}
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <EyeOff className="h-6 w-6 text-hypothetical" aria-hidden />
          <p className="text-sm">Development accuracies do not exist yet: the final sweep is still in progress. Candidate storage and eligibility above are measured. To see how the selection table will work, switch to hypothetical sample values.</p>
          <Button variant="outline" className="no-print shrink-0 border-hypothetical text-hypothetical" data-testid="button-show-hypothetical-selection" onClick={() => setMode("both")}>Show hypothetical example</Button>
        </div>
      </div>
    );
  }

  const W = ({ id, k }: { id: string; k: string }) => <span className="inline-flex items-center gap-1 rounded bg-connector/20 px-1.5 text-[11px] text-connector"><Crown className="h-3 w-3" aria-hidden />{k}<span className="sr-only"> winner {id}</span></span>;

  return (
    <div>
      {controls}
      <label className="no-print mb-4 flex items-center gap-2 text-sm">Mixture target share
        <select data-testid="select-mixture-share" value={share} onChange={(e) => setShare(Number(e.target.value))} className="rounded-md border border-input bg-background px-2 py-1">
          {MIXTURE_TARGET_SHARES.map((s) => <option key={s} value={s}>{s}%</option>)}
        </select>
      </label>
      <HypotheticalWatermark title="Development selection table (sample accuracies)">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm tabular-nums">
            <caption className="sr-only">Development selection table; accuracies are hypothetical</caption>
            <thead className="text-left font-mono text-[11px] uppercase text-muted-foreground">
              <tr><th className="py-2">Candidate</th><th>Weight storage</th><th>Eligible under cap?</th><th>Clean dev acc.</th><th>Target dev acc.</th><th>Mixed {share}% dev acc.</th><th>Selected under</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.c.id} className={cn("border-t border-border", !r.eligible && "opacity-40")} data-testid={`row-selection-${r.c.id}`}>
                  <th scope="row" className="py-2 text-left font-mono text-xs font-normal">{r.c.id}</th>
                  <td><BytesValue bytes={r.c.weightBytes} /></td>
                  <td>{r.eligible ? "Yes" : "No"}</td>
                  <td>{r.clean?.toFixed(1) ?? "—"}%</td><td>{r.target?.toFixed(1) ?? "—"}%</td><td>{r.mixed?.toFixed(2) ?? "—"}%</td>
                  <td className="space-x-1">
                    {useful && winners.clean === r.c.id ? <W id={r.c.id} k="Clean" /> : null}
                    {useful && winners.target === r.c.id ? <W id={r.c.id} k="Target" /> : null}
                    {useful && winners.mixed === r.c.id ? <W id={r.c.id} k={`Mixed ${share}%`} /> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Mixed column is an illustrative weighted blend of the sample clean and target values. Storage and eligibility are measured.</p>
      </HypotheticalWatermark>
    </div>
  );
}
