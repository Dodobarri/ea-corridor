import type {
  AllocationObservation,
  AllocationObservationContext,
  AllocationSide,
  EvidenceReview,
} from "@/data/scenarios";

export type AllocationEvaluationStatus =
  "not_evaluated" | "below_expected_base" | "within_expected_base";

export interface AllocationEvaluation {
  status: AllocationEvaluationStatus;
  reviewRequired: boolean;
  shortfallTonnes: number | null;
  shortfallRatio: number | null;
  reasons: string[];
}

function isHttpUrl(value: string | null): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isIsoDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value;
}

function hasText(value: string | null): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function validateEvidenceReview(
  side: AllocationSide,
  sideName: "expected" | "observed",
  context: AllocationObservationContext,
  reasons: string[],
): void {
  const review: EvidenceReview | null = side.evidenceReview;
  const assumption = review?.status === "user_confirmed_assumption";

  // A URL is only a locator. It never substitutes for an inspected excerpt or a
  // explicitly recorded user assumption. Assumptions may omit a source URL only
  // for the expected side of an illustrative example.
  if (!isHttpUrl(side.sourceUrl) && (side.sourceUrl !== null || !assumption)) {
    reasons.push(`missing_${sideName}_source`);
  }

  if (!review) {
    reasons.push(`missing_${sideName}_evidence_review`);
    return;
  }

  const commonMetadata =
    hasText(review.locator) &&
    isIsoDate(review.reviewedAt) &&
    hasText(review.reviewedBy) &&
    review.method !== null &&
    Array.isArray(review.supportingSignalIds);

  const supported =
    review.status === "supported" &&
    commonMetadata &&
    hasText(review.excerpt) &&
    review.method !== "user decision" &&
    isHttpUrl(side.sourceUrl) &&
    review.supportingSignalIds.length > 0;

  const confirmedAssumption =
    review.status === "user_confirmed_assumption" &&
    commonMetadata &&
    context === "illustrative_example" &&
    sideName === "expected" &&
    review.method === "user decision" &&
    hasText(review.decisionNote);

  if (!supported && !confirmedAssumption) {
    reasons.push(`invalid_${sideName}_evidence_review`);
  }
}

/**
 * Evaluate only like-for-like allocation evidence. This pure helper never mutates a scenario,
 * invokes an action, or treats strategic reserve/tolerance as an automatic firing rule.
 * Illustrative examples always require analyst review and cannot become operational evidence
 * merely because their arithmetic succeeds.
 */
export function evaluateAllocationObservation(
  observation: AllocationObservation,
): AllocationEvaluation {
  const { expected, observed } = observation;
  const reasons: string[] = [];

  if (!expected.metric || !observed.metric) reasons.push("missing_metric");
  else if (expected.metric !== observed.metric) reasons.push("metric_mismatch");

  if (!expected.scope || !observed.scope) reasons.push("missing_scope");
  else if (expected.scope !== observed.scope) reasons.push("scope_mismatch");

  const periods = [
    expected.periodStart,
    expected.periodEnd,
    observed.periodStart,
    observed.periodEnd,
  ];
  if (periods.some((period) => period === null)) {
    reasons.push("missing_period");
  } else {
    if (periods.some((period) => !isIsoDate(period))) reasons.push("invalid_period");
    if (
      expected.periodStart !== observed.periodStart ||
      expected.periodEnd !== observed.periodEnd
    ) {
      reasons.push("period_mismatch");
    }
    if (
      isIsoDate(expected.periodStart) &&
      isIsoDate(expected.periodEnd) &&
      expected.periodStart > expected.periodEnd
    ) {
      reasons.push("invalid_period");
    }
    if (
      isIsoDate(observed.periodStart) &&
      isIsoDate(observed.periodEnd) &&
      observed.periodStart > observed.periodEnd
    ) {
      reasons.push("invalid_period");
    }
  }

  const expectedTonnes = expected.tonnes;
  const observedTonnes = observed.tonnes;
  if (expectedTonnes === null) reasons.push("missing_expected_value");
  else if (!Number.isFinite(expectedTonnes) || expectedTonnes <= 0) {
    reasons.push("invalid_expected_base");
  }
  if (observedTonnes === null) reasons.push("missing_observed_value");
  else if (!Number.isFinite(observedTonnes) || observedTonnes < 0) {
    reasons.push("invalid_observed_value");
  }

  validateEvidenceReview(expected, "expected", observation.context, reasons);
  validateEvidenceReview(observed, "observed", observation.context, reasons);

  const tolerance = observation.materialityToleranceRatio;
  if (tolerance !== null && (!Number.isFinite(tolerance) || tolerance < 0 || tolerance > 1)) {
    reasons.push("invalid_tolerance");
  }

  if (reasons.length > 0) {
    return {
      status: "not_evaluated",
      reviewRequired: true,
      shortfallTonnes: null,
      shortfallRatio: null,
      reasons: [...new Set(reasons)],
    };
  }

  const shortfallTonnes = Math.max(0, expectedTonnes! - observedTonnes!);
  const shortfallRatio = shortfallTonnes / expectedTonnes!;
  const illustrative = observation.context === "illustrative_example";

  // Tolerance and strategic reserve are review metadata only. They never suppress review,
  // change scenario status, or execute an action in this prototype.
  return {
    status: shortfallTonnes > 0 ? "below_expected_base" : "within_expected_base",
    reviewRequired: illustrative || shortfallTonnes > 0,
    shortfallTonnes,
    shortfallRatio,
    reasons: illustrative ? ["illustrative_example"] : [],
  };
}
