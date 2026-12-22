import { signals, type Signal } from "./caseData";

export interface PricePoint {
  date: string;
  value: number;
  source: string;
  interpolated: boolean;
}

// TODO: replace with a weekly cobalt price series from a licensed source.
// These are only the quoted points from our own case signals; do not add intermediate values here.
export const priceSeries: PricePoint[] = [
  { date: "2025-01-15", value: 24343, source: "Metal price, Jan 2025", interpolated: false },
  { date: "2025-07-24", value: 34172, source: "European cobalt $15.50/lb", interpolated: false },
  { date: "2025-10-05", value: 42108, source: "Metal price during freeze", interpolated: false },
  { date: "2025-12-15", value: 53005, source: "Metal price, Dec 2025", interpolated: false },
  { date: "2026-01-28", value: 55577, source: "DRC reference price", interpolated: false },
];

export interface Regime {
  from: string;
  to: string;
  label: string;
}
export const regimes: Regime[] = [
  { from: "2025-01-01", to: "2025-02-22", label: "Exports open" },
  { from: "2025-02-22", to: "2025-10-16", label: "Export suspension" },
  { from: "2025-10-16", to: "2025-12-24", label: "Quota regime (from 16 Oct)" },
  { from: "2025-12-24", to: "2026-02-05", label: "Quota exports (resumption announced)" },
];

/** Stable signal id stored in the corpus, independent of array position or object identity. */
export const signalId = (s: Signal): string => s.id;
export const signalById = (id: string, list: Signal[] = signals): Signal | undefined =>
  list.find((s) => signalId(s) === id);

export interface BreakingPoint {
  id: string;
  date: string;
  shortLabel: string;
  signalId: string;
}
export const breakingPoints: BreakingPoint[] = [
  { id: "bp-1", date: "2025-02-22", shortLabel: "Export suspension", signalId: "sig-003" },
  { id: "bp-2", date: "2025-06-21", shortLabel: "Ban extended", signalId: "sig-027" },
  { id: "bp-3", date: "2025-09-20", shortLabel: "Quota announced", signalId: "sig-043" },
  { id: "bp-4", date: "2025-10-13", shortLabel: "Q4 quotas allocated", signalId: "sig-050" },
  { id: "bp-5", date: "2025-12-24", shortLabel: "Resumption announced", signalId: "sig-079" },
  { id: "bp-6", date: "2026-01-29", shortLabel: "Glencore zero Q4 exports", signalId: "sig-091" },
];

export const PERIOD = { from: "2025-01-01", to: "2026-02-05" } as const;

/** The chart reads every signal from the Signal Feed data. */
export const backtestSignals: Signal[] = signals;
