import { Ban, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { CANDIDATES } from "@/data/candidates";
import { isEligible } from "@/lib/calc";
import type { Component } from "@/data/types";
import { ByteValue } from "@/components/layout/ByteValue";
import { cn } from "@/lib/utils";

const ORDER: Component[] = ["vision", "connector", "language"];
const LETTER: Record<Component, string> = { vision: "V", connector: "C", language: "L" };

export function CandidateGrid({ capBytes, selectedId, onSelect }: { capBytes: number; selectedId?: string; onSelect?: (id: string) => void }) {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="Eight precision candidates">
      {CANDIDATES.map((c) => {
        const ok = isEligible(c, capBytes);
        const sel = c.id === selectedId;
        return (
          <motion.li key={c.id} layout animate={{ opacity: ok ? 1 : 0.42 }} className={cn(!ok && "grayscale")}>
            <button
              type="button"
              aria-pressed={sel}
              aria-label={c.id + (ok ? ", eligible" : ", not eligible") + " under the cap"}
              onClick={() => onSelect?.(c.id)}
              disabled={!onSelect}
              data-testid={"card-candidate-" + c.id}
              className={cn("w-full rounded-xl border bg-card/70 p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default", sel ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/40")}
            >
              <div className="flex gap-1" aria-hidden>
                {ORDER.map((k) => (
                  <span key={k} className={cn("flex h-6 flex-1 items-center justify-center rounded font-mono text-[10px] font-bold", c[k] === "fp16" ? "bg-fp16/30 text-fp16" : "bg-nf4/30 text-nf4")}>
                    {LETTER[k]}:{c[k].toUpperCase()}
                  </span>
                ))}
              </div>
              <p className="mt-2 truncate font-mono text-xs">{c.id}</p>
              <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                <ByteValue bytes={c.weightBytes} compact />
                {ok ? (
                  <span className="inline-flex items-center gap-1 text-measured"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden />Eligible</span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-muted-foreground"><Ban className="h-3.5 w-3.5" aria-hidden />Over cap</span>
                )}
              </div>
            </button>
          </motion.li>
        );
      })}
    </ul>
  );
}
