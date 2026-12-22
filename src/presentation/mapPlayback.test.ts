import { describe, expect, it } from "vitest";
import {
  chainStages,
  dashboardAt,
  demoGeography,
  demoSignals,
  mapTiming,
  nodesEnd,
  playbackAt,
  poolsEnd,
  pulsesEnd,
  routeEnd,
  stageTotals,
} from "./mapPlayback";

describe("presentation map playback", () => {
  it("uses four chronological stage milestones matching Mine -> Corridor -> Refiner -> Plant", () => {
    expect(demoSignals).toHaveLength(4);
    expect(demoSignals.map((signal) => signal.node.toLowerCase())).toEqual(
      chainStages.map((stage) => stage.toLowerCase()),
    );
    expect(demoSignals.map((signal) => signal.date)).toEqual(
      demoSignals.map((signal) => signal.date).sort(),
    );
  });

  it("draws the DRC route in the specified leg order before fading other pools", () => {
    const route = demoGeography.routes.find((item) => item.pool === "DRC hydroxide");
    expect(route?.legs.map((leg) => [leg.from, leg.to])).toEqual([
      ["kolwezi", "kasumbalesa"],
      ["kasumbalesa", "durban"],
      ["durban", "huayou"],
      ["huayou", "eu_cam"],
    ]);
    expect(playbackAt(mapTiming.leg).drcLegs).toBe(1);
    expect(playbackAt(routeEnd).indonesianOpacity).toBe(0);
    expect(playbackAt(routeEnd + mapTiming.pool).indonesianOpacity).toBe(1);
    expect(playbackAt(poolsEnd).recycledOpacity).toBe(1);
  });

  it("reveals all four stage groups before pulsing every marker of each active stage at 800ms", () => {
    expect(playbackAt(poolsEnd).stages).toBe(1);
    expect(playbackAt(poolsEnd + mapTiming.stage).stages).toBe(2);
    expect(playbackAt(poolsEnd + 2 * mapTiming.stage).stages).toBe(3);
    expect(playbackAt(nodesEnd).stages).toBe(4);
    expect(playbackAt(nodesEnd - 1).countedStages).toBe(0);
    for (let index = 0; index < demoSignals.length; index += 1) {
      const state = playbackAt(nodesEnd + index * mapTiming.signal);
      expect(state.signalIndex).toBe(index);
      expect(playbackAt(nodesEnd + (index + 1) * mapTiming.signal - 1).signalIndex).toBe(index);
      expect(state.countedStages).toBe(index + 1);
      const expectedNodes = demoGeography.nodes
        .filter((node) => node.stage.toLowerCase() === demoSignals[index]?.node.toLowerCase())
        .map((node) => node.id);
      expect(state.pulseNodes).toEqual(expectedNodes);
      expect(state.pulseNode).toBe(expectedNodes[0]);
    }
    expect(playbackAt(pulsesEnd).countedStages).toBe(stageTotals.length);
  });

  it("waits 600ms after the last pulse before opening the dashboard (~7.8s total)", () => {
    expect(playbackAt(pulsesEnd).signalIndex).toBe(-1);
    expect(playbackAt(pulsesEnd + mapTiming.pause - 1).dashboard).toBe(false);
    expect(playbackAt(pulsesEnd + mapTiming.pause).dashboard).toBe(true);
    expect(dashboardAt - pulsesEnd).toBe(600);
    expect(dashboardAt).toBe(7800);
    expect(playbackAt(0).dashboard).toBe(false);
  });
});
