/**
 * EDIT THIS FILE to update live experiment progress.
 * The UI derives totals, percentages and time estimates from these numbers;
 * no component hard-codes a "current" progress value.
 *
 * status: "in_progress" | "completed" — the site only calls the final
 * experiment complete when status is "completed" AND every candidate
 * has reached totalPerCandidate.
 */
export interface ExperimentProgress {
  dataset: string;
  totalPerCandidate: number;
  status: "in_progress" | "completed";
  updatedAt: string;
  candidates: Record<string, number>;
}

export const EXPERIMENT_PROGRESS: ExperimentProgress = {
  dataset: "celeba-core-v1",
  totalPerCandidate: 5510,
  status: "in_progress",
  updatedAt: "replace manually",
  candidates: {
    "v-fp16_c-fp16_l-fp16": 0,
    "v-fp16_c-fp16_l-nf4": 0,
    "v-fp16_c-nf4_l-fp16": 0,
    "v-fp16_c-nf4_l-nf4": 0,
    "v-nf4_c-fp16_l-fp16": 0,
    "v-nf4_c-fp16_l-nf4": 0,
    "v-nf4_c-nf4_l-fp16": 0,
    "v-nf4_c-nf4_l-nf4": 0,
  },
};
