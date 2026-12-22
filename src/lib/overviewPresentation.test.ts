import { describe, expect, it } from "vitest";
import { signals } from "@/data/caseData";
import { splitKpiValue, stageRiskUpCount, stageSummary } from "./overviewPresentation";

describe("overview summaries", () => {
  it("splits at the first semicolon or period", () => {
    expect(
      splitKpiValue(
        "18,125 t Q4-2025 export quota; 96,600 t 2026 total (87,000 base + 9,600 strategic), 2027 subject to quarterly adjustments",
      ),
    ).toEqual({
      headline: "18,125 t Q4-2025 export quota",
      remainder:
        "96,600 t 2026 total (87,000 base + 9,600 strategic), 2027 subject to quarterly adjustments",
    });
    expect(splitKpiValue("First. Second; Third")).toEqual({
      headline: "First",
      remainder: "Second; Third",
    });
    expect(splitKpiValue("Unbroken value")).toEqual({ headline: "Unbroken value", remainder: "" });
  });
  it("counts frozen corpus signals by node case-insensitively and flags risk-up", () => {
    expect(stageSummary(signals, "mine")).toEqual({ count: 27, tone: "red" });
    expect(stageSummary(signals, "Corridor")).toEqual({ count: 22, tone: "red" });
    expect(stageSummary(signals, "Refiner")).toEqual({ count: 24, tone: "red" });
    expect(stageSummary(signals, "Plant")).toEqual({ count: 19, tone: "red" });
  });
  it("uses green when there is no risk-up, including zero signals", () => {
    expect(stageSummary([], "Mine")).toEqual({ count: 0, tone: "green" });
    expect(
      stageSummary(
        signals.map((signal) => ({ ...signal, direction: "Risk-down" })),
        "Mine",
      ),
    ).toEqual({ count: 27, tone: "green" });
  });
  it("counts risk-up signals per stage independently of total count", () => {
    expect(stageRiskUpCount([], "Mine")).toBe(0);
    expect(
      stageRiskUpCount(
        signals.map((signal) => ({ ...signal, direction: "Risk-down" })),
        "Mine",
      ),
    ).toBe(0);
    const mineTotal = stageSummary(signals, "Mine").count;
    const mineRiskUp = stageRiskUpCount(signals, "Mine");
    expect(mineRiskUp).toBeGreaterThan(0);
    expect(mineRiskUp).toBeLessThanOrEqual(mineTotal);
  });
});
