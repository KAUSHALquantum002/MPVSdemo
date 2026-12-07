// Shared data types for the Mixed-Precision Visual Shift exhibit.
// Edit values in the sibling data files; components read only from these.

export type EvidenceLevel = "measured" | "in_progress" | "hypothetical" | "planned";

export type Precision = "fp16" | "nf4";

export type Component = "vision" | "connector" | "language";

export interface PrecisionCandidate {
  id: string;
  vision: Precision;
  connector: Precision;
  language: Precision;
  weightBytes: number;
  auditStatus: "passed" | "failed" | "unsupported";
}

export type CorruptionKind = "clean" | "darkness" | "gaussian_blur";

export interface CorruptionCondition {
  kind: CorruptionKind;
  severityId: string;
  label: string;
  value: number | null;
  evidence: EvidenceLevel;
}

export interface ResultPoint {
  dataset: string;
  condition: string;
  capBytes: number;
  strategy: string;
  candidateId: string;
  accuracyPercent: number;
  intervalLow?: number;
  intervalHigh?: number;
  evidence: EvidenceLevel;
}

export interface Evidenced<T> {
  value: T;
  evidence: EvidenceLevel;
  note?: string;
}

export type EvidenceMode = "actual" | "hypothetical" | "both";
