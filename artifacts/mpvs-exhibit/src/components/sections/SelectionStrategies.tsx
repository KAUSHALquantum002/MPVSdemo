import { SectionShell, Panel } from "@/components/story-b/SectionShell";
import { SelectionStrategySimulator } from "@/components/story-b/SelectionStrategySimulator";
import { MIXTURE_TARGET_SHARES } from "@/data/storyB";

const STRATS = [
  { n: "Clean-selected", d: "Choose the best eligible candidate using clean development images.", c: "border-clean/60" },
  { n: "Target-selected", d: "Choose the best eligible candidate using development images corrupted with the target condition.", c: "border-blur/60" },
  ...MIXTURE_TARGET_SHARES.map((s) => ({ n: `Mixed ${s}%`, d: `Use a fixed group-level mixture with ${s}% target-condition groups.`, c: "border-dev/60" })),
];

export function SelectionStrategies() {
  return (
    <SectionShell id="strategies" number={16} kicker="Choosing" title="Selection strategies"
      intro="Each strategy picks one winner from the same eligible candidates, using only development data.">
      <div className="space-y-8">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STRATS.map((s, i) => (
            <li key={s.n} className={`rounded-xl border-t-4 bg-card/70 p-4 ${s.c}`}>
              <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
              <h3 className="font-semibold">{s.n}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="grid gap-4 md:grid-cols-2">
          <Panel label="Mixture rule">
            <ul className="space-y-1.5 text-sm">
              <li>Assign either clean or target imagery to each development group.</li>
              <li>Never duplicate both clean and corrupted versions of the same group merely to increase sample size.</li>
              <li>Use the same development sampling budget for every candidate.</li>
            </ul>
          </Panel>
          <Panel label="Tie-breaking order">
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              <li>Higher development accuracy</li><li>Lower measured weight storage</li><li>Frozen candidate order</li>
            </ol>
            <p className="mt-2 text-sm text-muted-foreground">Tie-breaking is fixed before test evaluation.</p>
          </Panel>
        </div>
        <SelectionStrategySimulator />
      </div>
    </SectionShell>
  );
}
