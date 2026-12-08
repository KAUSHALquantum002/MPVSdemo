export const CELEBA_STATUS = {
  inference: "complete",
  analysis: "complete",
  totalPredictions: 44_080,
  completedPredictions: 44_080,
  predictionsPerCandidate: 5_510,
  candidatesCompleted: 8,
  missingVariants: 0,
  invalidAnswers: 0,
  identicalCoverage: true,
} as const;

export const CELEBA_CAPS = {
  lower: {
    bytes: 2_178_324_832,
    decimalGB: 2.18,
    eligibleCandidates: 4,
    cleanWinner: "v-nf4_c-fp16_l-nf4",
  },
  higher: {
    bytes: 3_902_666_464,
    decimalGB: 3.9,
    eligibleCandidates: 6,
    universalWinner: "v-nf4_c-nf4_l-fp16",
    winnerWeightBytes: 3_872_143_136,
  },
} as const;

export interface PrimaryComparison {
  condition: string;
  cap: "lower" | "higher";
  cleanCandidate: string;
  targetCandidate: string;
  cleanAccuracy: number;
  targetAccuracy: number;
  difference: number;
  ciLow: number;
  ciHigh: number;
  interpretation: string;
}

export const CELEBA_PRIMARY_RESULTS: readonly PrimaryComparison[] = [
  {
    condition: "Darkness 0.60",
    cap: "lower",
    cleanCandidate: "v-nf4_c-fp16_l-nf4",
    targetCandidate: "v-nf4_c-nf4_l-nf4",
    cleanAccuracy: 91.751,
    targetAccuracy: 91.751,
    difference: 0,
    ciLow: 0,
    ciHigh: 0,
    interpretation:
      "The strategies selected different candidates, but their paired target-test results were identical.",
  },
  {
    condition: "Darkness 0.35",
    cap: "lower",
    cleanCandidate: "v-nf4_c-fp16_l-nf4",
    targetCandidate: "v-nf4_c-nf4_l-nf4",
    cleanAccuracy: 91.147,
    targetAccuracy: 91.348,
    difference: 0.201,
    ciLow: 0,
    ciHigh: 0.61,
    interpretation:
      "Target-aware selection gained one correct answer out of 497, but the interval includes zero.",
  },
  {
    condition: "Gaussian blur 0.50",
    cap: "lower",
    cleanCandidate: "v-nf4_c-fp16_l-nf4",
    targetCandidate: "v-fp16_c-nf4_l-nf4",
    cleanAccuracy: 90.543,
    targetAccuracy: 90.946,
    difference: 0.402,
    ciLow: -0.205,
    ciHigh: 1.207,
    interpretation:
      "This was the largest measured primary difference: two additional correct answers out of 497. The interval still includes zero.",
  },
  {
    condition: "Gaussian blur 1.00",
    cap: "lower",
    cleanCandidate: "v-nf4_c-fp16_l-nf4",
    targetCandidate: "v-nf4_c-nf4_l-nf4",
    cleanAccuracy: 90.543,
    targetAccuracy: 90.744,
    difference: 0.201,
    ciLow: 0,
    ciHigh: 0.61,
    interpretation:
      "The measured difference was one answer out of 497 and was not statistically conclusive.",
  },
  ...[
    ["Darkness 0.60", 92.757],
    ["Darkness 0.35", 92.757],
    ["Gaussian blur 0.50", 92.555],
    ["Gaussian blur 1.00", 92.958],
  ].map(([condition, accuracy]) => ({
    condition: condition as string,
    cap: "higher" as const,
    cleanCandidate: "v-nf4_c-nf4_l-fp16",
    targetCandidate: "v-nf4_c-nf4_l-fp16",
    cleanAccuracy: accuracy as number,
    targetAccuracy: accuracy as number,
    difference: 0,
    ciLow: 0,
    ciHigh: 0,
    interpretation:
      "Every development strategy selected the same candidate, so there was no selection-transfer cost at this cap.",
  })),
];

export const CELEBA_SELECTION_STABILITY = {
  lower: [
    ["Clean", 65.6],
    ["Darkness 0.60", 62.0],
    ["Darkness 0.35", 79.4],
    ["Blur 0.50", 75.4],
    ["Blur 1.00", 51.2],
  ],
  higher: [
    ["Clean", 98.6],
    ["Darkness 0.60", 99.4],
    ["Darkness 0.35", 98.0],
    ["Blur 0.50", 99.8],
    ["Blur 1.00", 100.0],
  ],
} as const;

export const CELEBA_MIXED_RESULTS = [
  { condition: "Darkness 0.60", values: [0, 0, -0.604] },
  { condition: "Darkness 0.35", values: [0.201, 0.201, 0.201] },
  { condition: "Blur 0.50", values: [0, 0.201, 0.402] },
  { condition: "Blur 1.00", values: [0, 0.201, 0.201] },
] as const;

export const PROJECT_MILESTONES = [
  ["M0", "Complete"],
  ["M1", "Complete"],
  ["M2", "Complete for core CelebA and POPE artifacts"],
  ["M3", "Complete for CelebA pilot and protocol"],
  ["M4", "Complete for CelebA"],
  ["M5", "CelebA results available; POPE and combined reporting pending"],
] as const;

export const REMAINING_WORK = [
  "Complete the POPE-COCO full candidate sweep.",
  "Run POPE condition-specific statistical analysis.",
  "Compare whether POPE shows the same near-null behavior as CelebA.",
  "Generate publication-quality plots.",
  "Record final provenance and report hashes.",
  "Integrate both datasets into the final report.",
] as const;
