import { describe, expect, it } from "vitest";
import {
  scenarioModels,
  type AllocationObservation,
  type AllocationObservationContext,
  type AllocationSide,
  type EvidenceReview,
  type Trigger,
} from "@/data/scenarios";
import { evaluateAllocationObservation } from "./allocationObservation";
import { triggerProgress, triggerReadout } from "./scenarioDetail";

const SOURCE = "https://example.test/evidence";

const supportedReview = (): EvidenceReview => ({
  status: "supported",
  excerpt: "Synthetic test excerpt — not real evidence",
  decisionNote: null,
  locator: "Synthetic test fixture",
  reviewedAt: "2026-12-21",
  reviewedBy: "Synthetic test reviewer",
  method: "AI-assisted source inspection",
  supportingSignalIds: ["test-signal"],
});

const userAssumption = (): EvidenceReview => ({
  status: "user_confirmed_assumption",
  excerpt: null,
  decisionNote: "Synthetic user-confirmed expected-base assumption",
  locator: "Synthetic user decision",
  reviewedAt: "2026-12-21",
  reviewedBy: "Synthetic user",
  method: "user decision",
  supportingSignalIds: [],
});

const side = (overrides: Partial<AllocationSide> = {}): AllocationSide => ({
  metric: "announced_allocation",
  scope: "DRC_total",
  periodStart: "2025-10-16",
  periodEnd: "2025-12-31",
  tonnes: null,
  sourceUrl: SOURCE,
  evidenceReview: supportedReview(),
  ...overrides,
});

const observation = (
  expectedTonnes: number | null,
  observedTonnes: number | null,
  context: AllocationObservationContext = "real_observation",
): AllocationObservation => ({
  expected: side({ tonnes: expectedTonnes }),
  observed: side({ tonnes: observedTonnes }),
  context,
  strategicReserveTonnes: null,
  materialityToleranceRatio: null,
  lastUpdated: null,
});

const allocationTrigger = (): Trigger => {
  const trigger = scenarioModels
    .find((scenario) => scenario.id === "tightening")!
    .triggers.find((candidate) => candidate.id === "quarterly-allocation")!;
  return trigger;
};

describe("allocation observation evaluation", () => {
  it("keeps the active Q4 example illustrative, dormant, and analyst-reviewed", () => {
    const trigger = allocationTrigger();
    const observation = trigger.allocationObservation!;
    const scenario = scenarioModels.find((candidate) => candidate.id === "tightening")!;
    const evaluation = evaluateAllocationObservation(observation);

    expect(observation.context).toBe("illustrative_example");
    expect(observation.expected.evidenceReview?.status).toBe("user_confirmed_assumption");
    expect(observation.observed.evidenceReview?.status).toBe("supported");
    expect(observation.observed.evidenceReview?.method).toBe("AI-assisted source inspection");
    expect(observation.strategicReserveTonnes).toBeNull();
    expect(observation.materialityToleranceRatio).toBeNull();
    expect(evaluation).toMatchObject({
      status: "within_expected_base",
      reviewRequired: true,
      shortfallTonnes: 0,
      shortfallRatio: 0,
      reasons: ["illustrative_example"],
    });
    expect(triggerReadout(trigger)).toBe(
      "Illustrative example — Within expected base (DRC_total, 2025-10-16 to 2025-12-31); analyst review required",
    );
    expect(triggerProgress(trigger)).toBeNull();
    expect(scenario.status).toBe("dormant");
    expect(scenario.actions.every((action) => action.owner === null)).toBe(true);
  });

  it("returns not_evaluated when required evidence reviews are missing", () => {
    const input = observation(18_125, 18_125);
    input.expected.evidenceReview = null;
    input.observed.evidenceReview = null;
    const evaluation = evaluateAllocationObservation(input);

    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reviewRequired).toBe(true);
    expect(evaluation.reasons).toEqual(
      expect.arrayContaining([
        "missing_expected_evidence_review",
        "missing_observed_evidence_review",
      ]),
    );
    expect(triggerReadout({ ...allocationTrigger(), allocationObservation: input })).toBe(
      "Not set — allocation evidence incomplete",
    );
    expect(triggerProgress({ ...allocationTrigger(), allocationObservation: input })).toBeNull();
  });

  it("rejects URL-only evidence even when both URLs are valid", () => {
    const input = observation(18_125, 18_125);
    input.expected.evidenceReview = null;
    input.observed.evidenceReview = null;
    const evaluation = evaluateAllocationObservation(input);

    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).not.toContain("missing_expected_source");
    expect(evaluation.reasons).not.toContain("missing_observed_source");
  });

  it("accepts matching partial-period values without adding strategic reserve", () => {
    const input = observation(18_125, 18_125);
    input.strategicReserveTonnes = 9_600;
    const evaluation = evaluateAllocationObservation(input);

    expect(evaluation).toMatchObject({
      status: "within_expected_base",
      reviewRequired: false,
      shortfallTonnes: 0,
      shortfallRatio: 0,
      reasons: [],
    });
    expect(triggerReadout({ ...allocationTrigger(), allocationObservation: input })).toBe(
      "Within expected base (DRC_total, 2025-10-16 to 2025-12-31)",
    );
  });

  it("computes a full-quarter shortfall for analyst review without legacy progress", () => {
    const input = observation(21_750, 18_000);
    const evaluation = evaluateAllocationObservation(input);

    expect(evaluation.status).toBe("below_expected_base");
    expect(evaluation.reviewRequired).toBe(true);
    expect(evaluation.shortfallTonnes).toBe(3_750);
    expect(evaluation.shortfallRatio).toBeCloseTo(3_750 / 21_750);
    const trigger = { ...allocationTrigger(), allocationObservation: input };
    expect(triggerReadout(trigger)).toBe(
      "Review: 3,750 t below expected base (DRC_total, 2025-10-16 to 2025-12-31)",
    );
    expect(triggerProgress(trigger)).toBeNull();
  });

  it("treats observed value above expected base as within base", () => {
    const evaluation = evaluateAllocationObservation(observation(21_750, 22_000));
    expect(evaluation.status).toBe("within_expected_base");
    expect(evaluation.shortfallTonnes).toBe(0);
    expect(evaluation.reviewRequired).toBe(false);
  });

  it("allows a user assumption only for the expected side of an illustrative example", () => {
    const input = observation(18_125, 18_125, "illustrative_example");
    input.expected.sourceUrl = null;
    input.expected.evidenceReview = userAssumption();
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("within_expected_base");
    expect(evaluation.reviewRequired).toBe(true);
    expect(evaluation.reasons).toEqual(["illustrative_example"]);

    input.observed.evidenceReview = userAssumption();
    const invalid = evaluateAllocationObservation(input);
    expect(invalid.status).toBe("not_evaluated");
    expect(invalid.reasons).toContain("invalid_observed_evidence_review");
  });

  it("rejects a user assumption in a real observation", () => {
    const input = observation(18_125, 18_125);
    input.expected.sourceUrl = null;
    input.expected.evidenceReview = userAssumption();
    const evaluation = evaluateAllocationObservation(input);

    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toContain("invalid_expected_evidence_review");
  });

  it("requires an inspected excerpt and complete review metadata", () => {
    const input = observation(18_125, 18_125);
    input.observed.evidenceReview!.excerpt = null;
    const evaluation = evaluateAllocationObservation(input);

    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toContain("invalid_observed_evidence_review");
  });

  it("rejects metric mismatches", () => {
    const input = observation(18_125, 18_125);
    input.observed.metric = "verified_exports";
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toContain("metric_mismatch");
  });

  it("rejects producer/DRC scope mismatches", () => {
    const input = observation(18_125, 0);
    input.observed.scope = "KCC_Mutanda";
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toContain("scope_mismatch");
  });

  it("rejects period mismatches", () => {
    const input = observation(18_125, 18_125);
    input.observed.periodStart = "2025-10-15";
    input.observed.periodEnd = "2025-12-30";
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toContain("period_mismatch");
  });

  it("rejects invalid period ordering", () => {
    const input = observation(18_125, 18_125);
    input.expected.periodStart = "2025-12-31";
    input.expected.periodEnd = "2025-10-16";
    input.observed.periodStart = "2025-12-31";
    input.observed.periodEnd = "2025-10-16";
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toContain("invalid_period");
  });

  it("rejects missing or non-HTTP sources", () => {
    const input = observation(18_125, 18_125);
    input.expected.sourceUrl = null;
    input.observed.sourceUrl = "file:///tmp/evidence";
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toEqual(
      expect.arrayContaining(["missing_expected_source", "missing_observed_source"]),
    );
  });

  it("rejects missing metric and scope", () => {
    const input = observation(18_125, 18_125);
    input.expected.metric = null;
    input.observed.scope = null;
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toEqual(expect.arrayContaining(["missing_metric", "missing_scope"]));
  });

  it("rejects invalid tolerance metadata", () => {
    const input = observation(21_750, 18_000);
    input.materialityToleranceRatio = 1.5;
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("not_evaluated");
    expect(evaluation.reasons).toContain("invalid_tolerance");
  });

  it("never lets tolerance metadata suppress review or fire an action", () => {
    const input = observation(21_750, 21_700);
    input.materialityToleranceRatio = 0.99;
    const evaluation = evaluateAllocationObservation(input);
    expect(evaluation.status).toBe("below_expected_base");
    expect(evaluation.reviewRequired).toBe(true);
    expect(evaluation.shortfallTonnes).toBe(50);
  });
});
