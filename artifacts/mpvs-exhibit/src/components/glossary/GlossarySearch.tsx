import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { GLOSSARY } from "@/data/glossary";
import { cn } from "@/lib/utils";

export function GlossarySearch({ idPrefix, columns = false }: { idPrefix: string; columns?: boolean }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));
    return s ? list.filter((g) => g.term.toLowerCase().includes(s) || g.definition.toLowerCase().includes(s)) : list;
  }, [q]);
  return (
    <div>
      <label htmlFor={`${idPrefix}-search`} className="sr-only">Search glossary</label>
      <div className="no-print flex items-center gap-2 rounded-lg border border-input bg-background/60 px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search aria-hidden className="h-4 w-4 text-muted-foreground" />
        <input id={`${idPrefix}-search`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms, e.g. NF4, leakage, bootstrap"
          data-testid={`input-${idPrefix}-search`} className="w-full bg-transparent py-2.5 text-sm outline-none" />
      </div>
      <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">{results.length} of {GLOSSARY.length} terms</p>
      {results.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No term matches “{q}”. <button type="button" onClick={() => setQ("")} className="underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">Clear search</button>
        </div>
      ) : (
        <dl className={cn("mt-3", columns && "grid gap-x-8 md:grid-cols-2")}>
          {results.map((g) => (
            <div key={g.term} className="break-inside-avoid border-t border-border py-3">
              <dt className="font-semibold">{g.term}</dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{g.definition}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
