import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import type { CorruptionKind } from "@/data/types";
import { illustrativeCorruptionSignature } from "@/lib/leakage";
import { SyntheticFace } from "./SyntheticFace";
import { cn } from "@/lib/utils";

const KINDS: { k: CorruptionKind; label: string; tone: string }[] = [
  { k: "clean", label: "Clean", tone: "bg-clean/20 text-clean border-clean/60" },
  { k: "darkness", label: "Darkness", tone: "bg-darkness/60 text-foreground border-fp16/40" },
  { k: "gaussian_blur", label: "Gaussian blur", tone: "bg-blur/20 text-blur border-blur/60" },
];
const RANGE = { darkness: { min: 0.1, max: 1, def: 0.6 }, gaussian_blur: { min: 0, max: 2, def: 0.5 } } as const;

export function CorruptionComparison({ preset }: { preset?: { kind: CorruptionKind; value: number | null } }) {
  const [kind, setKind] = useState<CorruptionKind>(preset?.kind ?? "darkness");
  const [vals, setVals] = useState({ darkness: 0.6, gaussian_blur: 0.5 });
  const [divider, setDivider] = useState(50);
  const [lastPreset, setLastPreset] = useState(preset);
  if (preset !== lastPreset) {
    setLastPreset(preset);
    if (preset) { setKind(preset.kind); if (preset.kind !== "clean" && preset.value !== null) setVals((v) => ({ ...v, [preset.kind]: preset.value })); }
  }
  const value = kind === "clean" ? null : vals[kind];
  const sig = illustrativeCorruptionSignature(kind, value);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-xl border border-border" aria-label="Split-screen comparison: original left, transformed right" role="group">
        <SyntheticFace className="absolute inset-0 h-full w-full" label="Original synthetic image" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${divider}%)` }}>
          <SyntheticFace kind={kind} value={value} className="h-full w-full" label="Transformed synthetic image" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-foreground/80" style={{ left: `${divider}%` }} />
        <span className="absolute left-2 top-2 rounded bg-background/80 px-2 py-0.5 text-xs">Original</span>
        <span className="absolute right-2 top-2 rounded bg-background/80 px-2 py-0.5 text-xs">Transformed</span>
      </div>
      <div className="space-y-5">
        <div role="radiogroup" aria-label="Corruption kind" className="no-print flex flex-wrap gap-2">
          {KINDS.map((o) => (
            <button key={o.k} role="radio" aria-checked={kind === o.k} data-testid={`button-kind-${o.k}`} onClick={() => setKind(o.k)}
              className={cn("rounded-full border px-4 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                kind === o.k ? o.tone : "border-border text-muted-foreground")}>{o.label}</button>
          ))}
        </div>
        {kind !== "clean" ? (
          <label className="no-print block">
            <span className="mb-2 block text-sm">{kind === "darkness" ? "Darkness factor" : "Blur radius"}</span>
            <Slider data-testid="slider-severity" aria-label={kind === "darkness" ? "Darkness factor" : "Blur radius"} min={RANGE[kind].min} max={RANGE[kind].max} step={0.05}
              value={[vals[kind]]} onValueChange={([v]) => setVals((s) => ({ ...s, [kind]: v }))} />
          </label>
        ) : <p className="text-sm text-muted-foreground">Clean: no transform applied.</p>}
        <label className="no-print block">
          <span className="mb-2 block text-sm">Split-screen divider</span>
          <Slider data-testid="slider-divider" aria-label="Split-screen divider position" min={0} max={100} step={1} value={[divider]} onValueChange={([v]) => setDivider(v)} />
        </label>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg border border-border bg-background/50 p-4 text-sm">
          <dt className="text-muted-foreground">Exact transform</dt>
          <dd className="font-mono" data-testid="text-transform-value">
            {kind === "clean" ? "identity (no change)" : kind === "darkness" ? `brightness × ${vals.darkness.toFixed(2)}` : `GaussianBlur(radius=${vals.gaussian_blur.toFixed(2)})`}
          </dd>
          <dt className="text-muted-foreground">Signature</dt>
          <dd className="break-all font-mono text-xs" data-testid="text-corruption-signature">{sig}</dd>
        </dl>
        <p className="text-xs text-muted-foreground">Illustrative signature derived deterministically from kind and severity in this browser — not a project hash. The same inputs always produce the same string.</p>
      </div>
    </div>
  );
}
