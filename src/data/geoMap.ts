import raw from "./geoMap.json";
import { validateGeoMap, validateSignalGeography } from "@/lib/frozenDataValidation";
import { signalMatchesNode } from "@/lib/signalGeography";
import { signals, type Signal } from "./caseData";

export interface GeoNode {
  id: string;
  label: string;
  stage: string;
  key: string;
  pools: string[];
  lat: number;
  lon: number;
}
export interface GeoLeg {
  from: string;
  to: string;
  mode: "land" | "sea";
}
export interface GeoRoute {
  pool: string;
  legs: GeoLeg[];
}
validateGeoMap(raw);
validateSignalGeography(signals, raw);
export const geoMap = raw as { nodes: GeoNode[]; routes: GeoRoute[] };

/**
 * Pool encoding (brand duotone): colour + dash pattern together, never hue alone.
 * Sea legs are drawn thinner than land legs (mode encoded by weight, not colour).
 */
export interface PoolStyle {
  color: string;
  dashArray?: string;
}
export const POOL_STYLES: Record<string, PoolStyle> = {
  "DRC hydroxide": { color: "var(--pool-drc)" },
  "Indonesian MHP": { color: "var(--pool-indonesia)", dashArray: "8 6" },
  "Recycled units": { color: "var(--pool-recycled)", dashArray: "2 6" },
};
export const MULTI_POOL_STYLE: PoolStyle = { color: "var(--brand-paper)", dashArray: "3 3" };

/** Shared stage matching with optional approved direct-node/pool narrowing. */
export function geoMatches(node: GeoNode, list: Signal[] = signals) {
  return list.filter((signal) => signalMatchesNode(signal, node));
}
