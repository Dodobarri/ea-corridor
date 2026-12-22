import type { Signal } from "@/data/caseData";
import {
  breakingPoints,
  priceSeries,
  regimes,
  signalById,
  type BreakingPoint,
} from "@/data/backtest";

export const DAY = 86_400_000;
export const toMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export function isStrictIsoDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
export const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const daysBetween = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / DAY);

/** Select events in an inclusive time window and return them in ascending date order. */
export function eventsInWindow<T>(
  list: T[],
  dateOf: (event: T) => string,
  domain: readonly [number, number],
): T[] {
  const [from, to] = domain;
  return list
    .filter((event) => {
      const time = toMs(dateOf(event));
      return time >= from && time <= to;
    })
    .sort((a, b) => {
      const dateOrder = dateOf(a).localeCompare(dateOf(b));
      if (dateOrder !== 0) return dateOrder;
      const aId = (a as T & { id?: string }).id ?? "";
      const bId = (b as T & { id?: string }).id ?? "";
      return aId.localeCompare(bId);
    });
}

/** Apply a display cap without mutating the source list, preserving the omitted count. */
export function capEvents<T>(list: T[], cap: number): { items: T[]; omitted: number } {
  const items = list.slice(0, Math.max(0, Math.floor(cap)));
  return { items, omitted: list.length - items.length };
}

export const TIMELINE_EVENT_CAP = 20;

/** Select, order, and cap events for the displayed window in one browser-safe helper. */
export function selectEventsInWindow<T>(
  list: T[],
  dateOf: (event: T) => string,
  domain: readonly [number, number],
  cap = TIMELINE_EVENT_CAP,
): { items: T[]; omitted: number } {
  return capEvents(eventsInWindow(list, dateOf, domain), cap);
}

/** Whether a breaking-point label has enough room in the displayed timeline. */
export function shouldShowEventLabel(label: string, visibleDays: number, room: number): boolean {
  return visibleDays < 200 && room > 40 + label.length * 6.5;
}

export type PriceReading =
  { value: number; kind: "quoted" | "est" } | { value: null; kind: "outside" };

export function priceAt(ms: number): PriceReading {
  // Price points are date-only observations; time of day must not change their kind.
  const day = Math.floor(ms / DAY) * DAY;
  const pts = priceSeries.map((p) => ({ t: toMs(p.date), v: p.value }));
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    if (day === p.t) return { value: p.v, kind: "quoted" };
    const n = pts[i + 1];
    if (n && day > p.t && day < n.t)
      return {
        value: Math.round(p.v + ((day - p.t) / (n.t - p.t)) * (n.v - p.v)),
        kind: "est",
      };
  }
  return { value: null, kind: "outside" };
}

export function regimeAt(ms: number): string | null {
  return (
    regimes.find((r, index) => {
      const from = toMs(r.from);
      const to = toMs(r.to);
      return ms >= from && (ms < to || (index === regimes.length - 1 && ms === to));
    })?.label ?? null
  );
}

export type SignalFilter = "all" | "high" | "riskup";
export function filterBacktestSignals(list: Signal[], f: SignalFilter): Signal[] {
  if (f === "high") return list.filter((s) => s.confidence === "High");
  if (f === "riskup") return list.filter((s) => s.direction === "Risk-up");
  return list;
}

export function signalsNear(list: Signal[], ms: number, days = 3): Signal[] {
  return eventsInWindow(list, (s) => s.date, [ms - days * DAY, ms + days * DAY]);
}

/** Signals in [date - days, date). */
export function windowBefore(list: Signal[], date: string, days: number): Signal[] {
  const end = toMs(date);
  return list.filter((s) => {
    const t = toMs(s.date);
    return t < end && t >= end - days * DAY;
  });
}

export function priceChangePct(date: string, days = 90): number | null {
  const a = priceAt(toMs(date)).value;
  const b = priceAt(toMs(date) + days * DAY).value;
  if (a === null || b === null) return null;
  return Math.round(((b - a) / a) * 1000) / 10;
}

const breakingPointSignalIds = new Set(breakingPoints.map((bp) => bp.signalId));
const byDateThenId = (a: Signal, b: Signal) =>
  a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
const isEligiblePriorWarning = (s: Signal) => !breakingPointSignalIds.has(s.id);

export function breakingPointStats(bp: BreakingPoint, list: Signal[]) {
  const event = signalById(bp.signalId, list) ?? signalById(bp.signalId);
  const kpi = event?.kpi_impacted;
  const w = windowBefore(list, bp.date, 30).filter(
    (s) => s.direction === "Risk-up" && s.kpi_impacted === kpi && isEligiblePriorWarning(s),
  );
  const high = w.filter((s) => s.confidence === "High");
  return {
    signal: event,
    riskUp: w.length,
    highRiskUp: high.length,
    price: priceAt(toMs(bp.date)).value,
    change90: priceChangePct(bp.date),
    warnings: capEvents(
      [...high].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)),
      3,
    ).items,
  };
}

/** Last breaking point on or before the cursor. */
export function lastBreakingPointBefore(ms: number): BreakingPoint | null {
  return [...breakingPoints].reverse().find((b) => toMs(b.date) <= ms) ?? null;
}

export interface LeadRow {
  id: string;
  kind: "breaking";
  label: string;
  date: string;
  kpi: string;
  firstWarning: Signal | null;
  leadDays: number | null;
  change90: number | null;
}

/**
 * Exploratory retrospective association, not a validated forecasting metric.
 * The displayed signal and lead time always come from the same eligible signal.
 */
export function leadTime(
  list: Signal[],
  date: string,
  kpi: string,
): { firstWarning: Signal | null; leadDays: number | null } {
  const firstWarning =
    windowBefore(list, date, 60)
      .filter(
        (s) =>
          s.kpi_impacted === kpi &&
          s.direction === "Risk-up" &&
          s.confidence === "High" &&
          isEligiblePriorWarning(s),
      )
      .sort(byDateThenId)[0] ?? null;
  return {
    firstWarning,
    leadDays: firstWarning ? daysBetween(firstWarning.date, date) : null,
  };
}

export function leadRows(list: Signal[]): LeadRow[] {
  return breakingPoints
    .map((bp, i) => {
      const event = signalById(bp.signalId, list) ?? signalById(bp.signalId);
      const kpi = event?.kpi_impacted ?? "";
      return {
        id: bp.id,
        kind: "breaking" as const,
        label: `${i + 1}. ${bp.shortLabel}`,
        date: bp.date,
        kpi,
        ...leadTime(list, bp.date, kpi),
        change90: priceChangePct(bp.date),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : Math.round((s[m - 1]! + s[m]!) / 2);
}

export function leadSummary(rows: LeadRow[]): string {
  const bp = rows.filter((r) => r.kind === "breaking");
  const hits = bp.map((r) => r.leadDays).filter((d): d is number => d !== null);
  const definition =
    "an eligible same-KPI, high-confidence Risk-up signal in the prior 60 days (signals designated as breaking points excluded)";
  if (hits.length === 0)
    return `Exploratory retrospective association: none of the ${bp.length} breaking points has ${definition}. Not out-of-sample validation or predictive evidence.`;
  return `Exploratory retrospective association: ${hits.length} of ${bp.length} breaking points have ${definition}; median ${median(hits)} days before. Not out-of-sample validation or predictive evidence.`;
}

/** Base-rate context using the same KPI and exclusion rules as leadTime. */
export function signalNoiseCheck(list: Signal[]): {
  totalHighRiskUp: number;
  inWindow: number;
  outsideWindow: number;
} {
  const highRiskUp = list.filter(
    (s) => s.confidence === "High" && s.direction === "Risk-up" && isEligiblePriorWarning(s),
  );
  const inWindow = highRiskUp.filter((s) => {
    const t = toMs(s.date);
    return breakingPoints.some((bp) => {
      const event = signalById(bp.signalId, list) ?? signalById(bp.signalId);
      const end = toMs(bp.date);
      return event?.kpi_impacted === s.kpi_impacted && t < end && t >= end - 60 * DAY;
    });
  }).length;
  return {
    totalHighRiskUp: highRiskUp.length,
    inWindow,
    outsideWindow: highRiskUp.length - inWindow,
  };
}

/** Parse ?from=&to=&bp= (bp is 1-based). */
export function parseView(search: string): {
  from: string | null;
  to: string | null;
  bp: number | null;
} {
  const q = new URLSearchParams(search);
  const ok = (v: string | null) => (isStrictIsoDate(v) ? v : null);
  const bpRaw = Number(q.get("bp"));
  const from = ok(q.get("from"));
  const to = ok(q.get("to"));
  return {
    from: from && to && from < to ? from : null,
    to: from && to && from < to ? to : null,
    bp: Number.isInteger(bpRaw) && bpRaw >= 1 && bpRaw <= breakingPoints.length ? bpRaw : null,
  };
}

export function viewSearch(
  from: string,
  to: string,
  bp: number | null,
  currentSearch = "",
): string {
  const q = new URLSearchParams(currentSearch);
  q.set("tab", "backtest");
  q.set("from", from);
  q.set("to", to);
  if (bp === null) q.delete("bp");
  else q.set("bp", String(bp));
  return `?${q.toString()}`;
}
