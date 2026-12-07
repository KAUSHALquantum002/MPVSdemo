import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { CELEBA_CONDITIONS } from "@/data/datasets";
import type { CorruptionCondition } from "@/data/types";
import { cn } from "@/lib/utils";

/** CSS filter approximating each frozen condition (illustration only). */
export function conditionFilter(c: CorruptionCondition): string {
  if (c.kind === "darkness" && c.value != null) return "brightness(" + c.value + ")";
  if (c.kind === "gaussian_blur" && c.value != null) return "blur(" + c.value * 2.4 + "px)";
  return "none";
}

/** A geometric, fully synthetic dog. */
export function GeometricDog({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 150" className={className} role="img" aria-label="Synthetic geometric illustration of a dog in a park">
      <rect width="200" height="150" fill="#9ec9e8" />
      <circle cx="165" cy="30" r="14" fill="#f6d77a" />
      <rect y="105" width="200" height="45" fill="#7fb77e" />
      <polygon points="10,105 30,60 50,105" fill="#4f8a5b" />
      <rect x="27" y="95" width="6" height="12" fill="#7a5a3c" />
      <g>
        <rect x="70" y="78" width="66" height="30" rx="12" fill="#d69a52" />
        <rect x="76" y="102" width="8" height="20" rx="3" fill="#b77d3d" />
        <rect x="120" y="102" width="8" height="20" rx="3" fill="#b77d3d" />
        <rect x="88" y="104" width="7" height="17" rx="3" fill="#c88a45" />
        <rect x="110" y="104" width="7" height="17" rx="3" fill="#c88a45" />
        <polygon points="70,84 54,70 60,88" fill="#b77d3d" />
        <circle cx="140" cy="72" r="17" fill="#d69a52" />
        <polygon points="128,60 124,40 140,56" fill="#8a5a2b" />
        <polygon points="150,58 160,40 156,62" fill="#8a5a2b" />
        <rect x="148" y="74" width="16" height="10" rx="5" fill="#e9b877" />
        <circle cx="163" cy="76" r="3" fill="#2a1d14" />
        <circle cx="145" cy="68" r="2.4" fill="#2a1d14" />
      </g>
    </svg>
  );
}

export function SyntheticDogScene() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(!reduce);
  useEffect(() => {
    if (!auto || reduce) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % CELEBA_CONDITIONS.length), 2400);
    return () => window.clearInterval(t);
  }, [auto, reduce]);
  const c = CELEBA_CONDITIONS[i];
  return (
    <div className="rounded-2xl border border-border bg-card/80 p-4 shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        <span>Specimen 01 / synthetic</span>
        <span aria-live="polite" className={cn(c.kind === "clean" ? "text-clean" : c.kind === "darkness" ? "text-fp16" : "text-blur")}>{c.label}</span>
      </div>
      <div className="relative mt-3 overflow-hidden rounded-lg border border-border">
        <motion.div animate={{ filter: conditionFilter(c) }} transition={{ duration: reduce ? 0 : 0.9 }}>
          <GeometricDog className="block h-auto w-full" />
        </motion.div>
      </div>
      <div className="mt-3 space-y-2 text-sm">
        <p className="rounded-lg bg-background/60 px-3 py-2"><span className="font-mono text-xs text-muted-foreground">Q </span>Is there a dog in the image?</p>
        <div className="flex items-center justify-between rounded-lg bg-measured/10 px-3 py-2">
          <span><span className="font-mono text-xs text-muted-foreground">Correct label </span><strong>Yes.</strong></span>
          <span className="inline-flex items-center gap-1 text-xs text-measured"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden />unchanged</span>
        </div>
      </div>
      <div className="no-print mt-3 flex flex-wrap gap-1" role="group" aria-label="Choose image condition">
        {CELEBA_CONDITIONS.map((cc, idx) => (
          <button key={cc.severityId} type="button" aria-pressed={idx === i} onClick={() => { setAuto(false); setI(idx); }} data-testid={"button-hero-condition-" + cc.severityId}
            className={cn("rounded-md border px-2 py-1 font-mono text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", idx === i ? "border-primary bg-primary/15" : "border-border text-muted-foreground hover:text-foreground")}>
            {cc.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        The question and the correct answer stay the same while the pixels change. The model may still behave differently, even though the meaning of the image is intended to stay the same.
      </p>
    </div>
  );
}
