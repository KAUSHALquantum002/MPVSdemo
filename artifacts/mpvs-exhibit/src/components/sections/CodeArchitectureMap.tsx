import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FileCode2, Folder, NotebookPen } from "lucide-react";
import { CODE_MAP } from "@/data/project";
import { SectionShell } from "@/components/story-c/SectionShell";
import { cn } from "@/lib/utils";

const GROUP_ROLE: Record<string, string> = {
  "Model and quantization": "Builds each of the eight candidates from the original checkpoint and proves what was actually stored.",
  "M2 data": "Turns raw datasets into frozen, leak-free experiment recipes and deterministic corrupted images.",
  "M3 inference": "Asks the model every question, parses the answers strictly, and survives interruptions.",
  "M4 analysis": "Chooses winners using development data only, then measures Δ and its uncertainty.",
  "Notebooks and runners": "Where the code is actually run: Colab notebooks and university-cluster helpers.",
};

export function CodeArchitectureMap() {
  const reduce = useReducedMotion();
  const groups = useMemo(() => [...new Set(CODE_MAP.map((f) => f.group))], []);
  const [sel, setSel] = useState(CODE_MAP[0].path);
  const file = CODE_MAP.find((f) => f.path === sel)!;
  return (
    <SectionShell id="architecture" number="23" eyebrow="Code architecture map" title="Where each idea lives in the code"
      intro="Click any file to read what it does in plain language. No source code here — just the role it plays.">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <nav aria-label="Project files" className="rounded-2xl border border-border bg-card p-4 font-mono text-sm">
          {groups.map((g) => (
            <div key={g} className="mb-3 last:mb-0">
              <p className="flex items-center gap-2 py-1 text-xs uppercase tracking-wider text-muted-foreground"><Folder aria-hidden className="h-4 w-4" />{g}</p>
              <ul className="ml-2 border-l border-border pl-3">
                {CODE_MAP.filter((f) => f.group === g).map((f) => (
                  <li key={f.path}>
                    <button type="button" aria-current={f.path === sel ? "true" : undefined} onClick={() => setSel(f.path)} data-testid={`button-file-${f.path}`}
                      className={cn("flex w-full items-center gap-2 rounded px-2 py-1 text-left text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
                        f.path === sel ? "bg-primary/15 text-primary" : "hover:bg-secondary")}>
                      {f.path.endsWith(".ipynb") ? <NotebookPen aria-hidden className="h-3.5 w-3.5 shrink-0" /> : <FileCode2 aria-hidden className="h-3.5 w-3.5 shrink-0" />}
                      <span className="break-all">{f.path}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <motion.div key={sel} initial={reduce ? false : { opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} aria-live="polite"
            className="rounded-2xl border border-primary/40 bg-card p-6">
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{file.group}</p>
            <h3 className="mt-1 break-all font-mono text-lg font-semibold text-primary">{file.path}</h3>
            <p className="mt-4 text-base leading-relaxed">{file.summary}.</p>
            <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
              <b className="text-foreground">Why it matters: </b>{GROUP_ROLE[file.group] ?? ""}
            </p>
          </motion.div>
        </div>
      </div>
    </SectionShell>
  );
}
