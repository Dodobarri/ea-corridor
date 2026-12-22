const KNOWN_FLAGS: Record<string, readonly string[]> = {
  "sig-058": [
    "Place-name conflict: the KPI text says Kalando, this signal says Mulondo, and review notes also record Kalondo. Domain review is unresolved.",
  ],
  "sig-072": [
    "Cross-source tension with sig-091: a test-cargo report sits alongside a zero-Q4-export report. Domain review is unresolved.",
  ],
  "sig-091": [
    "Cross-source tension with sig-072: zero Q4 exports sits alongside a test-cargo report. Domain review is unresolved.",
  ],
};

const OPEN_CONFLICT_GROUPS: readonly (readonly string[])[] = [["sig-058"], ["sig-072", "sig-091"]];

/** Number of distinct unresolved evidence conflicts (grouped across cross-referenced signals). */
export function openEvidenceConflictCount(): number {
  return OPEN_CONFLICT_GROUPS.length;
}

/** Known review flags are deliberately unresolved and must not be presented as verified facts. */
export function evidenceFlagsFor(signalId: string): readonly string[] {
  return KNOWN_FLAGS[signalId] ?? [];
}
