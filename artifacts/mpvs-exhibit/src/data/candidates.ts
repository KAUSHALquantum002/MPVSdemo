import type { PrecisionCandidate } from "./types";

/**
 * Measured on NVIDIA T4 during the M1 quantization audit.
 * weightBytes = unique stored tensor bytes + persistent buffers + exposed
 * quantization metadata, without double-counting tied/shared storage.
 *
 * Frozen candidate order (used as the final tie-breaker) is the order below:
 * ascending measured weight storage.
 */
export const CANDIDATES: readonly PrecisionCandidate[] = [
  { id: "v-nf4_c-nf4_l-nf4", vision: "nf4", connector: "nf4", language: "nf4", weightBytes: 1556898080, auditStatus: "passed" },
  { id: "v-nf4_c-fp16_l-nf4", vision: "nf4", connector: "fp16", language: "nf4", weightBytes: 1587421408, auditStatus: "passed" },
  { id: "v-fp16_c-nf4_l-nf4", vision: "fp16", connector: "nf4", language: "nf4", weightBytes: 2147801504, auditStatus: "passed" },
  { id: "v-fp16_c-fp16_l-nf4", vision: "fp16", connector: "fp16", language: "nf4", weightBytes: 2178324832, auditStatus: "passed" },
  { id: "v-nf4_c-nf4_l-fp16", vision: "nf4", connector: "nf4", language: "fp16", weightBytes: 3872143136, auditStatus: "passed" },
  { id: "v-nf4_c-fp16_l-fp16", vision: "nf4", connector: "fp16", language: "fp16", weightBytes: 3902666464, auditStatus: "passed" },
  { id: "v-fp16_c-nf4_l-fp16", vision: "fp16", connector: "nf4", language: "fp16", weightBytes: 4463046560, auditStatus: "passed" },
  { id: "v-fp16_c-fp16_l-fp16", vision: "fp16", connector: "fp16", language: "fp16", weightBytes: 4493569888, auditStatus: "passed" },
];

/** Primary memory caps (bytes). Each equals a measured candidate's storage. */
export const PRIMARY_CAPS = {
  low: { label: "Low cap", bytes: 2178324832 },
  high: { label: "Higher cap", bytes: 3902666464 },
} as const;

/** Measured architecture facts (NVIDIA T4). */
export const ARCHITECTURE = {
  visionLinearModules: 162,
  connectorLinearModules: 1,
  languageLinearModules: 168,
  totalControlledLinearModules: 331,
  connectorStorageSharePercent: 0.9,
  outputHead: "Preserved FP16 exception",
} as const;

/** Measured M1 audit summary. */
export const M1_AUDIT = {
  requested: 8,
  loaded: 8,
  smokeInferences: 8,
  distinctSignatures: 8,
  mismatchedModules: 0,
  unclassifiedQuantizedModules: 0,
  exactT4Reproduction: true,
  largestWeightBytes: 4493569888,
  smallestWeightBytes: 1556898080,
  largestPeakReservedGiB: 4.957,
} as const;

export const NF4_POLICY = {
  quantType: "NF4",
  computeDtype: "FP16",
  doubleQuant: false,
  quantizer: "bitsandbytes",
  requires: "NVIDIA/CUDA",
  reconstruction: "Each candidate is reconstructed independently from the original checkpoint",
} as const;
