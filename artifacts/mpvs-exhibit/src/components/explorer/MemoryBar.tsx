import { motion, useReducedMotion } from "framer-motion";
import { CANDIDATES } from "@/data/candidates";
import { bytesToGB } from "@/lib/calc";
import { ByteValue } from "@/components/layout/ByteValue";
import { cn } from "@/lib/utils";

const MAX = Math.max(...CANDIDATES.map((c) => c.weightBytes)) * 1.05;

export function MemoryBar({ bytes, capBytes }: { bytes: number; capBytes: number }) {
  const reduce = useReducedMotion();
  const over = bytes > capBytes;
  const pct = (bytes / MAX) * 100;
  const capPct = Math.min((capBytes / MAX) * 100, 100);
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-xs text-muted-foreground">
        <span>Measured weight storage</span>
        <ByteValue bytes={bytes} className="text-sm text-foreground" />
      </div>
      <div className="relative h-8 overflow-hidden rounded-md border border-border bg-background/60" role="img" aria-label={"Weight storage " + bytesToGB(bytes).toFixed(3) + " GB versus cap " + bytesToGB(capBytes).toFixed(3) + " GB; " + (over ? "over the cap" : "within the cap")}>
        <motion.div
          className={cn("absolute inset-y-0 left-0 origin-left", over ? "bg-warning/60" : "bg-gradient-to-r from-nf4/70 to-fp16/70")}
          initial={false}
          animate={{ width: pct + "%" }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 22 }}
        />
        <div className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: capPct + "%" }} />
        <span className="absolute top-0.5 rounded bg-foreground px-1 font-mono text-[10px] text-background" style={{ left: "calc(" + capPct + "% + 4px)" }}>cap</span>
      </div>
    </div>
  );
}
