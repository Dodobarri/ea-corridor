import geography from "./demoGeography.json";
import signals from "./demoSignals.json";
import {
  validateDemoSignals,
  validateGeoMap,
  validateSignalGeography,
} from "@/lib/frozenDataValidation";

validateGeoMap(geography);
validateDemoSignals(signals);
validateSignalGeography(signals, geography);

export const demoGeography = geography;
export const demoSignals = signals;
export const chainStages = ["Mine", "Corridor", "Refiner", "Plant"];

/** Snapshot per-stage totals kept presentation-local (verified in demoSync.test.ts). */
export const stageTotals = [
  { stage: "Mine", count: 27 },
  { stage: "Corridor", count: 22 },
  { stage: "Refiner", count: 24 },
  { stage: "Plant", count: 19 },
] as const;

export const mapTiming = {
  leg: 450,
  pool: 500,
  stage: 300,
  signal: 800,
  pause: 600,
};

export const routeEnd = 4 * mapTiming.leg;
export const poolsEnd = routeEnd + 2 * mapTiming.pool;
export const nodesEnd = poolsEnd + chainStages.length * mapTiming.stage;
export const pulsesEnd = nodesEnd + demoSignals.length * mapTiming.signal;
export const dashboardAt = pulsesEnd + mapTiming.pause;

export function playbackAt(elapsed: number) {
  const signalIndex =
    elapsed >= nodesEnd && elapsed < pulsesEnd
      ? Math.floor((elapsed - nodesEnd) / mapTiming.signal)
      : -1;
  const signal = demoSignals[signalIndex];
  const pulseStage = signal ? signal.node : undefined;
  // Pulse every stylized node belonging to the active chain stage (no text tooltips).
  const pulseNodes = signal
    ? demoGeography.nodes
        .filter((node) => node.stage.toLowerCase() === signal.node.toLowerCase())
        .map((node) => node.id)
    : [];
  const countedStages =
    elapsed < nodesEnd ? 0 : elapsed >= pulsesEnd ? stageTotals.length : signalIndex + 1;
  return {
    drcLegs: Math.min(4, Math.max(0, elapsed / mapTiming.leg)),
    indonesianOpacity: Math.min(1, Math.max(0, (elapsed - routeEnd) / mapTiming.pool)),
    recycledOpacity: Math.min(
      1,
      Math.max(0, (elapsed - routeEnd - mapTiming.pool) / mapTiming.pool),
    ),
    stages:
      elapsed < poolsEnd ? 0 : Math.min(4, 1 + Math.floor((elapsed - poolsEnd) / mapTiming.stage)),
    signalIndex,
    pulseStage,
    pulseNodes,
    pulseNode: pulseNodes[0],
    countedStages,
    dashboard: elapsed >= dashboardAt,
  };
}
