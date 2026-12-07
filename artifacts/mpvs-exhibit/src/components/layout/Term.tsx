import type { ReactNode } from "react";
import { GLOSSARY } from "@/data/glossary";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Technical term with a glossary tooltip. */
export function Term({ term, children }: { term: string; children?: ReactNode }) {
  const def = GLOSSARY.find((g) => g.term.toLowerCase() === term.toLowerCase())?.definition;
  if (!def) return <>{children ?? term}</>;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className="cursor-help rounded-sm underline decoration-dotted decoration-muted-foreground/70 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {children ?? term}
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-sm leading-snug">
        <span className="font-semibold">{term}: </span>
        {def}
      </TooltipContent>
    </Tooltip>
  );
}
