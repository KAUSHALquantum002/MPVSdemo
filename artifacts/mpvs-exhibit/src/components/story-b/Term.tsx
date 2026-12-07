import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GLOSSARY } from "@/data/glossary";

/** Technical term with glossary tooltip. */
export function Term({ term, children }: { term: string; children?: ReactNode }) {
  const def = GLOSSARY.find((g) => g.term.toLowerCase() === term.toLowerCase())?.definition;
  if (!def) return <>{children ?? term}</>;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className="cursor-help border-b border-dotted border-current font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
          {children ?? term}
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-sm">{def}</TooltipContent>
    </Tooltip>
  );
}
