import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { EvidenceLevel, EvidenceMode } from "@/data/types";
import { evidenceVisible } from "@/lib/calc";

interface EvidenceModeValue {
  mode: EvidenceMode;
  setMode: (m: EvidenceMode) => void;
  isVisible: (level: EvidenceLevel) => boolean;
}

const EvidenceModeCtx = createContext<EvidenceModeValue | null>(null);

function readModeFromUrl(): EvidenceMode {
  if (typeof window === "undefined") return "actual";
  const v = new URLSearchParams(window.location.search).get("evidence");
  return v === "hypothetical" || v === "both" ? v : "actual";
}

/** Persistent evidence mode. Default is "actual" (real project evidence). Synced to ?evidence= */
export function EvidenceModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<EvidenceMode>(readModeFromUrl);

  const setMode = useCallback((m: EvidenceMode) => {
    setModeState(m);
    const url = new URL(window.location.href);
    if (m === "actual") url.searchParams.delete("evidence");
    else url.searchParams.set("evidence", m);
    window.history.replaceState(null, "", url.toString());
  }, []);

  useEffect(() => {
    const onPop = () => setModeState(readModeFromUrl());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const isVisible = useCallback((level: EvidenceLevel) => evidenceVisible(level, mode), [mode]);

  return <EvidenceModeCtx.Provider value={{ mode, setMode, isVisible }}>{children}</EvidenceModeCtx.Provider>;
}

export function useEvidenceMode(): EvidenceModeValue {
  const ctx = useContext(EvidenceModeCtx);
  if (!ctx) throw new Error("useEvidenceMode must be used inside EvidenceModeProvider");
  return ctx;
}
