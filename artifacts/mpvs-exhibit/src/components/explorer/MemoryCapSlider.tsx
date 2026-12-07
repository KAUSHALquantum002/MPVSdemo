import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { CANDIDATES, PRIMARY_CAPS } from "@/data/candidates";
import { eligibleCandidates, isCapUseful } from "@/lib/calc";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ByteValue } from "@/components/layout/ByteValue";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { cn } from "@/lib/utils";

export const WHY_MEASURED_BYTES =
  "Requested FP16 or NF4 labels are not enough. The project measures unique stored tensor bytes, persistent buffers, and exposed quantization metadata while avoiding double-counting tied or shared storage.";

const sizes = CANDIDATES.map((c) => c.weightBytes);
export const CAP_MIN = Math.floor(Math.min(...sizes) * 0.9);
export const CAP_MAX = Math.ceil(Math.max(...sizes) * 1.05);

export function MemoryCapSlider({ capBytes, onChange }: { capBytes: number; onChange: (b: number) => void }) {
  const eligible = eligibleCandidates(CANDIDATES, capBytes);
  const useful = isCapUseful(CANDIDATES, capBytes);
  return (
    <div className="rounded-xl border border-border bg-card/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          Weight-memory cap
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs font-normal text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="button-why-measured-bytes">
                <Info className="h-3 w-3" aria-hidden />Why measured bytes?
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-sm">{WHY_MEASURED_BYTES}</TooltipContent>
          </Tooltip>
        </h3>
        <ByteValue bytes={capBytes} className="text-sm" />
      </div>
      <div className="no-print mt-3 flex flex-wrap gap-2">
        {(Object.keys(PRIMARY_CAPS) as (keyof typeof PRIMARY_CAPS)[]).map((k) => {
          const cap = PRIMARY_CAPS[k];
          const on = capBytes === cap.bytes;
          return (
            <button key={k} type="button" aria-pressed={on} onClick={() => onChange(cap.bytes)} data-testid={"button-cap-" + k}
              className={cn("rounded-lg border px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "border-primary bg-primary/15" : "border-border hover:border-foreground/40")}>
              <span className="font-semibold">{cap.label}</span>{" "}
              <span className="font-mono text-xs text-muted-foreground">{cap.bytes.toLocaleString("en-US")} bytes</span>
            </button>
          );
        })}
      </div>
      <div className="no-print mt-5">
        <Slider min={CAP_MIN} max={CAP_MAX} step={1_000_000} value={[capBytes]} onValueChange={(v) => onChange(v[0])} aria-label="Memory cap in bytes" data-testid="slider-cap" />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
          <ByteValue bytes={CAP_MIN} compact /><ByteValue bytes={CAP_MAX} compact />
        </div>
      </div>
      <div className={cn("mt-4 flex items-start gap-2 rounded-lg border p-3 text-sm", useful ? "border-measured/40 bg-measured/10" : "border-warning/60 bg-warning/10")} role="status" aria-live="polite" data-testid="status-eligible-count">
        {useful ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-measured" aria-hidden /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />}
        <div>
          <p className="font-semibold">
            {eligible.length} of {CANDIDATES.length} candidates eligible{" "}
            <EvidenceBadge level="measured" detail="bytes" className="ml-1 align-middle" />
          </p>
          <p className="mt-1 text-muted-foreground">
            {useful
              ? "A cap is scientifically useful only if it permits at least two distinct candidates. This one does, so there is a real choice to make."
              : "A cap is scientifically useful only if it permits at least two distinct candidates. With fewer than two, there is nothing to select, so the simulator is blocked."}
          </p>
        </div>
      </div>
    </div>
  );
}
