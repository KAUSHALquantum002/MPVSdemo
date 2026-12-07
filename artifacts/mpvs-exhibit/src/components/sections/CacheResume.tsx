import { KeyRound } from "lucide-react";
import { SectionShell, Panel } from "@/components/story-b/SectionShell";
import { CacheResumeAnimation } from "@/components/story-b/CacheResumeAnimation";
import { ExperimentProgressBoard } from "@/components/story-b/ExperimentProgressBoard";
import { Term } from "@/components/story-b/Term";
import { CACHE_KEY_FIELDS } from "@/data/storyB";

const FACTS = [
  "One cache file per candidate",
  "Completed predictions are skipped",
  "Interrupted work resumes from the next missing variant",
  "A partial chunk is safe",
  "Different candidates may temporarily have different progress",
  "Analysis is blocked until every candidate covers the identical variant set",
];

export function CacheResume() {
  return (
    <SectionShell id="cache" number={14} kicker="Resilience" title="A prediction cache that survives disconnects"
      intro="Free GPU sessions drop. The pipeline is built so that a lost session costs minutes, not days.">
      <div className="space-y-6">
        <Panel><CacheResumeAnimation /></Panel>
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel label="How resuming works">
            <ul className="space-y-1.5 text-sm">{FACTS.map((f) => <li key={f} className="border-l-2 border-progress/60 pl-3">{f}</li>)}</ul>
          </Panel>
          <Panel label="What a cache key binds">
            <p className="mb-3 flex items-center gap-2 text-sm"><KeyRound className="h-4 w-4 text-connector" aria-hidden />A <Term term="Cache key">cache key</Term> ties each stored prediction to:</p>
            <ul className="flex flex-wrap gap-1.5">{CACHE_KEY_FIELDS.map((f) => <li key={f} className="rounded border border-border bg-background/60 px-2 py-0.5 font-mono text-xs">{f}</li>)}</ul>
          </Panel>
        </div>
        <ExperimentProgressBoard />
      </div>
    </SectionShell>
  );
}
