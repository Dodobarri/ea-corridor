import { describe, expect, it } from "vitest";
import { signals } from "@/data/caseData";
import { scenarioModels, type ScenarioModel } from "@/data/scenarios";
import {
  decideBy,
  scenarioEvidence,
  scenarioEvidenceKpis,
  sortActions,
  triggerProgress,
  triggerReadout,
} from "./scenarioDetail";

const esc = scenarioModels.find((s) => s.stage === "escalation")!;
describe("scenario detail", () => {
  it("counts every trigger KPI rather than only the display filter", () => {
    const kpis = new Set(scenarioEvidenceKpis(esc));
    const matching = signals.filter((s) => kpis.has(s.kpi_impacted));
    const up = matching.filter((s) => s.direction === "Risk-up").length;
    const down = matching.filter((s) => s.direction === "Risk-down").length;
    expect(kpis.size).toBe(2);
    expect(scenarioEvidence(esc, signals)).toEqual({ supporting: up, contradicting: down });
    expect(scenarioEvidence(esc, signals)).toEqual({ supporting: 24, contradicting: 8 });

    const tightening = scenarioModels.find((s) => s.stage === "tightening")!;
    expect(scenarioEvidenceKpis(tightening)).toHaveLength(3);
    expect(scenarioEvidence(tightening, signals)).toEqual({ supporting: 31, contradicting: 12 });
  });
  it("reads out progress or Not set", () => {
    const t = esc.triggers[0]!;
    expect(triggerReadout(t)).toBe("Not set");
    expect(triggerReadout({ ...t, currentValue: 5 })).toBe("5 of 7 days");
  });
  it("uses operator-aware progress and omits progress for unset readings", () => {
    const greater = esc.triggers[0]!;
    expect(triggerProgress({ ...greater, currentValue: 3 })).toBe(3 / 7);
    expect(triggerProgress({ ...greater, currentValue: 7 })).toBe(1);
    const less = { ...greater, operator: "<" as const, threshold: 80 };
    expect(triggerProgress({ ...less, currentValue: 100 })).toBe(0.8);
    expect(triggerProgress({ ...less, currentValue: 79 })).toBe(1);
    expect(triggerProgress({ ...less, currentValue: null })).toBeNull();
  });

  it("puts no-regret options first", () => {
    const tight = scenarioModels.find((s) => s.stage === "stability")!;
    expect(sortActions(tight.actions)[0]!.kind).toBe("no-regret");
  });
  it("estimates decide-by only when every switch action has a lead time", () => {
    expect(decideBy(esc, "2026-06-01")).toBeNull();
    const withLead: ScenarioModel = {
      ...esc,
      actions: esc.actions.map((a, i) => ({ ...a, leadTimeWeeks: i + 1 })),
    };
    expect(decideBy(withLead, "2026-06-01")).toEqual({ date: "2026-05-04", estimated: true });
  });
});
