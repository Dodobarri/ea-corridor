import { describe, expect, it } from "vitest";
import caseData from "@/data/caseData.json";
import geoMap from "@/data/geoMap.json";
import demoGeography from "./demoGeography.json";
import demoSignals from "./demoSignals.json";
import { stageTotals } from "./mapPlayback";

describe("presentation snapshot sync", () => {
  it("keeps demoGeography identical to geoMap", () => {
    expect(demoGeography).toEqual(geoMap);
  });

  it("keeps every demoSignals entry aligned with a real case signal", () => {
    for (const demo of demoSignals) {
      const match = caseData.signals.find(
        (signal) =>
          signal.date === demo.date &&
          signal.title === demo.title &&
          signal.node.toLowerCase() === demo.node.toLowerCase(),
      );
      expect(match, `Missing caseData match for ${demo.date} ${demo.title}`).toBeDefined();
    }
  });

  it("provides at least one map node for every (pool, stage) pair in chain_map", () => {
    for (const row of caseData.chain_map) {
      for (const stageNode of row.nodes) {
        const stageLower = stageNode.stage.toLowerCase();
        const hasMatch = geoMap.nodes.some(
          (node) => node.pools.includes(row.pool) && node.stage.toLowerCase() === stageLower,
        );
        expect(hasMatch, `No geoMap node for pool="${row.pool}" stage="${stageNode.stage}"`).toBe(
          true,
        );
      }
    }
  });

  it("keeps stageTotals aligned with per-stage signal counts in caseData", () => {
    for (const item of stageTotals) {
      const actual = caseData.signals.filter(
        (signal) => signal.node.toLowerCase() === item.stage.toLowerCase(),
      ).length;
      expect(item.count, `Mismatch for stage="${item.stage}"`).toBe(actual);
    }
    const sum = stageTotals.reduce((acc, item) => acc + item.count, 0);
    expect(sum).toBe(caseData.signals.length);
  });
});
