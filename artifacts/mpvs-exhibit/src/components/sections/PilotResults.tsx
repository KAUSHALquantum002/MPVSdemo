import { AlertTriangle } from "lucide-react";
import { SectionShell, Panel } from "@/components/story-b/SectionShell";
import { PilotResultsChart } from "@/components/story-b/PilotResultsChart";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { PILOT_ENVIRONMENT as E, PILOT_THROUGHPUT as T, PILOT_WARNING } from "@/data/observedResults";
import { formatBytes } from "@/lib/calc";

const WHY = [
  "Sampling variation",
  "Some questions may become visually easier",
  "Model confidence may change",
  "The pilot sample is small",
  "Accuracy is not guaranteed to decrease monotonically with corruption",
];

export function PilotResults() {
  const env: [string, string][] = [
    ["GPU", E.gpu], ["Batch size", String(E.batchSize)], ["Model", E.model], ["Candidate", `${E.candidate} (full FP16 reference)`],
    ["Conditions", `${E.conditions} frozen`], ["Pilot questions per condition", String(E.questionsPerCondition)], ["Total generated answers", formatBytes(E.totalAnswers)],
  ];
  const tp: [string, string][] = [
    ["Generated", formatBytes(T.generated)], ["Infrastructure failures", String(T.infrastructureFailures)], ["Invalid answers", String(T.invalidAnswers)],
    ["Correct answers", String(T.correct)], ["Wall time", `≈ ${T.wallTimeSeconds} s`], ["Seconds per answer", `≈ ${T.secondsPerAnswer}`],
    ["Answers per hour (projected)", `≈ ${formatBytes(T.answersPerHour)}`], ["Peak allocated CUDA", `≈ ${T.peakAllocatedGiB} GiB`], ["Peak reserved CUDA", `≈ ${T.peakReservedGiB} GiB`],
  ];
  const kv = (rows: [string, string][]) => (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
      {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="font-mono">{v}</dd></div>)}
    </dl>
  );
  return (
    <SectionShell id="pilot" number={12} kicker="M3 pilot" title="The CelebA pilot: does the pipeline actually run?">
      <div role="note" className="mb-8 flex gap-4 rounded-xl border-2 border-progress bg-progress/10 p-5 sm:p-6">
        <AlertTriangle className="h-7 w-7 shrink-0 text-progress" aria-hidden />
        <p className="text-base font-medium leading-relaxed sm:text-lg">{PILOT_WARNING}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel label="Accuracy by condition · full FP16 candidate">
          <EvidenceBadge level="measured" detail="on NVIDIA T4" />
          <div className="mt-3"><PilotResultsChart /></div>
        </Panel>
        <div className="space-y-6">
          <Panel label="Environment"><EvidenceBadge level="measured" /><div className="mt-3">{kv(env)}</div></Panel>
          <Panel label="Throughput"><EvidenceBadge level="measured" /><div className="mt-3">{kv(tp)}</div></Panel>
        </div>
      </div>
      <Panel className="mt-6" label="Why could corrupted images score higher than clean?">
        <ul className="grid gap-2 sm:grid-cols-2 text-sm">{WHY.map((w) => <li key={w} className="border-l-2 border-blur pl-3">{w}</li>)}</ul>
        <p className="mt-3 text-sm text-muted-foreground">Darker or blurrier does not necessarily mean less accurate. Only the final paired analysis can say more.</p>
      </Panel>
    </SectionShell>
  );
}
