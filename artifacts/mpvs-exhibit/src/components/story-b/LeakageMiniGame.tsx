import { useMemo, useState, type DragEvent } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LEAKAGE_RECORDS, type SplitName } from "@/data/storyB";
import { validateSplit, type LeakageViolation } from "@/lib/leakage";
import { cn } from "@/lib/utils";

const SPLITS: SplitName[] = ["pilot", "development", "test"];
const TONE: Record<SplitName, string> = { pilot: "border-planned/60", development: "border-dev/60", test: "border-test/60" };

export function LeakageMiniGame() {
  const [assign, setAssign] = useState<Record<string, SplitName | undefined>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<LeakageViolation[] | null>(null);
  const flagged = useMemo(() => new Set(result?.flatMap((v) => (v.kind === "unassigned" ? [] : v.recordIds)) ?? []), [result]);

  const place = (id: string, s: SplitName | undefined) => {
    setAssign((a) => ({ ...a, [id]: s }));
    setResult(null);
    setSelected(null);
  };
  const onDrop = (s: SplitName | undefined) => (e: DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) place(id, s);
  };

  const card = (id: string) => {
    const r = LEAKAGE_RECORDS.find((x) => x.id === id)!;
    return (
      <li key={id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
        className={cn("rounded-lg border bg-background/70 p-3 text-xs cursor-grab", selected === id ? "border-primary ring-2 ring-primary" : "border-border",
          flagged.has(id) && "border-warning bg-warning/10")}>
        <button type="button" data-testid={`button-select-record-${id}`} aria-pressed={selected === id} onClick={() => setSelected(selected === id ? null : id)}
          className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
          <div className="font-medium text-sm text-foreground">{r.question}</div>
          <dl className="mt-1 grid grid-cols-2 gap-x-2 font-mono text-[11px] text-muted-foreground">
            <dt>identity</dt><dd>{r.identity}</dd><dt>image</dt><dd>{r.image}</dd><dt>checksum</dt><dd>{r.checksum}</dd><dt>variant</dt><dd>{r.variant}</dd>
          </dl>
        </button>
        {flagged.has(id) ? <div className="mt-1 flex items-center gap-1 text-warning"><AlertTriangle className="h-3 w-3" aria-hidden />Leaks</div> : null}
      </li>
    );
  };

  const pool = LEAKAGE_RECORDS.filter((r) => !assign[r.id]).map((r) => r.id);

  return (
    <div className="rounded-xl border border-border bg-card/70 p-5" aria-label="Leakage detector mini-game">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Leakage detector</h3>
          <p className="text-sm text-muted-foreground">Drag records into a split — or select a record, then press a split's "Place here" button. Records are synthetic examples.</p>
        </div>
        <div className="no-print flex gap-2">
          <Button variant="outline" size="sm" data-testid="button-reset-split" onClick={() => { setAssign({}); setResult(null); setSelected(null); }}>
            <RotateCcw className="mr-1 h-4 w-4" aria-hidden />Reset
          </Button>
          <Button size="sm" data-testid="button-validate-split" onClick={() => setResult(validateSplit(LEAKAGE_RECORDS, assign))}>
            <ShieldCheck className="mr-1 h-4 w-4" aria-hidden />Validate split
          </Button>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        <div onDragOver={(e) => e.preventDefault()} onDrop={onDrop(undefined)} className="rounded-lg border border-dashed border-border p-3">
          <div className="mb-2 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Unsorted
            {selected && assign[selected] ? <button className="no-print underline" onClick={() => place(selected, undefined)}>Return here</button> : null}
          </div>
          <ul className="space-y-2">{pool.map(card)}</ul>
          {pool.length === 0 ? <p className="text-xs text-muted-foreground">All records placed.</p> : null}
        </div>
        {SPLITS.map((s) => (
          <div key={s} onDragOver={(e) => e.preventDefault()} onDrop={onDrop(s)} className={cn("rounded-lg border-2 p-3 min-h-40", TONE[s])} data-testid={`zone-${s}`}>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider">{s}</span>
              <Button size="sm" variant="secondary" className="no-print h-7 text-xs" disabled={!selected} data-testid={`button-place-${s}`}
                onClick={() => selected && place(selected, s)} aria-label={`Place selected record in ${s}`}>Place here</Button>
            </div>
            <ul className="space-y-2">{LEAKAGE_RECORDS.filter((r) => assign[r.id] === s).map((r) => card(r.id))}</ul>
          </div>
        ))}
      </div>
      <div aria-live="polite" className="mt-4">
        {result && result.length === 0 ? (
          <div className="flex gap-2 rounded-lg border border-measured/60 bg-measured/10 p-3 text-measured">
            <CheckCircle2 className="h-5 w-5" aria-hidden /> No leakage: every identity, image and checksum stays in exactly one split.
          </div>
        ) : null}
        {result && result.length > 0 ? (
          <ul className="space-y-2">
            {result.map((v, i) => (
              <li key={i} className="flex gap-2 rounded-lg border border-warning/70 bg-warning/10 p-3 text-sm">
                <AlertTriangle className="h-4 w-4 shrink-0 text-warning" aria-hidden />
                <span><strong className="uppercase text-warning">{v.kind === "unassigned" ? "Incomplete" : `${v.kind} leakage`}:</strong> {v.explanation}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
