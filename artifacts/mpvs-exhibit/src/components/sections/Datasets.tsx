import { Lock, ShieldAlert } from "lucide-react";
import { CELEBA, POPE_COCO } from "@/data/datasets";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { SectionShell } from "@/components/layout/SectionShell";
import { cn } from "@/lib/utils";

const n = (x: number) => x.toLocaleString("en-US");

function Fact({ k, v }: { k: string; v: string }) {
  return <div className="rounded-lg bg-background/60 p-2.5"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-mono text-lg font-bold">{v}</dd></div>;
}

function PopeGlyph() {
  const q = POPE_COCO.facts.questionsPerImage;
  return (
    <div role="img" aria-label={"One abstract image with " + q + " yes/no questions grouped to it"} className="flex items-center gap-3">
      <div className="grid h-16 w-20 place-items-center rounded-md border border-border bg-gradient-to-br from-blur/30 to-fp16/20"><span className="h-6 w-6 rotate-45 rounded-sm bg-connector/60" /></div>
      <div className="grid grid-cols-3 gap-1">
        {Array.from({ length: q }).map((_, i) => <span key={i} className={cn("rounded px-1.5 py-0.5 font-mono text-[10px]", i % 2 ? "bg-warning/20 text-warning" : "bg-measured/20 text-measured")}>{i % 2 ? "no" : "yes"}</span>)}
      </div>
    </div>
  );
}

function CelebaGlyph() {
  return (
    <div role="img" aria-label="Abstract faces of one identity grouped together" className="flex items-center gap-2">
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 40 40" className="h-14 w-14 rounded-md border border-border bg-background/60" aria-hidden>
          <circle cx="20" cy="20" r="12" fill="hsl(var(--c-language) / 0.5)" />
          {i === 0 ? <rect x="10" y="16" width="20" height="5" rx="2" fill="none" stroke="hsl(var(--foreground))" strokeWidth="1.5" /> : <><circle cx="15" cy="18" r="1.5" fill="hsl(var(--foreground))" /><circle cx="25" cy="18" r="1.5" fill="hsl(var(--foreground))" /></>}
          {i === 1 ? <rect x="9" y="5" width="22" height="7" rx="2" fill="hsl(var(--c-connector))" /> : null}
          <path d={i === 2 ? "M14 25 Q20 30 26 25" : "M15 26 L25 26"} stroke="hsl(var(--foreground))" strokeWidth="1.5" fill="none" />
        </svg>
      ))}
      <span className="font-mono text-[10px] text-muted-foreground">same identity group</span>
    </div>
  );
}

export function Datasets() {
  const P = POPE_COCO.facts, C = CELEBA.facts;
  return (
    <SectionShell id="data" index="06" eyebrow="Datasets" title="Two kinds of yes/no question."
      lede="Objects in everyday scenes, and visible attributes of faces. Both are grouped so related records never get split apart.">
      <div className="grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-border bg-card/70 p-5" aria-labelledby="pope-h">
          <div className="flex items-center justify-between gap-2"><h3 id="pope-h" className="font-serif text-2xl font-semibold">A. {POPE_COCO.name}</h3><EvidenceBadge level="measured" detail="validated source facts" /></div>
          <p className="mt-2 text-sm text-muted-foreground">{POPE_COCO.description}</p>
          <div className="mt-4"><PopeGlyph /></div>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Fact k="Questions per official variant" v={n(P.questionsPerVariant)} />
            <Fact k="Referenced images" v={n(P.referencedImages)} />
            <Fact k="Questions per image" v={n(P.questionsPerImage)} />
            <Fact k="Yes answers" v={n(P.yesAnswers)} />
            <Fact k="No answers" v={n(P.noAnswers)} />
          </dl>
          <p className="mt-3 text-sm">Images and questions are grouped by <strong>{POPE_COCO.grouping}</strong>.</p>
        </article>
        <article className="rounded-2xl border border-border bg-card/70 p-5" aria-labelledby="celeba-h">
          <div className="flex items-center justify-between gap-2"><h3 id="celeba-h" className="font-serif text-2xl font-semibold">B. {CELEBA.name}</h3><EvidenceBadge level="measured" detail="validated source facts" /></div>
          <p className="mt-2 text-sm text-muted-foreground">{CELEBA.description}</p>
          <div className="mt-4"><CelebaGlyph /></div>
          <div className="mt-4 flex flex-wrap gap-2">{CELEBA.attributes.map((a) => <span key={a} className="rounded-full border border-language/50 bg-language/10 px-3 py-1 text-sm">{a}</span>)}</div>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Fact k="Source images" v={n(C.sourceImages)} />
            <Fact k="Available attributes" v={n(C.availableAttributes)} />
            <Fact k="Identities" v={n(C.identities)} />
          </dl>
          <p className="mt-3 text-sm">Every normalized image has an identity. Split groups are <strong>identities</strong>, not individual images.</p>
        </article>
      </div>
      <div className="mt-5 flex gap-3 rounded-xl border border-warning/60 bg-warning/10 p-4">
        <ShieldAlert className="h-5 w-5 shrink-0 text-warning" aria-hidden />
        <p className="font-semibold">Raw images remain private and are not included in this website or repository. <span className="inline-flex items-center gap-1 font-normal text-muted-foreground"><Lock className="h-3.5 w-3.5" aria-hidden />All visuals here are synthetic.</span></p>
      </div>
    </SectionShell>
  );
}
