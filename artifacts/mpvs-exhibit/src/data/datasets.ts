import type { CorruptionCondition } from "./types";

export const POPE_COCO = {
  name: "POPE-COCO",
  description:
    "POPE-COCO asks balanced yes/no questions about objects in COCO images. The project uses a prespecified POPE variant rather than combining variants after seeing results.",
  facts: {
    questionsPerVariant: 3000,
    referencedImages: 500,
    yesAnswers: 1500,
    noAnswers: 1500,
    questionsPerImage: 6,
  },
  grouping: "original image",
  corruptionNote:
    "POPE uses its own separately reviewed corruption specification loaded from its frozen artifact. The same blur radius does not necessarily have the same visual effect at different image resolutions.",
} as const;

export const CELEBA = {
  name: "CelebA",
  description:
    "CelebA contains face images and visible binary attributes. The project converts selected visible attributes into yes/no questions.",
  attributes: ["Eyeglasses", "Wearing Hat", "Smiling"],
  facts: {
    sourceImages: 202599,
    availableAttributes: 40,
    identities: 10177,
  },
  grouping: "identity",
} as const;

export const PRIVATE_DATA_NOTE =
  "Dataset images are not included because CelebA and COCO data are stored privately under their applicable access terms.";

/** Frozen CelebA core-experiment conditions. */
export const CELEBA_CONDITIONS: readonly CorruptionCondition[] = [
  { kind: "clean", severityId: "clean", label: "Clean", value: null, evidence: "measured" },
  { kind: "darkness", severityId: "darkness-0.60", label: "Darkness 0.60", value: 0.6, evidence: "measured" },
  { kind: "darkness", severityId: "darkness-0.35", label: "Darkness 0.35", value: 0.35, evidence: "measured" },
  { kind: "gaussian_blur", severityId: "blur-0.50", label: "Gaussian blur 0.50", value: 0.5, evidence: "measured" },
  { kind: "gaussian_blur", severityId: "blur-1.00", label: "Gaussian blur 1.00", value: 1.0, evidence: "measured" },
];

/** Measured frozen CelebA manifest (celeba-core-v1). */
export const CELEBA_MANIFEST = {
  id: "celeba-core-v1",
  splits: {
    pilot: { questions: 98, groups: 96, no: 54, yes: 44 },
    development: { questions: 605, groups: 573, no: 308, yes: 297 },
    test: { questions: 497, groups: 477, no: 238, yes: 259 },
  },
  devTestQuestions: 1102,
  conditions: 5,
  candidates: 8,
  variantsPerCandidate: 5510,
  totalPredictions: 44080,
} as const;

/** Measured human answerability review of CelebA pilot corruptions. */
export const ANSWERABILITY_REVIEW = {
  reviewed: 392,
  answerable: 388,
  unanswerable: 4,
  validationPassed: true,
  missingDecisions: 0,
} as const;
