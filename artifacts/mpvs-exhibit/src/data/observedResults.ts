import type { EvidenceLevel } from "./types";

/** Measured M3 CelebA pilot — full FP16 reference candidate only. */
export const PILOT_ENVIRONMENT = {
  gpu: "NVIDIA Tesla T4",
  batchSize: 1,
  model: "SmolVLM2-2.2B-Instruct",
  candidate: "v-fp16_c-fp16_l-fp16",
  conditions: 5,
  questionsPerCondition: 98,
  totalAnswers: 490,
} as const;

export const PILOT_THROUGHPUT = {
  generated: 490,
  infrastructureFailures: 0,
  invalidAnswers: 0,
  correct: 444,
  wallTimeSeconds: 810,
  secondsPerAnswer: 1.653,
  answersPerHour: 2178,
  peakAllocatedGiB: 4.593,
  peakReservedGiB: 4.941,
} as const;

export interface PilotConditionResult {
  condition: string;
  total: number;
  correct: number;
  accuracyPercent: number;
  evidence: EvidenceLevel;
}

export const PILOT_RESULTS: readonly PilotConditionResult[] = [
  { condition: "Clean", total: 98, correct: 86, accuracyPercent: 87.76, evidence: "measured" },
  { condition: "Darkness 0.60", total: 98, correct: 89, accuracyPercent: 90.82, evidence: "measured" },
  { condition: "Darkness 0.35", total: 98, correct: 91, accuracyPercent: 92.86, evidence: "measured" },
  { condition: "Gaussian blur 0.50", total: 98, correct: 88, accuracyPercent: 89.8, evidence: "measured" },
  { condition: "Gaussian blur 1.00", total: 98, correct: 90, accuracyPercent: 91.84, evidence: "measured" },
];

export const PILOT_WARNING =
  "These pilot differences are measured, but they are not the final project conclusion. The pilot used one candidate and a small disjoint sample. It verifies feasibility, answer parsing, memory use, and throughput. It must not be used to choose configurations using test accuracy.";

/**
 * FINAL RESULTS — replace with real final JSON when inference completes.
 * Keep `evidence: "measured"` only for values produced by completed experiments.
 * While empty, the site shows the explanatory "awaiting complete predictions" state.
 */
export const FINAL_RESULTS: readonly import("./types").ResultPoint[] = [];
