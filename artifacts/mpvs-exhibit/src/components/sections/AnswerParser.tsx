import { useState } from "react";
import { CheckCircle2, ServerCrash, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SectionShell, Panel } from "@/components/story-b/SectionShell";
import { Term } from "@/components/story-b/Term";
import { PARSER } from "@/data/storyB";
import { parseAnswer } from "@/lib/calc";

function Chip({ s, onPick }: { s: string; onPick: (s: string) => void }) {
  const r = parseAnswer(s);
  return (
    <button type="button" data-testid={`button-example-${s || "empty"}`} onClick={() => onPick(s)}
      className={`rounded-md border px-2.5 py-1 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${r.valid ? "border-measured/60 text-measured" : "border-warning/60 text-warning"}`}>
      {s === "" ? "(empty output)" : `"${s}"`}
    </button>
  );
}

export function AnswerParser() {
  const [text, setText] = useState("Yes.");
  const r = parseAnswer(text);
  return (
    <SectionShell id="parser" number={13} kicker="Fixed protocol" title="Fixed prompt, decoding, and answer parsing" intro={PARSER.explanation}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel label={`parser id · ${PARSER.id}`}>
          <label htmlFor="parser-input" className="text-sm font-medium">Type a model response</label>
          <Input id="parser-input" data-testid="input-parser" value={text} onChange={(e) => setText(e.target.value)} className="mt-2 font-mono" />
          <div aria-live="polite" className={`mt-4 rounded-lg border-2 p-4 ${r.valid ? "border-measured bg-measured/10" : "border-warning bg-warning/10"}`}>
            <div className="flex items-center gap-2 text-lg font-semibold" data-testid="status-parser">
              {r.valid ? <CheckCircle2 className="h-5 w-5 text-measured" aria-hidden /> : <XCircle className="h-5 w-5 text-warning" aria-hidden />}
              {r.valid ? "Valid" : "Invalid"}
            </div>
            <p className="mt-1 font-mono text-sm">Parsed label: {r.label ?? "—"}</p>
            {!r.valid ? <p className="mt-1 text-sm">Invalid answers count as incorrect.</p> : null}
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Accepted</p>
            <div className="flex flex-wrap gap-2">{PARSER.accepted.map((s) => <Chip key={s} s={s} onPick={setText} />)}</div>
            <p className="pt-2 text-xs uppercase tracking-wider text-muted-foreground">Rejected</p>
            <div className="flex flex-wrap gap-2">{PARSER.rejected.map((s) => <Chip key={s || "empty"} s={s} onPick={setText} />)}</div>
          </div>
        </Panel>
        <div className="space-y-4">
          <Panel className="border-warning/50">
            <div className="flex items-center gap-2 font-semibold"><XCircle className="h-5 w-5 text-warning" aria-hidden /><Term term="Invalid answer">Invalid model output</Term></div>
            <p className="mt-2 text-sm">A completed inference that does not match the fixed answer format. It is scored as incorrect.</p>
          </Panel>
          <Panel className="border-connector/50">
            <div className="flex items-center gap-2 font-semibold"><ServerCrash className="h-5 w-5 text-connector" aria-hidden /><Term term="Infrastructure failure" /></div>
            <p className="mt-2 text-sm">Inference did not complete because of runtime, file, GPU, or software failure.</p>
            <p className="mt-2 text-sm">Infrastructure failures must be rerun or reported; they are not counted as model answers.</p>
          </Panel>
        </div>
      </div>
    </SectionShell>
  );
}
