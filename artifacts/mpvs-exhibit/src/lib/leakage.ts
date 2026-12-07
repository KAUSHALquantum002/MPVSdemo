// Pure split-leakage validation + illustrative corruption signature. No React.
import type { LeakageRecord, SplitName } from "@/data/storyB";

export type LeakageKind = "identity" | "image" | "checksum" | "unassigned";

export interface LeakageViolation {
  kind: LeakageKind;
  key: string;
  recordIds: string[];
  splits: SplitName[];
  explanation: string;
}

const EXPLAIN: Record<Exclude<LeakageKind, "unassigned">, (k: string, s: string) => string> = {
  identity: (k, s) =>
    `Identity ${k} appears in ${s}. The same person would be seen during selection and again during evaluation, so the test no longer measures unseen faces.`,
  image: (k, s) =>
    `Image ${k} appears in ${s}. A darkened or blurred copy is still the same photo — the experiment would indirectly have seen it already.`,
  checksum: (k, s) =>
    `Checksum ${k} appears in ${s}. Two files with different names contain identical pixels, so a duplicate image crossed splits.`,
};

export function validateSplit(
  records: readonly LeakageRecord[],
  assignment: Record<string, SplitName | undefined>,
): LeakageViolation[] {
  const out: LeakageViolation[] = [];
  const unassigned = records.filter((r) => !assignment[r.id]).map((r) => r.id);
  if (unassigned.length)
    out.push({ kind: "unassigned", key: "", recordIds: unassigned, splits: [], explanation: "Every record must be placed in a split before validation." });
  (["identity", "image", "checksum"] as const).forEach((kind) => {
    const groups = new Map<string, LeakageRecord[]>();
    records.forEach((r) => {
      if (!assignment[r.id]) return;
      const k = r[kind];
      groups.set(k, [...(groups.get(k) ?? []), r]);
    });
    groups.forEach((rs, key) => {
      const splits = [...new Set(rs.map((r) => assignment[r.id]!))];
      if (splits.length > 1)
        out.push({ kind, key, recordIds: rs.map((r) => r.id), splits, explanation: EXPLAIN[kind](key, splits.join(" and ")) });
    });
  });
  return out;
}

/** Illustrative deterministic signature from kind+severity (FNV-1a). NOT a project hash. */
export function illustrativeCorruptionSignature(kind: string, severity: number | null): string {
  const s = `${kind}|${severity === null ? "none" : severity.toFixed(2)}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  let h2 = h ^ 0x5bd1e995;
  h2 = Math.imul(h2 ^ (h2 >>> 15), 0x2c1b3c6d) >>> 0;
  return `${kind}:${severity === null ? "none" : severity.toFixed(2)}:${h.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
}
