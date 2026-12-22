export const TABS = [
  { value: "overview", label: "Case Overview" },
  { value: "signals", label: "Signal Feed" },
  { value: "scenarios", label: "Scenario Tree" },
  { value: "backtest", label: "Timeline (retrospective)" },
] as const;

export type TabValue = (typeof TABS)[number]["value"];

/** Hash that opens the scripted presentation instead of the dashboard. */
export const DEMO_HASH = "#demo";

/** Tab for a URL hash; #dashboard opens the overview tab. */
export function tabFromHash(hash: string): TabValue | null {
  if (hash === "#dashboard") return "overview";
  if (hash === "#scenarios-logic") return "scenarios";
  return TABS.find((t) => `#${t.value}` === hash)?.value ?? null;
}

/** True when the hash should show the dashboard instead of the presentation. */
export function isDashboardHash(hash: string): boolean {
  return tabFromHash(hash) !== null;
}

export function tabTitle(tab: TabValue): string {
  const label = TABS.find((t) => t.value === tab)?.label ?? "Case Overview";
  return `${label} | EA-Corridor`;
}

export const STATUS_LABEL = { green: "Normal", yellow: "Elevated", red: "Critical" } as const;

/** Tab from the hash, else from ?tab= (used by shared Backtest links). */
export function tabFromLocation(hash: string, search: string): TabValue | null {
  return tabFromHash(hash) ?? tabFromHash(`#${new URLSearchParams(search).get("tab") ?? ""}`);
}

export function isDashboardLocation(hash: string, search: string): boolean {
  if (isDemoLocation(hash)) return false;
  if (tabFromLocation(hash, search) !== null) return true;
  const { kpi, node } = feedFiltersFromSearch(search);
  return kpi !== null || node !== null;
}

/** True when the hash should show the scripted presentation instead of the dashboard. */
export function isDemoLocation(hash: string): boolean {
  return hash === DEMO_HASH;
}

export function tabFromLocationOrOverview(hash: string, search: string): TabValue {
  const explicit = tabFromLocation(hash, search);
  if (explicit) return explicit;
  if (hash === "") {
    const { kpi, node } = feedFiltersFromSearch(search);
    if (kpi !== null || node !== null) return "signals";
  }
  return "overview";
}

export function feedFiltersFromSearch(search: string): {
  kpi: string | null;
  node: string | null;
} {
  const query = new URLSearchParams(search);
  return {
    kpi: query.get("kpi") || null,
    node: query.get("node") || null,
  };
}

export function searchWithFeedFilters(
  search: string,
  kpi: string | null,
  node: string | null,
): string {
  const query = new URLSearchParams(search);
  if (kpi) query.set("kpi", kpi);
  else query.delete("kpi");
  if (node) query.set("node", node);
  else query.delete("node");
  const value = query.toString();
  return value ? `?${value}` : "";
}

/** Keep unrelated parameters while isolating Signal Feed and Backtest query state per tab. */
export function searchForTab(search: string, tab: TabValue): string {
  const query = new URLSearchParams(search);
  if (tab === "backtest") {
    query.set("tab", "backtest");
    query.delete("kpi");
    query.delete("node");
  } else if (tab === "signals") {
    query.delete("tab");
    query.delete("from");
    query.delete("to");
    query.delete("bp");
  } else {
    query.delete("tab");
    query.delete("from");
    query.delete("to");
    query.delete("bp");
    query.delete("kpi");
    query.delete("node");
  }
  const value = query.toString();
  return value ? `?${value}` : "";
}

/**
 * Navigate a hash while preserving TanStack's history state and notifying the
 * existing hash/popstate listeners (native pushState emits neither event).
 * `notify: false` is for an in-place presentation transition whose shell must
 * remain mounted while the shareable URL changes.
 */
export function navigateToHash(
  hash: string,
  options: { replace?: boolean; search?: string; notify?: boolean } = {},
): void {
  if (typeof window === "undefined") return;
  const normalized = hash.startsWith("#") ? hash : `#${hash}`;
  const search = options.search ?? window.location.search;
  const method = options.replace ? "replaceState" : "pushState";
  window.history[method](
    window.history.state,
    "",
    `${window.location.pathname}${search}${normalized}`,
  );
  if (options.notify !== false) window.dispatchEvent(new Event("hashchange"));
}
