import type { Signal } from "@/data/caseData";
import { signalMatchesStage, type GeographicNode } from "./signalGeography";

export function filterMapSignals(list: Signal[], direction: string, confidence: string) {
  return list.filter(
    (signal) =>
      (direction === "all" || signal.direction === direction) &&
      (confidence === "all" || signal.confidence === confidence),
  );
}

export function splitKpiValue(value: string) {
  const index = value.search(/[;.]/);
  return index < 0
    ? { headline: value, remainder: "" }
    : { headline: value.slice(0, index).trim(), remainder: value.slice(index + 1).trim() };
}

export function stageSignals(list: Signal[], stage: string, nodes: readonly GeographicNode[] = []) {
  return list.filter((signal) => signalMatchesStage(signal, stage, nodes));
}

export function signalTone(list: Signal[]) {
  return list.some((signal) => signal.direction.toLowerCase() === "risk-up") ? "red" : "green";
}

export function stageSummary(list: Signal[], stage: string, nodes: readonly GeographicNode[] = []) {
  const matches = stageSignals(list, stage, nodes);
  return {
    count: matches.length,
    tone: signalTone(matches),
  } as const;
}

export function stageRiskUpCount(
  list: Signal[],
  stage: string,
  nodes: readonly GeographicNode[] = [],
) {
  return stageSignals(list, stage, nodes).filter(
    (signal) => signal.direction.toLowerCase() === "risk-up",
  ).length;
}
