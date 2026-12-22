import { describe, expect, it } from "vitest";
import { evaluateAllocationObservation } from "@/lib/allocationObservation";
import { triggerProgress, triggerReadout } from "@/lib/scenarioDetail";
import { kpis } from "./caseData";
import {
  currentStage,
  defaultSelectedStage,
  kpiTriggerText,
  ladder,
  scenarioModels,
  type ScenarioModel,
} from "./scenarios";

const byId = (id: string) => scenarioModels.find((s) => s.id === id)!;
const trig = (s: string, t: string) => byId(s).triggers.find((x) => x.id === t)!;

describe("scenario model", () => {
  it("orders the ladder Stability, Baseline, Tightening, Escalation", () => {
    expect(ladder.map((s) => s.stage)).toEqual([
      "stability",
      "baseline",
      "tightening",
      "escalation",
    ]);
  });

  it("uses the decided payable polarity and an illustrative Q4 allocation example", () => {
    const allocation = trig("tightening", "quarterly-allocation");
    expect(allocation).toMatchObject({
      operator: null,
      threshold: null,
      unit: null,
      window: null,
      currentValue: null,
      lastUpdated: null,
    });
    const observation = allocation.allocationObservation!;
    expect(observation.context).toBe("illustrative_example");
    expect(observation.expected.tonnes).toBe(18_125);
    expect(observation.observed.tonnes).toBe(18_125);
    expect(observation.expected.periodStart).toBe("2025-10-16");
    expect(observation.expected.periodEnd).toBe("2025-12-31");
    const evaluation = evaluateAllocationObservation(observation);
    expect(evaluation.status).toBe("within_expected_base");
    expect(evaluation.reviewRequired).toBe(true);
    expect(triggerReadout(allocation)).toContain("Illustrative example");
    expect(triggerReadout(allocation)).toContain("analyst review required");
    expect(triggerProgress(allocation)).toBeNull();

    expect(trig("stability", "payable-share")).toMatchObject({
      operator: ">=",
      threshold: 80,
      window: "full quarter",
    });
    expect(trig("tightening", "payable-share-pressure")).toMatchObject({
      operator: "<",
      threshold: 80,
      window: "full quarter",
    });
    expect(trig("escalation", "corridor-blockade")).toMatchObject({
      operator: ">",
      threshold: 7,
      unit: "days",
    });
    expect(trig("tightening", "mhp-stall")).toMatchObject({
      threshold: 2,
      window: "2 consecutive quarters",
    });
  });

  it("links triggers to real KPIs and keeps payable labels atomic", () => {
    const names = kpis.map((k) => k.name);
    for (const scenario of scenarioModels) {
      for (const trigger of scenario.triggers) {
        expect(names).toContain(trigger.kpi);
        expect(trigger.label.trim().length).toBeGreaterThan(0);
      }
    }
    expect(trig("escalation", "corridor-blockade").label).toBe(
      kpiTriggerText("Corridor Exposure Index"),
    );
    for (const trigger of [
      trig("stability", "payable-share"),
      trig("tightening", "payable-share-pressure"),
    ]) {
      expect(trigger.label).not.toBe(kpiTriggerText("Price Transmission Lag"));
      expect(trigger.label).not.toContain("LME");
    }
    expect(
      byId("stability")
        .actions.map((action) => action.label)
        .join(" "),
    ).not.toContain("capture lower payables");
  });

  it("keeps trigger readings and statuses unset with owner fields null", () => {
    expect(trig("tightening", "quarterly-allocation").currentValue).toBeNull();
    expect(trig("tightening", "quarterly-allocation").lastUpdated).toBeNull();
    expect(trig("stability", "payable-share").currentValue).toBeNull();
    expect(byId("tightening").status).toBe("dormant");
    expect(byId("tightening").statusSince).toBeNull();

    for (const scenario of scenarioModels) {
      expect(scenario.decideBy).toBeNull();
      for (const trigger of scenario.triggers) {
        expect(trigger.currentValue).toBeNull();
        expect(trigger.lastUpdated).toBeNull();
      }
      for (const action of scenario.actions) {
        expect([action.leadTimeWeeks, action.owner, action.reversible]).toEqual([null, null, null]);
      }
      for (const share of [...scenario.chainFrom, ...scenario.chainTo]) {
        expect(share.share).toBeNull();
      }
    }
  });

  it("does not infer a current stage from readings or the illustrative example", () => {
    expect(currentStage()).toBeNull();
    expect(defaultSelectedStage().stage).toBe("tightening");

    const list: ScenarioModel[] = ladder.map((scenario) =>
      scenario.id === "stability"
        ? {
            ...scenario,
            triggers: scenario.triggers.map((trigger) => ({ ...trigger, currentValue: 100 })),
          }
        : scenario,
    );
    expect(currentStage(list)).toBeNull();
  });

  it("returns Baseline only when Baseline is explicitly fired", () => {
    const list = ladder.map((scenario) =>
      scenario.stage === "baseline" ? { ...scenario, status: "fired" as const } : scenario,
    );
    expect(currentStage(list)?.stage).toBe("baseline");
  });

  it("is at the highest fired stage", () => {
    const list: ScenarioModel[] = ladder.map((scenario) =>
      scenario.stage === "tightening" || scenario.stage === "stability"
        ? { ...scenario, status: "fired" }
        : scenario,
    );
    expect(currentStage(list)?.stage).toBe("tightening");
    expect(defaultSelectedStage(list).stage).toBe("escalation");
  });
});
