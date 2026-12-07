import { describe, expect, it } from "vitest";
import { CANDIDATES, PRIMARY_CAPS } from "@/data/candidates";
import { HYPOTHETICAL_CANDIDATE_ACCURACY, HYPOTHETICAL_DELTA_GRID, HYPOTHETICAL_SCENARIOS } from "@/data/hypotheticalResults";
import { PILOT_RESULTS } from "@/data/observedResults";
import {
  allCandidateIds,
  buildCandidateId,
  classifyDelta,
  deltaFromFractions,
  deltaFromPercents,
  differingComponents,
  eligibleCandidates,
  evidenceVisible,
  filterByEvidence,
  isCapUseful,
  isExperimentComplete,
  isIdentifiableComparison,
  parseAnswer,
  progressSummary,
  requiresWatermark,
  selectWinner,
  estimateRemainingHours,
} from "./calc";

describe("candidate IDs", () => {
  it("builds the documented format", () => {
    expect(buildCandidateId("fp16", "nf4", "fp16")).toBe("v-fp16_c-nf4_l-fp16");
  });
  it("covers all eight allocations exactly once", () => {
    const ids = allCandidateIds();
    expect(ids).toHaveLength(8);
    expect(new Set(ids).size).toBe(8);
    expect(new Set(CANDIDATES.map((c) => c.id))).toEqual(new Set(ids));
  });
  it("candidate data IDs match their component precisions", () => {
    for (const c of CANDIDATES) expect(c.id).toBe(buildCandidateId(c.vision, c.connector, c.language));
  });
});

describe("memory-cap eligibility", () => {
  it("low cap admits exactly four candidates (inclusive)", () => {
    expect(eligibleCandidates(CANDIDATES, PRIMARY_CAPS.low.bytes).map((c) => c.id)).toEqual([
      "v-nf4_c-nf4_l-nf4",
      "v-nf4_c-fp16_l-nf4",
      "v-fp16_c-nf4_l-nf4",
      "v-fp16_c-fp16_l-nf4",
    ]);
  });
  it("higher cap admits six", () => {
    expect(eligibleCandidates(CANDIDATES, PRIMARY_CAPS.high.bytes)).toHaveLength(6);
  });
  it("a cap admitting fewer than two candidates is not useful", () => {
    expect(isCapUseful(CANDIDATES, 1556898080)).toBe(false);
    expect(isCapUseful(CANDIDATES, 1587421408)).toBe(true);
    expect(isCapUseful(CANDIDATES, 1000)).toBe(false);
  });
});

describe("Δ calculation", () => {
  it("computes percentage points", () => {
    expect(deltaFromPercents(86, 84)).toBe(2);
    expect(deltaFromFractions(0.861, 0.842)).toBeCloseTo(1.9, 6);
    expect(classifyDelta(deltaFromPercents(88, 88))).toBe("zero");
    expect(classifyDelta(deltaFromPercents(82.7, 83.5))).toBe("negative");
  });
  it("hypothetical scenarios are internally consistent", () => {
    const [a, b, c] = HYPOTHETICAL_SCENARIOS;
    expect(deltaFromPercents(a.targetSelectedAccuracy, a.cleanSelectedAccuracy)).toBeCloseTo(1.9, 6);
    expect(deltaFromPercents(b.targetSelectedAccuracy, b.cleanSelectedAccuracy)).toBe(0);
    expect(deltaFromPercents(c.targetSelectedAccuracy, c.cleanSelectedAccuracy)).toBeCloseTo(-0.8, 6);
  });
});

describe("selection tie-breaking", () => {
  it("prefers accuracy, then lower memory, then frozen order", () => {
    const w = selectWinner([
      { candidateId: "a", weightBytes: 3, accuracy: 0.9, order: 0 },
      { candidateId: "b", weightBytes: 2, accuracy: 0.9, order: 1 },
      { candidateId: "c", weightBytes: 2, accuracy: 0.9, order: 2 },
      { candidateId: "d", weightBytes: 1, accuracy: 0.8, order: 3 },
    ]);
    expect(w?.candidateId).toBe("b");
  });
});

describe("progress", () => {
  it("computes totals and percentage", () => {
    const s = progressSummary({ a: 5510, b: 2755 }, 5510, 2);
    expect(s.required).toBe(11020);
    expect(s.completed).toBe(8265);
    expect(s.percent).toBeCloseTo(75, 6);
    expect(s.remaining).toBe(2755);
    expect(s.allCandidatesComplete).toBe(false);
    expect(estimateRemainingHours(3600, 1.653)).toBeCloseTo(1.653, 6);
  });
  it("never reports completion unless the data file says completed", () => {
    const full = progressSummary({ a: 10, b: 10 }, 10, 2);
    expect(isExperimentComplete("in_progress", full)).toBe(false);
    expect(isExperimentComplete("completed", full)).toBe(true);
    expect(isExperimentComplete("completed", progressSummary({ a: 10, b: 9 }, 10, 2))).toBe(false);
  });
});

describe("evidence filtering", () => {
  const items = [
    { id: 1, evidence: "measured" as const },
    { id: 2, evidence: "in_progress" as const },
    { id: 3, evidence: "hypothetical" as const },
    { id: 4, evidence: "planned" as const },
  ];
  it("default actual mode never shows hypothetical values", () => {
    expect(filterByEvidence(items, "actual").map((i) => i.id)).toEqual([1, 2, 4]);
    expect(evidenceVisible("hypothetical", "actual")).toBe(false);
  });
  it("hypothetical mode shows only hypothetical; both shows all", () => {
    expect(filterByEvidence(items, "hypothetical").map((i) => i.id)).toEqual([3]);
    expect(filterByEvidence(items, "both")).toHaveLength(4);
  });
  it("pilot results are measured, never hypothetical", () => {
    expect(PILOT_RESULTS.every((r) => r.evidence === "measured")).toBe(true);
  });
});

describe("hypothetical watermark enforcement", () => {
  it("every hypothetical dataset requires a watermark", () => {
    expect(requiresWatermark(HYPOTHETICAL_SCENARIOS)).toBe(true);
    expect(requiresWatermark(HYPOTHETICAL_CANDIDATE_ACCURACY)).toBe(true);
    expect(requiresWatermark(HYPOTHETICAL_DELTA_GRID)).toBe(true);
    expect(requiresWatermark(PILOT_RESULTS)).toBe(false);
  });
});

describe("answer parser strict-single-token-v2", () => {
  it.each(["Yes", "Yes.", "YES!", "no", "No?"])("accepts %s", (s) => {
    expect(parseAnswer(s).valid).toBe(true);
  });
  it.each(["Yes, because I can see glasses.", "Probably yes.", "The answer is no because…", "", "banana"])("rejects %s", (s) => {
    expect(parseAnswer(s).valid).toBe(false);
  });
});

describe("component comparisons", () => {
  it("identifies single-component differences", () => {
    expect(differingComponents("v-nf4_c-nf4_l-nf4", "v-nf4_c-fp16_l-nf4")).toEqual(["connector"]);
    expect(isIdentifiableComparison("v-nf4_c-fp16_l-nf4", "v-fp16_c-fp16_l-nf4")).toBe(true);
    expect(isIdentifiableComparison("v-nf4_c-nf4_l-nf4", "v-fp16_c-fp16_l-nf4")).toBe(false);
  });
});
