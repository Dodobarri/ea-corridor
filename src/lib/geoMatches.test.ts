import { describe, expect, it } from "vitest";
import { geoMap, geoMatches } from "@/data/geoMap";
import { signals } from "@/data/caseData";
import { filterMapSignals, stageSummary } from "./overviewPresentation";

describe("map signal matching", () => {
  it("leaves all 92 signals eligible when both filters are cleared", () => {
    expect(filterMapSignals(signals, "all", "all")).toEqual(signals);
    expect(filterMapSignals(signals, "all", "all")).toHaveLength(92);
  });
  it("filters direction independently", () => {
    const list = filterMapSignals(signals, "Risk-down", "all");
    expect(list).toEqual(signals.filter((signal) => signal.direction === "Risk-down"));
    expect(list.length).toBeGreaterThan(0);
    expect(stageSummary(list, "Mine").tone).toBe("green");
  });
  it("filters confidence independently", () => {
    const list = filterMapSignals(signals, "all", "Medium");
    expect(list).toEqual(signals.filter((signal) => signal.confidence === "Medium"));
    expect(list.length).toBeGreaterThan(0);
  });
  it("intersects direction and confidence and synchronizes every node count", () => {
    for (const direction of ["all", "Risk-up", "Risk-down"]) {
      for (const confidence of ["all", "High", "Medium", "Estimate"]) {
        const list = filterMapSignals(signals, direction, confidence);
        for (const node of geoMap.nodes) {
          const expected = signals.filter(
            (signal) =>
              signal.node.toLowerCase() === node.stage.toLowerCase() &&
              (direction === "all" || signal.direction === direction) &&
              (confidence === "all" || signal.confidence === confidence),
          );
          expect(geoMatches(node, list)).toEqual(expected);
          expect(stageSummary(list, node.stage)).toEqual({
            count: expected.length,
            tone: expected.some((signal) => signal.direction === "Risk-up") ? "red" : "green",
          });
        }
      }
    }
  });
  it("returns zero matches for a direction-confidence combination with no eligible signals", () => {
    const list = filterMapSignals(
      signals.map((signal) => ({ ...signal, direction: "Risk-down", confidence: "Medium" })),
      "Risk-up",
      "High",
    );
    expect(list).toEqual([]);
    for (const node of geoMap.nodes) {
      expect(geoMatches(node, list)).toEqual([]);
      expect(stageSummary(list, node.stage)).toEqual({ count: 0, tone: "green" });
    }
  });
  it("matches every marker to the same stage signals as the stepper", () => {
    for (const node of geoMap.nodes) {
      const matches = geoMatches(node);
      expect(matches.length).toBe(stageSummary(signals, node.stage).count);
      expect(matches.length).toBeGreaterThan(0);
      expect(
        matches.every((signal) => signal.node.toLowerCase() === node.stage.toLowerCase()),
      ).toBe(true);
    }
  });
  it("narrows direct-node matches without changing the shared stage summary rules", () => {
    const direct = {
      ...signals[0]!,
      id: "test-direct",
      node: "Mine",
      geo_node_ids: ["kolwezi"],
    };
    const kolwezi = geoMap.nodes.find((node) => node.id === "kolwezi")!;
    const morowali = geoMap.nodes.find((node) => node.id === "morowali")!;

    expect(geoMatches(kolwezi, [direct])).toEqual([direct]);
    expect(geoMatches(morowali, [direct])).toEqual([]);
    expect(stageSummary([direct], "Mine", geoMap.nodes).count).toBe(1);
    expect(stageSummary([direct], "Refiner", geoMap.nodes).count).toBe(0);
  });

  it("narrows pool matches by both pool and stage without double-counting the stepper", () => {
    const pooled = {
      ...signals[0]!,
      id: "test-pool",
      node: "Mine",
      pool_keys: ["Indonesian MHP"],
    };
    const morowali = geoMap.nodes.find((node) => node.id === "morowali")!;
    const wedaBay = geoMap.nodes.find((node) => node.id === "weda_bay")!;
    const obi = geoMap.nodes.find((node) => node.id === "obi")!;
    const kolwezi = geoMap.nodes.find((node) => node.id === "kolwezi")!;

    expect(geoMatches(morowali, [pooled])).toEqual([pooled]);
    expect(geoMatches(wedaBay, [pooled])).toEqual([pooled]);
    expect(geoMatches(obi, [pooled])).toEqual([]);
    expect(geoMatches(kolwezi, [pooled])).toEqual([]);
    expect(stageSummary([pooled], "Mine", geoMap.nodes).count).toBe(1);
  });

  it("matches mixed-case stages without requiring missing country fields", () => {
    const node = geoMap.nodes.find((item) => item.id === "kolwezi");
    if (!node) throw new Error("Expected Kolwezi marker");
    expect(geoMatches({ ...node, stage: "mInE" })).toHaveLength(27);
    expect(geoMatches({ ...node, stage: "Unknown" })).toEqual([]);
  });
});
