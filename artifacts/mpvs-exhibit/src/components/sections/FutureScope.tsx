import { Compass, Info } from "lucide-react";
import { FUTURE_SCOPE } from "@/data/project";
import { EvidenceBadge } from "@/components/evidence/EvidenceBadge";
import { SectionShell } from "@/components/story-c/SectionShell";

export function FutureScope() {
  return (
    <SectionShell id="future" number="26" eyebrow="Future scope — outside the core experiment" title="Doors this exhibit leaves closed, for now"
      className="border-y border-dashed border-planned/40">
      <p role="note" className="mb-6 flex gap-3 rounded-xl border border-planned/50 bg-planned/10 p-4 text-base font-medium">
        <Info aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-planned" />
        “These are extensions. They are not prerequisites for answering the current research question.”
      </p>
      <ul className="flex flex-wrap gap-2">
        {FUTURE_SCOPE.map((f) => (
          <li key={f} className="inline-flex items-center gap-2 rounded-full border border-dashed border-planned/60 bg-card/50 px-3 py-1.5 text-sm">
            <Compass aria-hidden className="h-3.5 w-3.5 text-planned" />{f}
          </li>
        ))}
      </ul>
      <div className="mt-4"><EvidenceBadge level="planned" detail="none of these are part of the current run" /></div>
    </SectionShell>
  );
}
