/** Content constants for sections 8–16. Edit here; components read only from this file. */
export type SplitName = "pilot" | "development" | "test";

export interface LeakageRecord {
  id: string;
  question: string;
  identity: string;
  image: string;
  checksum: string;
  variant: string;
}

/** Illustrative records for the leakage mini-game (synthetic — not dataset records). */
export const LEAKAGE_RECORDS: readonly LeakageRecord[] = [
  { id: "r1", question: "Is the person smiling?", identity: "ID-0417", image: "img_08812", checksum: "9f3a…c1", variant: "Clean" },
  { id: "r2", question: "Is the person smiling?", identity: "ID-0417", image: "img_08812", checksum: "9f3a…c1", variant: "Darkness 0.35" },
  { id: "r3", question: "Is the person wearing a hat?", identity: "ID-0417", image: "img_10233", checksum: "4b7e…92", variant: "Clean" },
  { id: "r4", question: "Is the person wearing eyeglasses?", identity: "ID-2290", image: "img_55107", checksum: "d021…7a", variant: "Gaussian blur 1.00" },
  { id: "r5", question: "Is the person wearing eyeglasses?", identity: "ID-3815", image: "img_71460", checksum: "d021…7a", variant: "Clean" },
  { id: "r6", question: "Is the person smiling?", identity: "ID-5502", image: "img_90004", checksum: "e66c…03", variant: "Darkness 0.60" },
];

export const SPLIT_GROUP_VARIANTS = ["Clean", "Darkness level 1", "Darkness level 2", "Blur level 1", "Blur level 2"] as const;

export const PARSER = {
  id: "strict-single-token-v2",
  explanation:
    "The model must answer a yes/no question. The parser accepts only a complete yes or no answer, with limited punctuation.",
  accepted: ["Yes", "Yes.", "YES!", "no", "No?"],
  rejected: ["Yes, because I can see glasses.", "Probably yes.", "The answer is no because…", "", "The sky looks cloudy."],
} as const;

/** Illustrative cache/resume walkthrough — not a record of a specific run. */
export const CACHE_RESUME_STORY = {
  interruptedAt: 1146,
  resumeAt: 1147,
  illustrativeCandidate: "v-fp16_c-fp16_l-nf4",
} as const;

export const CACHE_KEY_FIELDS = [
  "Candidate ID",
  "Actual quantization configuration",
  "Model revision",
  "Processor revision",
  "Source image checksum",
  "Corruption signature",
  "Question and prompt",
  "Decoding settings",
  "Manifest SHA-256",
  "Runtime preprocessing signature",
] as const;

export const DEV_ROOM_MAY = [
  "Measure candidate accuracy",
  "Compare eligible candidates",
  "Select a winner",
  "Use clean development images",
  "Use target-corrupted development images",
  "Use prespecified clean/target mixtures",
] as const;

export const TEST_VAULT_MAY_NOT = [
  "Choose corruption severity using test accuracy",
  "Change prompts after seeing test results",
  "Change parser rules after seeing test output",
  "Change memory caps using test accuracy",
  "Choose a candidate because it performs best on test data",
] as const;

export const MIXTURE_TARGET_SHARES = [25, 50, 75] as const;
