import { ArrowDown, Equal, ArrowUp } from "lucide-react";
import { DeltaCalculator } from "@/components/story-c/DeltaCalculator";
import { SectionShell, Term } from "@/components/story-c/SectionShell";

const SYMBOLS = [
  { sym: "B", text: <>measured weight-memory cap — every candidate compared must fit under it (<Term term="Memory cap" />)</> },
  { sym: "t", text: <>target corruption condition, e.g. darkness 0.35 or Gaussian blur 1.00</> },
  { sym: "clean-selected", text: <>candidate chosen using clean <Term term="Development set">development data</Term></> },
  { sym: "target-selected", text: <>candidate chosen using target-condition development data</> },
  { sym: "same items", text: <>both candidates are evaluated on the same target test variants (<Term term="Paired evaluation" />)</> },
];

const READINGS = [
  { Icon: ArrowUp, name: "Positive Δ", text: "Target-aware development selection performed better on target test data.", cls: "border-measured/40 text-measured" },
  { Icon: Equal, name: "Zero Δ", text: "Both strategies performed equally, possibly because they selected the same candidate.", cls: "border-border text-foreground" },
  { Icon: ArrowDown, name: "Negative Δ", text: "Clean development selection performed better.", cls: "border-test/40 text-test" },
];

export function PrimaryMeasurement() {
  return (
    <SectionShell
      id="delta"
      number="17"
      eyebrow="The primary measurement"
      title={<>One number per cap and condition: <span className="font-mono text-primary">Δ(B, t)</span></>}
      intro="Everything before this room exists to make one comparison fair. Here is the comparison."
    >
      <div
        role="math"
        aria-label="Delta of B and t equals 100 times the accuracy of the target-selected candidate on target test data minus the accuracy of the clean-selected candidate on target test data"
        className="relative overflow-hidden rounded-2xl border border-border bg-card px-5 py-8 sm:px-10 sm:py-12"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--c-test)/0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,hsl(var(--c-dev)/0.12),transparent_55%)]" />
        <div className="relative flex flex-col items-center gap-4 text-center font-mono lg:flex-row lg:justify-center lg:gap-5 lg:text-left">
          <span className="text-4xl font-semibold sm:text-5xl">Δ(B, t) =</span>
          <span className="text-2xl text-muted-foreground sm:text-3xl">100 ×</span>
          <span className="text-4xl text-muted-foreground" aria-hidden>[</span>
          <div className="flex flex-col items-center gap-2 lg:items-start">
            <span className="rounded-lg border border-test/50 bg-test/10 px-3 py-2 text-sm sm:text-base">Accuracy of <b>target-selected</b> candidate on target test data</span>
            <span className="text-2xl" aria-hidden>−</span>
            <span className="rounded-lg border border-clean/40 bg-clean/10 px-3 py-2 text-sm sm:text-base">Accuracy of <b>clean-selected</b> candidate on target test data</span>
          </div>
          <span className="text-4xl text-muted-foreground" aria-hidden>]</span>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <dl className="divide-y divide-border rounded-xl border border-border bg-card/60">
            {SYMBOLS.map((s) => (
              <div key={s.sym} className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-3 text-sm">
                <dt className="font-mono font-semibold text-primary">{s.sym}</dt>
                <dd className="text-muted-foreground">{s.text}</dd>
              </div>
            ))}
          </dl>
          <ul className="grid gap-3">
            {READINGS.map(({ Icon, name, text, cls }) => (
              <li key={name} className={`flex gap-3 rounded-xl border bg-card/60 p-4 ${cls}`}>
                <Icon aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
                <div><p className="font-semibold">{name}</p><p className="text-sm text-muted-foreground">{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <DeltaCalculator />
      </div>

      <blockquote className="mt-10 border-l-4 border-primary pl-5 text-xl font-medium leading-snug sm:text-2xl">
        “Positive, zero, negative, small, and statistically inconclusive outcomes are all valid research results.”
      </blockquote>
    </SectionShell>
  );
}
