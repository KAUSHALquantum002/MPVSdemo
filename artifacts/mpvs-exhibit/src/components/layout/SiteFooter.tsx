import { ShieldAlert } from "lucide-react";
import { PRIVATE_DATA_NOTE } from "@/data/datasets";
import { PROJECT, FINGERPRINT } from "@/data/project";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto]">
        <div>
          <p className="font-serif text-lg font-semibold">{PROJECT.title}</p>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">{PROJECT.subtitle}</p>
          <p className="mt-4 flex items-start gap-2 text-sm text-foreground/90">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
            {PRIVATE_DATA_NOTE}
          </p>
        </div>
        <div className="font-mono text-xs leading-relaxed text-muted-foreground md:text-right">
          <p>{FINGERPRINT.modelId}</p>
          <p>parser {FINGERPRINT.parserId}</p>
          <p>No model inference runs in this browser.</p>
        </div>
      </div>
    </footer>
  );
}
