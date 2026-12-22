import type { Signal } from "@/data/caseData";
import type { Action, ScenarioModel, Trigger } from "@/data/scenarios";
import { evaluateAllocationObservation } from "./allocationObservation";

export function scenarioEvidenceKpis(s: ScenarioModel): string[] {
  return [
    ...new Set([...s.triggers.map((t) => t.kpi), ...(s.signalFilter ? [s.signalFilter.kpi] : [])]),
  ];
}

/** Evidence across every trigger KPI; direction polarity is reversed for Stability. */
export function scenarioEvidence(
  s: ScenarioModel,
  signals: Signal[],
): { supporting: number; contradicting: number } {
  const kpis = new Set(scenarioEvidenceKpis(s));
  if (kpis.size === 0) return { supporting: 0, contradicting: 0 };
  const matching = signals.filter((x) => kpis.has(x.kpi_impacted));
  const up = matching.filter((x) => x.direction === "Risk-up").length;
  const down = matching.filter((x) => x.direction === "Risk-down").length;
  return s.stage === "stability"
    ? { supporting: down, contradicting: up }
    : { supporting: up, contradicting: down };
}

export function triggerReadout(t: Trigger): string {
  if (t.allocationObservation) {
    const observation = t.allocationObservation;
    const evaluation = evaluateAllocationObservation(observation);
    if (evaluation.status === "not_evaluated") return "Not set — allocation evidence incomplete";
    const { expected } = observation;
    const period = `${expected.periodStart} to ${expected.periodEnd}`;
    const prefix = observation.context === "illustrative_example" ? "Illustrative example — " : "";
    const suffix =
      observation.context === "illustrative_example" ? "; analyst review required" : "";
    if (evaluation.status === "below_expected_base") {
      return `${prefix}Review: ${evaluation.shortfallTonnes!.toLocaleString("en-GB")} t below expected base (${expected.scope}, ${period})${suffix}`;
    }
    return `${prefix}Within expected base (${expected.scope}, ${period})${suffix}`;
  }
  if (t.currentValue === null) return "Not set";
  if (t.threshold === null) return String(t.currentValue);
  return `${t.currentValue} of ${t.threshold}${t.unit ? ` ${t.unit}` : ""}`;
}

export function triggerProgress(t: Trigger): number | null {
  // Period/scope-aware observations never use the legacy single-threshold ratio.
  if (t.allocationObservation) return null;
  const { currentValue, threshold, operator } = t;
  if (currentValue === null || threshold === null || threshold === 0 || operator === null)
    return null;
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  // Progress means approach to, or crossing of, the configured threshold—not risk.
  if (operator === "<" || operator === "<=")
    return currentValue <= threshold ? 1 : clamp(threshold / currentValue);
  if (operator === ">" || operator === ">=")
    return currentValue >= threshold ? 1 : clamp(currentValue / threshold);
  return currentValue === threshold ? 1 : 0;
}

export function sortActions(actions: Action[]): Action[] {
  return [...actions].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "no-regret" ? -1 : 1));
}

const DAY = 86_400_000;
/** decideBy, or an estimate (projected fire date − longest switch lead time) when every switch action has a lead time. */
export function decideBy(
  s: ScenarioModel,
  projectedFire: string | null,
): { date: string; estimated: boolean } | null {
  if (s.decideBy) return { date: s.decideBy, estimated: false };
  const sw = s.actions.filter((a) => a.kind === "switch");
  if (!projectedFire || sw.length === 0 || sw.some((a) => a.leadTimeWeeks === null)) return null;
  const longest = Math.max(...sw.map((a) => a.leadTimeWeeks ?? 0));
  return {
    date: new Date(Date.parse(projectedFire) - longest * 7 * DAY).toISOString().slice(0, 10),
    estimated: true,
  };
}
