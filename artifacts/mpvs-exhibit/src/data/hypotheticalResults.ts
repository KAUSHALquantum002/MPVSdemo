/**
 * HYPOTHETICAL — FOR EXPLANATION ONLY.
 * These are NOT project results and NOT predictions. They only demonstrate
 * how the final analysis will be read. Replace with real results in
 * observedResults.ts (FINAL_RESULTS) when inference is complete.
 */
import type { EvidenceLevel } from "./types";

export interface HypotheticalScenario {
  id: "A" | "B" | "C";
  title: string;
  dataset: string;
  target: string;
  capBytes: number;
  /** null when the example does not name a specific candidate. */
  cleanSelected: string | null;
  targetSelected: string | null;
  cleanSelectedAccuracy: number;
  targetSelectedAccuracy: number;
  intervalLow: number | null;
  intervalHigh: number | null;
  interpretation: string;
  evidence: Extract<EvidenceLevel, "hypothetical">;
}

export const HYPOTHETICAL_SCENARIOS: readonly HypotheticalScenario[] = [
  {
    id: "A",
    title: "Positive clean-selection cost",
    dataset: "CelebA",
    target: "Darkness 0.60",
    capBytes: 2178324832,
    cleanSelected: "v-fp16_c-fp16_l-nf4",
    targetSelected: "v-nf4_c-fp16_l-nf4",
    cleanSelectedAccuracy: 84.2,
    targetSelectedAccuracy: 86.1,
    intervalLow: -0.4,
    intervalHigh: 4.1,
    interpretation:
      "The point estimate favors target-aware selection, but the interval crosses zero, so the evidence is inconclusive.",
    evidence: "hypothetical",
  },
  {
    id: "B",
    title: "Same winner",
    dataset: "CelebA",
    target: "Gaussian blur 0.50",
    capBytes: 3902666464,
    cleanSelected: "v-nf4_c-fp16_l-fp16",
    targetSelected: "v-nf4_c-fp16_l-fp16",
    cleanSelectedAccuracy: 88.0,
    targetSelectedAccuracy: 88.0,
    intervalLow: null,
    intervalHigh: null,
    interpretation:
      "Clean and target development selection chose the same candidate, so there is no selection-transfer cost at this cap.",
    evidence: "hypothetical",
  },
  {
    id: "C",
    title: "Negative result",
    dataset: "POPE-COCO",
    target: "A frozen POPE blur condition",
    capBytes: 2178324832,
    cleanSelected: null,
    targetSelected: null,
    cleanSelectedAccuracy: 83.5,
    targetSelectedAccuracy: 82.7,
    intervalLow: -2.6,
    intervalHigh: 1.0,
    interpretation: "Target-aware selection did not help in this example. This is still a valid outcome.",
    evidence: "hypothetical",
  },
];

/** Hypothetical per-candidate accuracies (sample values for demo charts only). */
export interface HypotheticalCandidateAccuracy {
  candidateId: string;
  cleanDev: number;
  targetDev: number;
  mixedDev: number;
  targetTest: number;
  invalidRatePercent: number;
  evidence: "hypothetical";
}

export const HYPOTHETICAL_CANDIDATE_ACCURACY: readonly HypotheticalCandidateAccuracy[] = [
  { candidateId: "v-nf4_c-nf4_l-nf4", cleanDev: 83.1, targetDev: 81.4, mixedDev: 82.3, targetTest: 81.9, invalidRatePercent: 0.6, evidence: "hypothetical" },
  { candidateId: "v-nf4_c-fp16_l-nf4", cleanDev: 83.4, targetDev: 82.9, mixedDev: 83.2, targetTest: 86.1, invalidRatePercent: 0.5, evidence: "hypothetical" },
  { candidateId: "v-fp16_c-nf4_l-nf4", cleanDev: 84.6, targetDev: 82.2, mixedDev: 83.5, targetTest: 83.8, invalidRatePercent: 0.4, evidence: "hypothetical" },
  { candidateId: "v-fp16_c-fp16_l-nf4", cleanDev: 85.0, targetDev: 82.5, mixedDev: 83.7, targetTest: 84.2, invalidRatePercent: 0.4, evidence: "hypothetical" },
  { candidateId: "v-nf4_c-nf4_l-fp16", cleanDev: 86.2, targetDev: 85.6, mixedDev: 85.9, targetTest: 87.4, invalidRatePercent: 0.3, evidence: "hypothetical" },
  { candidateId: "v-nf4_c-fp16_l-fp16", cleanDev: 86.5, targetDev: 86.1, mixedDev: 86.3, targetTest: 88.0, invalidRatePercent: 0.2, evidence: "hypothetical" },
  { candidateId: "v-fp16_c-nf4_l-fp16", cleanDev: 87.0, targetDev: 85.8, mixedDev: 86.4, targetTest: 87.7, invalidRatePercent: 0.2, evidence: "hypothetical" },
  { candidateId: "v-fp16_c-fp16_l-fp16", cleanDev: 87.3, targetDev: 86.0, mixedDev: 86.7, targetTest: 87.9, invalidRatePercent: 0.2, evidence: "hypothetical" },
];

/** Hypothetical Δ grid by corruption and cap (percentage points). */
export const HYPOTHETICAL_DELTA_GRID: readonly {
  condition: string;
  capBytes: number;
  delta: number;
  low: number;
  high: number;
  evidence: "hypothetical";
}[] = [
  { condition: "Darkness 0.60", capBytes: 2178324832, delta: 1.9, low: -0.4, high: 4.1, evidence: "hypothetical" },
  { condition: "Darkness 0.35", capBytes: 2178324832, delta: 1.2, low: -1.1, high: 3.6, evidence: "hypothetical" },
  { condition: "Gaussian blur 0.50", capBytes: 2178324832, delta: 0.4, low: -1.5, high: 2.2, evidence: "hypothetical" },
  { condition: "Gaussian blur 1.00", capBytes: 2178324832, delta: -0.6, low: -2.7, high: 1.4, evidence: "hypothetical" },
  { condition: "Darkness 0.60", capBytes: 3902666464, delta: 0.0, low: -1.3, high: 1.3, evidence: "hypothetical" },
  { condition: "Darkness 0.35", capBytes: 3902666464, delta: 0.7, low: -1.0, high: 2.5, evidence: "hypothetical" },
  { condition: "Gaussian blur 0.50", capBytes: 3902666464, delta: 0.0, low: -1.2, high: 1.2, evidence: "hypothetical" },
  { condition: "Gaussian blur 1.00", capBytes: 3902666464, delta: -0.3, low: -2.0, high: 1.5, evidence: "hypothetical" },
];

/** Hypothetical development-selection stability (share of bootstrap resamples). */
export const HYPOTHETICAL_SELECTION_STABILITY: readonly {
  candidateId: string;
  cleanStrategyPercent: number;
  targetStrategyPercent: number;
  evidence: "hypothetical";
}[] = [
  { candidateId: "v-fp16_c-fp16_l-nf4", cleanStrategyPercent: 58, targetStrategyPercent: 31, evidence: "hypothetical" },
  { candidateId: "v-nf4_c-fp16_l-nf4", cleanStrategyPercent: 19, targetStrategyPercent: 47, evidence: "hypothetical" },
  { candidateId: "v-fp16_c-nf4_l-nf4", cleanStrategyPercent: 17, targetStrategyPercent: 14, evidence: "hypothetical" },
  { candidateId: "v-nf4_c-nf4_l-nf4", cleanStrategyPercent: 6, targetStrategyPercent: 8, evidence: "hypothetical" },
];

export const HYPOTHETICAL_LABEL = "HYPOTHETICAL — NOT A PROJECT RESULT";
export const HYPOTHETICAL_EXPLANATION =
  "Sample values for explanation only. Actual results will replace these sample values after inference is complete.";
