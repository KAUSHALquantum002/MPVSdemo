import { Fingerprint, Image as ImageIcon, Users } from "lucide-react";
import { SectionShell, Panel } from "@/components/story-b/SectionShell";
import { SplitFlowDiagram } from "@/components/story-b/SplitFlowDiagram";
import { LeakageMiniGame } from "@/components/story-b/LeakageMiniGame";
import { Term } from "@/components/story-b/Term";

const RULES = [
  { Icon: ImageIcon, t: "POPE groups by original image.", c: "text-clean" },
  { Icon: Users, t: "CelebA groups by identity.", c: "text-language" },
  { Icon: Fingerprint, t: "Duplicate image checksums are also prevented from crossing splits.", c: "text-connector" },
  { Icon: ImageIcon, t: "All questions and corruption variants inherit the original group.", c: "text-blur" },
];

export function SplitBeforeCorruption() {
  return (
    <SectionShell id="splits" number={8} kicker="Data hygiene" title="Why splitting must happen before corruption"
      intro={<>A dark copy of a photo is still that photo. If copies land on both sides of the wall, the experiment suffers <Term term="Leakage">leakage</Term>.</>}>
      <div className="space-y-8">
        <SplitFlowDiagram />
        <div className="grid gap-3 sm:grid-cols-2">
          {RULES.map(({ Icon, t, c }) => (
            <Panel key={t} className="flex items-start gap-3"><Icon className={`h-5 w-5 shrink-0 ${c}`} aria-hidden /><p className="text-sm">{t}</p></Panel>
          ))}
        </div>
        <LeakageMiniGame />
      </div>
    </SectionShell>
  );
}
