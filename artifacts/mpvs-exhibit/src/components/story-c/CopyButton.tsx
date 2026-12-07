import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function CopyButton({ value, label }: { value: string | null; label: string }) {
  const [done, setDone] = useState(false);
  const disabled = value === null;
  const copy = async () => {
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setDone(true); window.setTimeout(() => setDone(false), 1500); } catch { /* clipboard unavailable */ }
  };
  return (
    <button type="button" onClick={copy} disabled={disabled} aria-label={disabled ? `${label} not loaded; nothing to copy` : `Copy ${label}`}
      data-testid={`button-copy-${label.replace(/\s+/g, "-").toLowerCase()}`}
      className={cn("no-print inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        disabled ? "cursor-not-allowed border-border text-muted-foreground opacity-50" : "border-border hover:bg-secondary")}>
      {done ? <Check aria-hidden className="h-3.5 w-3.5 text-measured" /> : <Copy aria-hidden className="h-3.5 w-3.5" />}
      <span aria-live="polite">{done ? "Copied" : "Copy"}</span>
    </button>
  );
}
