// Pure calculation utilities. No React, no DOM — safe to unit test.
import type { EvidenceLevel, EvidenceMode, Precision, PrecisionCandidate } from "@/data/types";

export const COMPONENTS = ["vision", "connector", "language"] as const;

/** Decimal gigabytes (1 GB = 1e9 bytes). */
export function bytesToGB(bytes: number): number {
  return bytes / 1e9;
}

/** Binary gibibytes (1 GiB = 2^30 bytes). */
export function bytesToGiB(bytes: number): number {
  return bytes / 1024 ** 3;
}

export function formatBytes(bytes: number): string {
  return bytes.toLocaleString("en-US");
}

export function formatGB(bytes: number, digits = 3): string {
  return `${bytesToGB(bytes).toFixed(digits)} GB`;
}

export function formatGiB(bytes: number, digits = 3): string {
  return `${bytesToGiB(bytes).toFixed(digits)} GiB`;
}

/** Candidate ID format: v-{vision}_c-{connector}_l-{language} */
export function buildCandidateId(vision: Precision, connector: Precision, language: Precision): string {
  return `v-${vision}_c-${connector}_l-${language}`;
}

export function parseCandidateId(id: string): { vision: Precision; connector: Precision; language: Precision } | null {
  const m = /^v-(fp16|nf4)_c-(fp16|nf4)_l-(fp16|nf4)$/.exec(id);
  if (!m) return null;
  return { vision: m[1] as Precision, connector: m[2] as Precision, language: m[3] as Precision };
}

/** All 2^3 allocations, in deterministic order. */
export function allCandidateIds(): string[] {
  const p: Precision[] = ["fp16", "nf4"];
  const ids: string[] = [];
  for (const v of p) for (const c of p) for (const l of p) ids.push(buildCandidateId(v, c, l));
  return ids;
}

export function findCandidate(candidates: readonly PrecisionCandidate[], id: string): PrecisionCandidate | undefined {
  return candidates.find((c) => c.id === id);
}

/** A candidate is eligible when its measured weight storage is at or below the cap and it passed the audit. */
export function isEligible(candidate: PrecisionCandidate, capBytes: number): boolean {
  return candidate.auditStatus === "passed" && candidate.weightBytes <= capBytes;
}

export function eligibleCandidates(candidates: readonly PrecisionCandidate[], capBytes: number): PrecisionCandidate[] {
  return candidates.filter((c) => isEligible(c, capBytes));
}

/** A cap is scientifically useful only if it permits at least two distinct candidates. */
export function isCapUseful(candidates: readonly PrecisionCandidate[], capBytes: number): boolean {
  return new Set(eligibleCandidates(candidates, capBytes).map((c) => c.id)).size >= 2;
}

/** Δ(B,t) = 100 × [acc(target-selected) − acc(clean-selected)], accuracies given as fractions (0–1). */
export function deltaFromFractions(targetSelectedAcc: number, cleanSelectedAcc: number): number {
  return 100 * (targetSelectedAcc - cleanSelectedAcc);
}

/** Δ in percentage points from accuracies given as percentages (0–100). */
export function deltaFromPercents(targetSelectedPercent: number, cleanSelectedPercent: number): number {
  return round(targetSelectedPercent - cleanSelectedPercent, 6);
}

export type DeltaReading = "positive" | "zero" | "negative";

export function classifyDelta(delta: number, epsilon = 1e-9): DeltaReading {
  if (Math.abs(delta) <= epsilon) return "zero";
  return delta > 0 ? "positive" : "negative";
}

export function intervalIncludesZero(low: number, high: number): boolean {
  return low <= 0 && high >= 0;
}

export function formatDelta(delta: number, digits = 1): string {
  const r = round(delta, digits);
  const sign = r > 0 ? "+" : r < 0 ? "−" : "";
  return `${sign}${Math.abs(r).toFixed(digits)} pp`;
}

export interface ProgressSummary {
  completed: number;
  required: number;
  remaining: number;
  percent: number;
  allCandidatesComplete: boolean;
}

export function progressSummary(candidates: Record<string, number>, totalPerCandidate: number, candidateCount?: number): ProgressSummary {
  const n = candidateCount ?? Object.keys(candidates).length;
  const required = totalPerCandidate * n;
  const completed = Object.values(candidates).reduce((s, v) => s + Math.min(Math.max(v, 0), totalPerCandidate), 0);
  const remaining = Math.max(required - completed, 0);
  const percent = required === 0 ? 0 : (completed / required) * 100;
  const allCandidatesComplete = Object.keys(candidates).length === n && Object.values(candidates).every((v) => v >= totalPerCandidate);
  return { completed, required, remaining, percent, allCandidatesComplete };
}

/** Estimated remaining GPU hours from measured seconds-per-answer. This is an ESTIMATE. */
export function estimateRemainingHours(remaining: number, secondsPerAnswer: number): number {
  return (remaining * secondsPerAnswer) / 3600;
}

/** Only call the experiment complete when the data file says so AND coverage is complete. */
export function isExperimentComplete(status: string, summary: ProgressSummary): boolean {
  return status === "completed" && summary.allCandidatesComplete;
}

/** Which evidence levels are visible in each evidence mode. */
export function evidenceVisible(level: EvidenceLevel, mode: EvidenceMode): boolean {
  if (mode === "both") return true;
  if (mode === "hypothetical") return level === "hypothetical";
  return level !== "hypothetical";
}

export function filterByEvidence<T extends { evidence: EvidenceLevel }>(items: readonly T[], mode: EvidenceMode): T[] {
  return items.filter((i) => evidenceVisible(i.evidence, mode));
}

/** Any chart containing hypothetical data must be watermarked. */
export function requiresWatermark(items: readonly { evidence: EvidenceLevel }[]): boolean {
  return items.some((i) => i.evidence === "hypothetical");
}

export interface SelectableRow {
  candidateId: string;
  weightBytes: number;
  accuracy: number;
  order: number;
}

/** Tie-breaking: higher dev accuracy → lower measured weight → frozen candidate order. */
export function selectWinner(rows: readonly SelectableRow[]): SelectableRow | null {
  if (rows.length === 0) return null;
  return [...rows].sort((a, b) => b.accuracy - a.accuracy || a.weightBytes - b.weightBytes || a.order - b.order)[0];
}

/** Strict parser "strict-single-token-v2": complete yes/no with limited trailing punctuation. */
export function parseAnswer(raw: string): { label: "yes" | "no" | null; valid: boolean } {
  const m = /^\s*(yes|no)\s*[.!?]?\s*$/i.exec(raw);
  if (!m) return { label: null, valid: false };
  return { label: m[1].toLowerCase() as "yes" | "no", valid: true };
}

/** Components that differ between two candidate IDs. */
export function differingComponents(a: string, b: string): ("vision" | "connector" | "language")[] {
  const pa = parseCandidateId(a);
  const pb = parseCandidateId(b);
  if (!pa || !pb) return [];
  return COMPONENTS.filter((k) => pa[k] !== pb[k]);
}

/** A one-component comparison is identifiable only if exactly one component differs. */
export function isIdentifiableComparison(a: string, b: string): boolean {
  return differingComponents(a, b).length === 1;
}

export function round(n: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

/* ---------- Deterministic toy bootstrap (demonstration only, not project data) ---------- */

/** Mulberry32 seeded PRNG — deterministic stream of floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ToyCluster {
  id: number;
  /** Paired outcomes per item: 1 = correct, 0 = incorrect. */
  a: number[];
  b: number[];
  /** Toy development accuracies (fractions) for three illustrative candidates. */
  dev: [number, number, number];
}

export function makeToyClusters(seed: number, n: number): ToyCluster[] {
  const r = mulberry32(seed);
  return Array.from({ length: n }, (_, id) => {
    const size = 1 + Math.floor(r() * 3);
    const a: number[] = [];
    const b: number[] = [];
    for (let i = 0; i < size; i++) {
      const base = r();
      a.push(base < 0.86 ? 1 : 0);
      b.push(base < 0.84 ? (r() < 0.97 ? 1 : 0) : r() < 0.1 ? 1 : 0);
    }
    const dev: [number, number, number] = [0.82 + r() * 0.1, 0.81 + r() * 0.1, 0.8 + r() * 0.1];
    return { id, a, b, dev };
  });
}

export function pairedDeltaPP(clusters: readonly ToyCluster[]): number {
  let sa = 0, sb = 0, n = 0;
  for (const c of clusters) for (let i = 0; i < c.a.length; i++) { sa += c.a[i]; sb += c.b[i]; n++; }
  return n === 0 ? 0 : (100 * (sa - sb)) / n;
}

/** Draw whole clusters with replacement; repeated draws are preserved. Returns drawn cluster indices. */
export function drawClusterResample(n: number, rand: () => number): number[] {
  return Array.from({ length: n }, () => Math.floor(rand() * n));
}

export function percentileInterval(values: readonly number[], level = 0.95): { low: number; high: number } {
  if (values.length === 0) return { low: 0, high: 0 };
  const s = [...values].sort((x, y) => x - y);
  const q = (p: number) => {
    const idx = (s.length - 1) * p;
    const lo = Math.floor(idx), hi = Math.ceil(idx);
    return s[lo] + (s[hi] - s[lo]) * (idx - lo);
  };
  const tail = (1 - level) / 2;
  return { low: q(tail), high: q(1 - tail) };
}

/** Index of the toy development winner (higher mean accuracy; ties → lower index = frozen order). */
export function toyDevWinner(clusters: readonly ToyCluster[]): number {
  const sums = [0, 0, 0];
  for (const c of clusters) for (let k = 0; k < 3; k++) sums[k] += c.dev[k];
  let best = 0;
  for (let k = 1; k < 3; k++) if (sums[k] > sums[best] + 1e-12) best = k;
  return best;
}

/** Illustrative group-level mixture: share of target-condition groups (0–100) weighting clean vs target accuracy. */
export function blendAccuracy(cleanPercent: number, targetPercent: number, targetSharePercent: number): number {
  const w = Math.min(Math.max(targetSharePercent, 0), 100) / 100;
  return round(cleanPercent * (1 - w) + targetPercent * w, 2);
}

/**
 * Illustrative mixed-strategy development accuracy: a group-level mixture with
 * share p of target-condition groups, approximated as a linear blend. Used only
 * with hypothetical demo data.
 */
export function mixedAccuracy(cleanAcc: number, targetAcc: number, targetShare: number): number {
  return round(cleanAcc * (1 - targetShare) + targetAcc * targetShare, 2);
}
