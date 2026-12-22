import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEMO_HASH,
  feedFiltersFromSearch,
  isDashboardHash,
  isDashboardLocation,
  isDemoLocation,
  navigateToHash,
  searchForTab,
  searchWithFeedFilters,
  STATUS_LABEL,
  tabFromHash,
  tabFromLocationOrOverview,
  tabTitle,
} from "./tabHash";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("tab hash", () => {
  it("maps each tab hash to its tab", () => {
    expect(tabFromHash("#overview")).toBe("overview");
    expect(tabFromHash("#signals")).toBe("signals");
    expect(tabFromHash("#scenarios")).toBe("scenarios");
    expect(tabFromHash("#backtest")).toBe("backtest");
    expect(tabFromHash("#scenarios-logic")).toBe("scenarios");
  });
  it("opens the overview for #dashboard and ignores unknown hashes", () => {
    expect(tabFromHash("#dashboard")).toBe("overview");
    expect(tabFromHash("#Signals")).toBeNull();
    expect(isDashboardHash("")).toBe(false);
    expect(isDashboardHash("#analyst-window")).toBe(false);
    expect(isDashboardHash("#backtest")).toBe(true);
  });
  it("builds the per-tab page title", () => {
    expect(tabTitle("scenarios")).toBe("Scenario Tree | EA-Corridor");
    expect(tabTitle("backtest")).toBe("Timeline (retrospective) | EA-Corridor");
  });
  it("labels status colours", () => {
    expect(STATUS_LABEL).toEqual({ green: "Normal", yellow: "Elevated", red: "Critical" });
  });
  it("shows the presentation only for #demo", () => {
    expect(DEMO_HASH).toBe("#demo");
    expect(isDemoLocation("#demo")).toBe(true);
    expect(isDemoLocation("")).toBe(false);
    expect(isDemoLocation("#dashboard")).toBe(false);
    expect(isDemoLocation("#Demo")).toBe(false);
  });

  it("treats explicit dashboard hashes and query params as dashboard locations", () => {
    expect(isDashboardLocation("", "")).toBe(false);
    expect(isDashboardLocation("#demo", "")).toBe(false);
    expect(isDashboardLocation("#demo", "?kpi=Quota")).toBe(false);
    expect(isDashboardLocation("#overview", "")).toBe(true);
    expect(isDashboardLocation("#dashboard", "")).toBe(true);
    expect(isDashboardLocation("", "?tab=backtest")).toBe(true);
    expect(isDashboardLocation("", "?kpi=Quota")).toBe(true);
    expect(isDashboardLocation("", "?node=Mine")).toBe(true);
    expect(tabFromLocationOrOverview("", "")).toBe("overview");
    expect(tabFromLocationOrOverview("#demo", "")).toBe("overview");
    expect(tabFromLocationOrOverview("", "?kpi=Quota")).toBe("signals");
    expect(tabFromLocationOrOverview("", "?node=Mine")).toBe("signals");
    expect(tabFromLocationOrOverview("#signals", "")).toBe("signals");
  });

  it("round-trips feed filters and preserves unrelated parameters", () => {
    const search = searchWithFeedFilters("?tab=backtest&foo=bar", "Quota Compliance Risk", "Mine");
    expect(feedFiltersFromSearch(search)).toEqual({
      kpi: "Quota Compliance Risk",
      node: "Mine",
    });
    expect(new URLSearchParams(search).get("foo")).toBe("bar");
    expect(feedFiltersFromSearch(searchWithFeedFilters(search, null, null))).toEqual({
      kpi: null,
      node: null,
    });
  });

  it("removes tab-specific parameters when switching tabs", () => {
    const signalSearch = searchForTab(
      "?tab=backtest&from=2025-01-01&to=2025-02-01&bp=2&kpi=Quota&node=Mine",
      "signals",
    );
    const signalQuery = new URLSearchParams(signalSearch);
    expect(signalQuery.has("tab")).toBe(false);
    expect(signalQuery.has("from")).toBe(false);
    expect(signalQuery.has("to")).toBe(false);
    expect(signalQuery.has("bp")).toBe(false);
    expect(signalQuery.get("kpi")).toBe("Quota");
    expect(signalQuery.get("node")).toBe("Mine");

    const overviewSearch = searchForTab("?kpi=Quota&node=Mine&from=2025-01-01&foo=bar", "overview");
    const overviewQuery = new URLSearchParams(overviewSearch);
    expect(overviewQuery.has("kpi")).toBe(false);
    expect(overviewQuery.has("node")).toBe(false);
    expect(overviewQuery.has("from")).toBe(false);
    expect(overviewQuery.get("foo")).toBe("bar");

    const backtestSearch = searchForTab("?kpi=Quota&node=Mine", "backtest");
    const backtestQuery = new URLSearchParams(backtestSearch);
    expect(backtestQuery.get("tab")).toBe("backtest");
    expect(backtestQuery.has("kpi")).toBe(false);
    expect(backtestQuery.has("node")).toBe(false);
  });

  it("can change a transitional URL without notifying hash listeners", () => {
    window.history.replaceState({ key: "router-state" }, "", "/#demo");
    const listener = vi.fn();
    window.addEventListener("hashchange", listener);
    navigateToHash("overview", { replace: true, notify: false });
    window.removeEventListener("hashchange", listener);
    expect(window.location.hash).toBe("#overview");
    expect(window.history.state).toEqual({ key: "router-state" });
    expect(listener).not.toHaveBeenCalled();
  });

  it("preserves history state and notifies hash listeners", () => {
    window.history.replaceState({ key: "router-state" }, "", "/#overview");
    const listener = vi.fn();
    window.addEventListener("hashchange", listener);
    navigateToHash("signals", { search: "?kpi=Quota" });
    window.removeEventListener("hashchange", listener);
    expect(window.location.hash).toBe("#signals");
    expect(window.location.search).toBe("?kpi=Quota");
    expect(window.history.state).toEqual({ key: "router-state" });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
