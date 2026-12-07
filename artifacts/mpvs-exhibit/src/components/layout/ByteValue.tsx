import { formatBytes, formatGB, formatGiB } from "@/lib/calc";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** Shows decimal GB + binary GiB; exact byte count preserved in tooltip (and for screen readers). */
export function ByteValue({ bytes, className, compact }: { bytes: number; className?: string; compact?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className={cn("cursor-help rounded-sm font-mono tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
          {formatGB(bytes)}
          {compact ? null : <span className="text-muted-foreground"> / {formatGiB(bytes)}</span>}
          <span className="sr-only"> ({formatBytes(bytes)} bytes)</span>
        </span>
      </TooltipTrigger>
      <TooltipContent className="font-mono text-xs">{formatBytes(bytes)} bytes</TooltipContent>
    </Tooltip>
  );
}
