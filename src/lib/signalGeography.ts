import type { Signal } from "@/data/caseData";

export interface GeographicNode {
  id: string;
  stage: string;
  pools: string[];
}

type GeographicSignal = Pick<Signal, "node" | "geo_node_ids" | "pool_keys">;

const sameStage = (left: string, right: string) => left.toLowerCase() === right.toLowerCase();

/**
 * Match a marker only when the shared stage matches and any approved geographic
 * key also matches. Direct node IDs take precedence if a caller bypasses the
 * validator and supplies both key types.
 */
export function signalMatchesNode(signal: GeographicSignal, node: GeographicNode): boolean {
  if (!sameStage(signal.node, node.stage)) return false;
  if (signal.geo_node_ids?.length) return signal.geo_node_ids.includes(node.id);
  if (signal.pool_keys?.length) {
    return node.pools.some((pool) => signal.pool_keys!.includes(pool));
  }
  return true;
}

/**
 * Match a stage summary with the same rules as markers. A registry is required
 * to resolve direct IDs and pool keys; unknown references do not silently fall
 * back to a broader stage match.
 */
export function signalMatchesStage(
  signal: GeographicSignal,
  stage: string,
  nodes: readonly GeographicNode[],
): boolean {
  if (!sameStage(signal.node, stage)) return false;
  if (signal.geo_node_ids?.length) {
    return signal.geo_node_ids.some((id) => {
      const node = nodes.find((candidate) => candidate.id === id);
      return node ? sameStage(node.stage, stage) : false;
    });
  }
  if (signal.pool_keys?.length) {
    return nodes.some(
      (node) =>
        sameStage(node.stage, stage) && node.pools.some((pool) => signal.pool_keys!.includes(pool)),
    );
  }
  return true;
}
