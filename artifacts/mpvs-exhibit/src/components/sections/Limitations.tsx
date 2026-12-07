import { AlertCircle } from "lucide-react";
import { LIMITATIONS } from "@/data/project";
import { SectionShell } from "@/components/story-c/SectionShell";

export function Limitations() {
  return (
    <SectionShell id="limitations" number="25" eyebrow="Limitations" title="What this study cannot tell you"
      intro="Said plainly, before anyone asks.">
      <ol className="grid gap-x-8 gap-y-0 md:grid-cols-2">
        {LIMITATIONS.map((l, i) => (
          <li key={l} className="flex gap-4 border-t border-border py-4">
            <span className="font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1 text-base">{l}</span>
            <AlertCircle aria-hidden className="h-4 w-4 shrink-0 text-progress/70" />
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
