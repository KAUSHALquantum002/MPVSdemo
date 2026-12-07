import { useState } from "react";
import { CheckCircle2, EyeOff, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionShell, Panel } from "@/components/story-b/SectionShell";
import { SyntheticFace } from "@/components/story-b/SyntheticFace";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { ANSWERABILITY_REVIEW } from "@/data/datasets";
import { formatBytes } from "@/lib/calc";

const EXAMPLES = [
  { kind: "darkness" as const, value: 0.35, q: "Is the person wearing eyeglasses?", answerable: true,
    why: "Dark, and harder to see — but the frames are still visible. Hard is not the same as unanswerable, so this stays in scope." },
  { kind: "darkness" as const, value: 0.05, q: "Is the person wearing eyeglasses?", answerable: false,
    why: "Almost nothing remains in the pixels. No careful human could answer, so a wrong model answer here would not be a model failure." },
];

export function AnswerabilityReview() {
  const r = ANSWERABILITY_REVIEW;
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<boolean | null>(null);
  const ex = EXAMPLES[idx];
  return (
    <SectionShell id="answerability" number={11} kicker="Human check" title="Human answerability review"
      intro="Before evaluating the model, a human checks whether the corrupted image still supports answering the original question. This prevents the experiment from treating an impossible image as a model failure.">
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel label="CelebA pilot review">
          <EvidenceBadge level="measured" />
          <dl className="mt-4 grid grid-cols-2 gap-4">
            {[["Reviewed corrupted pilot variants", r.reviewed], ["Answerable", r.answerable], ["Unanswerable", r.unanswerable], ["Missing decisions", r.missingDecisions]].map(([l, v]) => (
              <div key={l as string}><dt className="text-xs text-muted-foreground">{l}</dt><dd className="font-mono text-3xl tabular-nums">{formatBytes(v as number)}</dd></div>
            ))}
          </dl>
          <p className="mt-3 flex items-center gap-2 text-sm text-measured"><CheckCircle2 className="h-4 w-4" aria-hidden />Validation {r.validationPassed ? "passed" : "not passed"}</p>
          <ul className="mt-4 space-y-1 text-sm">
            <li className="flex gap-2"><EyeOff className="h-4 w-4 text-muted-foreground" aria-hidden />Is model-independent</li>
            <li className="flex gap-2"><EyeOff className="h-4 w-4 text-muted-foreground" aria-hidden />Does not inspect whether SmolVLM answered correctly</li>
            <li className="flex gap-2"><EyeOff className="h-4 w-4 text-muted-foreground" aria-hidden />Is completed before final scoring</li>
            <li className="flex gap-2"><EyeOff className="h-4 w-4 text-muted-foreground" aria-hidden />Is used to decide which severity settings remain in scope</li>
          </ul>
        </Panel>
        <Panel label={`Be the reviewer · example ${idx + 1} of ${EXAMPLES.length}`}>
          <div className="flex gap-4">
            <SyntheticFace kind={ex.kind} value={ex.value} className="h-36 w-36 shrink-0 rounded-lg" label="Synthetic corrupted image for review" />
            <div>
              <p className="text-sm text-muted-foreground">Question</p>
              <p className="font-semibold">{ex.q}</p>
              <div className="no-print mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" data-testid="button-answerable" onClick={() => setPick(true)}><CheckCircle2 className="mr-1 h-4 w-4" aria-hidden />Answerable</Button>
                <Button size="sm" variant="outline" data-testid="button-not-answerable" onClick={() => setPick(false)}><XCircle className="mr-1 h-4 w-4" aria-hidden />Not answerable</Button>
              </div>
            </div>
          </div>
          <div aria-live="polite" className="mt-4 min-h-16 text-sm">
            {pick !== null ? (
              <p className={pick === ex.answerable ? "text-measured" : "text-connector"}>
                <strong>{pick === ex.answerable ? "Agrees with the example decision." : `Example decision: ${ex.answerable ? "answerable" : "not answerable"}.`}</strong> {ex.why}
              </p>
            ) : <p className="text-muted-foreground">Decide without knowing what any model said.</p>}
          </div>
          <Button size="sm" variant="ghost" className="no-print" data-testid="button-next-example" onClick={() => { setIdx((idx + 1) % EXAMPLES.length); setPick(null); }}>Next example</Button>
          <p className="mt-3 rounded-md bg-background/50 p-3 text-sm"><strong>"Hard" is not "unanswerable."</strong> Reviewers keep difficult images — removing them would hide exactly the shift the project studies.</p>
        </Panel>
      </div>
    </SectionShell>
  );
}
