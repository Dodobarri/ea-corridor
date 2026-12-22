import { describe, expect, it } from "vitest";
import { signals, type Signal } from "@/data/caseData";
import { breakingPoints, signalById, signalId } from "@/data/backtest";
import {
  breakingPointStats,
  capEvents,
  eventsInWindow,
  leadRows,
  leadSummary,
  leadTime,
  median,
  parseView,
  priceAt,
  regimeAt,
  shouldShowEventLabel,
  selectEventsInWindow,
  TIMELINE_EVENT_CAP,
  signalNoiseCheck,
  signalsNear,
  toMs,
  viewSearch,
  windowBefore,
} from "./backtestModel";

const makeSignal = (id: string, date: string, overrides: Partial<Signal> = {}): Signal => ({
  id,
  date,
  title: id,
  family: "Political",
  channel: "Policy/Quota",
  node: "Mine",
  kpi_impacted: "Quota Compliance Risk",
  direction: "Risk-up",
  source_publisher: "Test",
  source_url: "https://example.com",
  confidence: "High",
  ...overrides,
});

describe("backtest data", () => {
  it("links every breaking point to a signal on the same date", () => {
    for (const bp of breakingPoints) expect(signalById(bp.signalId)?.date).toBe(bp.date);
  });
  it("keeps ids unique and stable when signals are copied or reordered", () => {
    expect(new Set(signals.map((s) => s.id)).size).toBe(signals.length);
    const copy = { ...signals[0]! };
    expect(signalId(copy)).toBe(copy.id);
    const reordered = [...signals].reverse().map((signal) => ({ ...signal }));
    for (const bp of breakingPoints) {
      const expected = reordered.find((signal) => signal.id === bp.signalId);
      expect(signalById(bp.signalId, reordered)).toBe(expected);
      expect(signalById(bp.signalId, reordered)?.date).toBe(bp.date);
    }
  });
});

describe("timeline event selection", () => {
  it("includes both window boundaries, excludes outside events, and sorts by date", () => {
    const events = [
      { date: "2025-01-03", label: "later" },
      { date: "2025-01-01", label: "first" },
      { date: "2025-01-02", label: "boundary" },
      { date: "2024-12-31", label: "outside" },
    ];
    const domain: [number, number] = [toMs("2025-01-01"), toMs("2025-01-02")];
    expect(
      eventsInWindow(events, (event) => event.date, domain).map((event) => event.label),
    ).toEqual(["first", "boundary"]);
  });

  it("uses stable IDs to order events sharing a date", () => {
    const events = [makeSignal("sig-002", "2025-01-01"), makeSignal("sig-001", "2025-01-01")];
    expect(
      eventsInWindow(events, (event) => event.date, [toMs("2025-01-01"), toMs("2025-01-01")]).map(
        (event) => event.id,
      ),
    ).toEqual(["sig-001", "sig-002"]);
  });

  it("selects ordered window events and applies the display cap in one helper", () => {
    const events = Array.from({ length: 25 }, (_, index) => ({
      id: `sig-${String(index).padStart(3, "0")}`,
      date: `2025-01-${String((index % 20) + 1).padStart(2, "0")}`,
    })).reverse();
    const domain: [number, number] = [toMs("2025-01-01"), toMs("2025-01-20")];

    const selected = selectEventsInWindow(events, (event) => event.date, domain);
    expect(TIMELINE_EVENT_CAP).toBe(20);
    expect(selected.items).toHaveLength(20);
    expect(selected.omitted).toBe(5);
    expect(selected.items.map((event) => event.id)).toEqual(
      [...selected.items]
        .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
        .map((event) => event.id),
    );
    expect(events).toHaveLength(25);
  });

  it("caps items and reports omitted events without mutating the input", () => {
    const events = [1, 2, 3, 4];
    expect(capEvents(events, 2)).toEqual({ items: [1, 2], omitted: 2 });
    expect(capEvents(events, 10)).toEqual({ items: events, omitted: 0 });
    expect(capEvents(events, 0)).toEqual({ items: [], omitted: 4 });
    expect(events).toEqual([1, 2, 3, 4]);
  });

  it("uses inclusive near-signal boundaries and ascending date order", () => {
    const cursor = toMs("2025-01-10");
    const list = [
      makeSignal("later", "2025-01-11"),
      makeSignal("first", "2025-01-07"),
      makeSignal("outside", "2025-01-06"),
      makeSignal("cursor", "2025-01-10"),
    ];
    expect(signalsNear(list, cursor, 3).map((s) => s.id)).toEqual(["first", "cursor", "later"]);
  });

  it("includes the lower lookback boundary and excludes the event date", () => {
    const list = [
      makeSignal("outside", "2024-12-31"),
      makeSignal("lower", "2025-01-01"),
      makeSignal("inside", "2025-01-02"),
      makeSignal("event", "2025-01-03"),
    ];
    expect(windowBefore(list, "2025-01-03", 2).map((s) => s.id)).toEqual(["lower", "inside"]);
  });

  it("caps prior signals to the three newest high-confidence risk-up signals", () => {
    const bp = breakingPoints[0]!;
    const list = [
      makeSignal("old", "2025-01-01"),
      makeSignal("first", "2025-02-01"),
      makeSignal("second", "2025-02-05"),
      makeSignal("third", "2025-02-10"),
      makeSignal("fourth", "2025-02-15"),
      makeSignal("medium", "2025-02-16", { confidence: "Medium" }),
      makeSignal("down", "2025-02-17", { direction: "Risk-down" }),
      makeSignal("event", bp.date),
    ];
    const stats = breakingPointStats(bp, list);
    expect(stats.warnings.map((s) => s.id)).toEqual(["fourth", "third", "second"]);
    expect(stats.highRiskUp).toBe(4);
    expect(stats.riskUp).toBe(5);
  });

  it("holds label visibility at the zoom and room thresholds", () => {
    expect(shouldShowEventLabel("Quota", 199, 100)).toBe(true);
    expect(shouldShowEventLabel("Quota", 200, 100)).toBe(false);
    expect(shouldShowEventLabel("Quota", 199, 40 + "Quota".length * 6.5)).toBe(false);
  });
});

describe("price and regime", () => {
  it("returns quoted points, interpolates between them and nothing outside", () => {
    expect(priceAt(toMs("2025-01-15"))).toEqual({ value: 24343, kind: "quoted" });
    expect(priceAt(toMs("2025-01-15") + 12 * 60 * 60 * 1000)).toEqual({
      value: 24343,
      kind: "quoted",
    });
    expect(priceAt(toMs("2025-12-30")).kind).toBe("est");
    expect(priceAt(toMs("2025-01-02"))).toEqual({ value: null, kind: "outside" });
  });
  it("names the regime at legal boundaries and the final endpoint", () => {
    expect(regimeAt(toMs("2025-03-01"))).toBe("Export suspension");
    expect(regimeAt(toMs("2025-10-15"))).toBe("Export suspension");
    expect(regimeAt(toMs("2025-10-16"))).toBe("Quota regime (from 16 Oct)");
    expect(regimeAt(toMs("2025-12-24"))).toBe("Quota exports (resumption announced)");
    expect(regimeAt(toMs("2026-02-05"))).toBe("Quota exports (resumption announced)");
  });
});

describe("lead time", () => {
  it("pairs the displayed warning and lead days from the same same-KPI signal", () => {
    const list = [
      makeSignal("other-kpi", "2025-01-01", { kpi_impacted: "Corridor Exposure Index" }),
      makeSignal("same-kpi", "2025-01-02"),
      makeSignal("later-same-kpi", "2025-01-03"),
    ];
    const r = leadTime(list, "2025-02-22", "Quota Compliance Risk");
    expect(r.firstWarning?.id).toBe("same-kpi");
    expect(r.leadDays).toBe(Math.round((toMs("2025-02-22") - toMs("2025-01-02")) / 86_400_000));
  });

  it("excludes breaking-point signals and reports the resulting exploratory summary", () => {
    const rows = leadRows(signals);
    expect(rows).toHaveLength(6);
    const bp2 = rows.find((r) => r.id === "bp-2");
    const bp4 = rows.find((r) => r.id === "bp-4");
    expect(bp2?.firstWarning?.id).toBe("sig-017");
    expect(bp2?.leadDays).toBe(52);
    expect(bp4?.firstWarning).toBeNull();
    expect(bp4?.leadDays).toBeNull();
    expect(leadSummary(rows)).toContain("2 of 6");
    expect(leadSummary(rows)).toContain("median 54 days");
    expect(leadSummary(rows)).toContain("same-KPI");
    expect(leadSummary(rows)).toContain("breaking points excluded");
    expect(leadSummary(rows)).toContain("Not out-of-sample validation or predictive evidence");
  });

  it("takes the median", () => {
    expect(median([5, 23, 40])).toBe(23);
    expect(median([52, 56])).toBe(54);
    expect(median([])).toBeNull();
  });

  it("uses the same eligibility rules for base-rate context", () => {
    const stats = signalNoiseCheck(signals);
    const breakingPointIds = new Set(breakingPoints.map((bp) => bp.signalId));
    const eligible = signals.filter(
      (s) => s.confidence === "High" && s.direction === "Risk-up" && !breakingPointIds.has(s.id),
    );
    expect(stats.totalHighRiskUp).toBe(eligible.length);
    expect(stats.inWindow + stats.outsideWindow).toBe(stats.totalHighRiskUp);
    expect(stats.totalHighRiskUp).toBeGreaterThan(0);
  });
});

describe("view in the URL", () => {
  it("round-trips the range and breaking point", () => {
    const s = viewSearch("2025-09-01", "2025-11-15", 3);
    expect(s).toBe("?tab=backtest&from=2025-09-01&to=2025-11-15&bp=3");
    expect(parseView(s)).toEqual({ from: "2025-09-01", to: "2025-11-15", bp: 3 });
  });
  it("preserves feed and unrelated parameters when saving the timeline view", () => {
    const search = viewSearch("2025-09-01", "2025-11-15", null, "?kpi=Quota&foo=bar&bp=2");
    const query = new URLSearchParams(search);
    expect(query.get("tab")).toBe("backtest");
    expect(query.get("from")).toBe("2025-09-01");
    expect(query.get("to")).toBe("2025-11-15");
    expect(query.get("kpi")).toBe("Quota");
    expect(query.get("foo")).toBe("bar");
    expect(query.has("bp")).toBe(false);
  });

  it("ignores bad values and impossible calendar dates", () => {
    expect(parseView("?from=2025-11-15&to=2025-09-01&bp=9")).toEqual({
      from: null,
      to: null,
      bp: null,
    });
    expect(parseView("?from=2025-02-30&to=2025-03-15&bp=2")).toEqual({
      from: null,
      to: null,
      bp: 2,
    });
  });
});
