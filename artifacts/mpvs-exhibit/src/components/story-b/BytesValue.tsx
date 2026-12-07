import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatBytes, formatGB, formatGiB } from "@/lib/calc";

/** GB with GiB and the exact byte count preserved in a tooltip. */
export function BytesValue({ bytes, className }: { bytes: number; className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className={`cursor-help font-mono tabular-nums underline decoration-dotted underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className ?? ""}`}>
          {formatGB(bytes, 2)}
        </button>
      </TooltipTrigger>
      <TooltipContent className="font-mono text-xs">
        {formatBytes(bytes)} bytes · {formatGB(bytes)} · {formatGiB(bytes)}
      </TooltipContent>
    </Tooltip>
  );
}
