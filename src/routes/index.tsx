import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  STATUS_LABEL,
  TABS,
  feedFiltersFromSearch,
  navigateToHash,
  searchForTab,
  searchWithFeedFilters,
  tabFromHash,
  tabFromLocationOrOverview,
  tabTitle,
  type TabValue,
} from "@/lib/tabHash";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { splitKpiValue } from "@/lib/overviewPresentation";
import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GeoChainMap } from "@/components/GeoChainMap";
import { NodeChain } from "@/components/NodeChain";
import { kpis, signals, type Family, type KpiStatus } from "@/data/caseData";
import { currentStage, kpiTriggerText } from "@/data/scenarios";
import { openEvidenceConflictCount } from "@/lib/evidenceFlags";
import { useWalkthrough } from "@/components/WalkthroughProvider";

const SignalFeed = lazy(() =>
  import("@/components/SignalFeed").then((m) => ({ default: m.SignalFeed })),
);
const ScenarioTree = lazy(() =>
  import("@/components/ScenarioTree").then((m) => ({ default: m.ScenarioTree })),
);
const Backtest = lazy(() => import("@/components/Backtest").then((m) => ({ default: m.Backtest })));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Case Overview | EA-Corridor" },
      {
        name: "description",
        content:
          "Frozen illustrative cobalt case: 92 source-linked signals, six analyst-assigned KPIs, a four-stage scenario ladder and a retrospective price timeline. AI-assisted corpus; not operational, predictive, or validated.",
      },
      { property: "og:title", content: "EA-Corridor: Cobalt under the DRC quota regime" },
      {
        property: "og:description",
        content:
          "Frozen, source-linked cobalt case with analyst-assigned KPIs, scenario options and a retrospective timeline. Not live or predictive.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "EA-Corridor" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "EA-Corridor: Cobalt under the DRC quota regime" },
      {
        name: "twitter:description",
        content:
          "Frozen, source-linked cobalt case with analyst-assigned KPIs, scenario options and a retrospective timeline. Not live or predictive.",
      },
    ],
  }),
  component: Index,
});

const statusClass: Record<KpiStatus, string> = {
  green: "border border-status-green bg-transparent",
  yellow: "bg-status-yellow",
  red: "bg-status-red outline outline-2 outline-offset-2 outline-status-red",
};

/** Status marker: shape channel (outline / fill / fill + offset outline), never hue alone.
 *  Decorative only — the adjacent text label carries the meaning. */
function StatusDot({ status }: { status: KpiStatus }) {
  return (
    <span aria-hidden="true" className={`inline-block h-3 w-3 shrink-0 ${statusClass[status]}`} />
  );
}

function TabFallback() {
  return (
    <div className="min-h-[320px] border border-border bg-card/50 p-6 text-sm text-muted-foreground">
      Loading view…
    </div>
  );
}

function Index() {
  const { completeAction } = useWalkthrough();
  const [tab, setTabState] = useState<TabValue>("overview");
  const [kpiFilter, setKpiFilter] = useState<string | null>(null);
  const [nodeFilter, setNodeFilter] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [mapPool, setMapPool] = useState("DRC hydroxide");
  // Lifted strictly for SignalFeed persistence across tab switches; never passed to GeoChainMap.
  const [feedFamilies, setFeedFamilies] = useState<Family[]>([]);
  const [feedDirection, setFeedDirection] = useState("all");
  const [feedConfidence, setFeedConfidence] = useState("all");
  const [feedQuery, setFeedQuery] = useState("");
  const firedStage = currentStage();
  const criticalKpis = kpis.filter((k) => k.status === "red");
  const openConflicts = openEvidenceConflictCount();
  const criticalNames = criticalKpis.map((k) => k.name);
  const criticalSummary =
    criticalNames.length === 0
      ? "No KPIs are currently Critical."
      : `${criticalNames.join(criticalNames.length === 2 ? " and " : ", ")} ${criticalNames.length === 1 ? "is" : "are"} Critical.`;
  const setTab = (v: TabValue, filters?: { kpi: string | null; node: string | null }) => {
    const nextKpi = filters ? filters.kpi : kpiFilter;
    const nextNode = filters ? filters.node : nodeFilter;
    setTabState(v);
    if (filters) {
      setKpiFilter(filters.kpi);
      setNodeFilter(filters.node);
    }
    if (!filters && v === "overview" && window.location.hash === "#dashboard") return;
    if (!filters && tabFromHash(window.location.hash) === v) return;
    const baseSearch = searchForTab(window.location.search, v);
    const search =
      v === "signals" ? searchWithFeedFilters(baseSearch, nextKpi, nextNode) : baseSearch;
    navigateToHash(v, { search });
  };
  useEffect(() => {
    const sync = () => {
      setTabState(tabFromLocationOrOverview(window.location.hash, window.location.search));
      const filters = feedFiltersFromSearch(window.location.search);
      setKpiFilter(filters.kpi);
      setNodeFilter(filters.node);
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  useEffect(() => {
    document.title = tabTitle(tab);
    listRef.current
      ?.querySelector<HTMLElement>('[data-state="active"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [tab]);
  const onTabChange = (v: string) => {
    setTab(v as TabValue);
  };
  const updateFilters = (kpi: string | null, node: string | null) => {
    setKpiFilter(kpi);
    setNodeFilter(node);
    const currentTab = tabFromLocationOrOverview(window.location.hash, window.location.search);
    navigateToHash(currentTab, {
      search: searchWithFeedFilters(window.location.search, kpi, node),
      replace: true,
    });
  };
  const openKpi = (name: string) => {
    completeAction("kpi-drilldown");
    setTab("signals", { kpi: name, node: null });
  };
  const openNode = (name: string) => {
    completeAction("kpi-drilldown");
    setTab("signals", { kpi: null, node: name });
  };
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-[1200px] overflow-x-clip px-5 py-10 lg:px-12"
    >
      <Tabs value={tab} onValueChange={onTabChange}>
        <div ref={listRef} className="mb-8 max-w-full overflow-x-auto border-b border-border">
          <TabsList className="w-max border-b-0">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="overview">
          <div className="grid gap-6 border-b border-border pb-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <h1 className="max-w-[26ch] font-display text-[clamp(1.85rem,3.4vw,2.65rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
                Cobalt supply chain under DRC quota regime
              </h1>
              <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
                Sourcing review for the 96,600 t 2026 ARECOMS export quota (87,000 t base plus 9,600
                t strategic reserve).
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-4 text-xs sm:grid-cols-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div>
                <dt className="text-muted-foreground">Corpus</dt>
                <dd className="mt-0.5 font-mono tabular-nums text-foreground">
                  {signals.length} signals
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Indicators</dt>
                <dd className="mt-0.5 font-mono tabular-nums text-foreground">
                  {kpis.length} KPIs
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Data as of</dt>
                <dd className="mt-0.5 font-mono tabular-nums text-foreground">29 Jan 2026</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Mode</dt>
                <dd className="mt-0.5 text-foreground">Snapshot</dd>
              </div>
            </dl>
          </div>
          <section
            aria-labelledby="analyst-brief-heading"
            data-tour="analyst-brief"
            className="mt-6"
          >
            <h2 id="analyst-brief-heading" className="sr-only">
              Analyst Brief
            </h2>
            <div className="grid gap-px border border-border bg-border md:grid-cols-3">
              <article className="flex flex-col justify-between bg-card p-4">
                <div>
                  <p className="font-mono text-xs text-lift">Current posture</p>
                  <p className="mt-1.5 text-sm font-semibold text-foreground">
                    {firedStage ? firedStage.name : "Not evaluated — review required"}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {firedStage
                      ? `${firedStage.posture}. ${firedStage.condition}`
                      : "No scenario trigger has fired. Preserve spot and alternative-supplier options while reviewing Q4 allocation and corridor stability."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("scenarios")}
                  className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-medium text-lift underline-offset-4 hover:underline"
                >
                  Open Scenario Tree
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
              <article className="flex flex-col justify-between bg-card p-4">
                <div>
                  <p className="font-mono text-xs text-lift">Key evidence &amp; tensions</p>
                  <p className="mt-1.5 text-sm font-semibold text-foreground">
                    {criticalKpis.length} critical KPI{criticalKpis.length === 1 ? "" : "s"},{" "}
                    {openConflicts} open conflict{openConflicts === 1 ? "" : "s"}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {criticalSummary} Verify the cross-source tension between sig-072 and sig-091
                    and the Kalando/Mulondo naming conflict.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("signals")}
                  className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-medium text-lift underline-offset-4 hover:underline"
                >
                  Inspect Signal Feed
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
              <article className="flex flex-col justify-between bg-card p-4">
                <div>
                  <p className="font-mono text-xs text-lift">Next switching threshold</p>
                  <p className="mt-1.5 text-sm font-semibold text-foreground">
                    &lt; 80% payable or &gt; 7 d blockade
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    Tightening reviews trigger on payable pressure or stalled Indonesian MHP;
                    Escalation on a prolonged corridor blockade or renewed export suspension.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("backtest")}
                  className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-medium text-lift underline-offset-4 hover:underline"
                >
                  Open Timeline
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
            </div>
          </section>
          <GeoChainMap pool={mapPool} onPoolChange={setMapPool} onSelectNode={openNode} />
          <NodeChain onSelectNode={openNode} />
          <section aria-labelledby="kpis-heading" data-tour="kpis-section" className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2
                  id="kpis-heading"
                  className="font-display text-2xl tracking-[-0.015em] text-foreground"
                >
                  Analyst-assigned KPIs
                </h2>
                <p className="mt-1 max-w-[60ch] text-xs text-muted-foreground">
                  Analyst-assigned statuses as of 29 January 2026 — see Ontology &amp; Method for
                  scope.
                </p>
              </div>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>Status:</span>
                <span className="inline-flex items-center gap-1.5">
                  <StatusDot status="green" />
                  <span>Normal</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <StatusDot status="yellow" />
                  <span>Elevated</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <StatusDot status="red" />
                  <span>Critical</span>
                </span>
              </p>
            </div>
            <div className="mt-4 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {kpis.map((k) => {
                const { headline, remainder } = splitKpiValue(k.value);
                return (
                  <article
                    key={k.name}
                    className="flex flex-col justify-between bg-card p-5 transition-colors hover:bg-accent/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-medium text-card-foreground">{k.name}</h3>
                        <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                          <StatusDot status={k.status} />
                          <span>{STATUS_LABEL[k.status]}</span>
                        </span>
                      </div>
                      <p className="mt-3 text-lg font-semibold leading-snug text-foreground">
                        {headline}
                      </p>
                      {remainder && (
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {remainder}
                        </p>
                      )}
                    </div>
                    <div className="mt-5 flex items-end justify-between gap-3 border-t border-border/60 pt-3">
                      <p className="flex-1 text-xs leading-relaxed text-muted-foreground">
                        Trigger: {kpiTriggerText(k.name)}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        type="button"
                        onClick={() => openKpi(k.name)}
                        aria-label={`${k.name}. ${k.value}. Status: ${STATUS_LABEL[k.status]}. Trigger: ${kpiTriggerText(k.name)}. Show signals`}
                        className="h-auto shrink-0 gap-1 px-0 py-0 text-xs font-medium text-lift hover:bg-transparent hover:text-foreground hover:underline"
                      >
                        Show signals
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          <section
            aria-labelledby="case-file-heading"
            className="mt-10 border-t border-border py-5 text-sm text-muted-foreground"
          >
            <h2 id="case-file-heading" className="font-medium text-foreground">
              About this dossier
            </h2>
            <div className="mt-3 max-w-[65ch] space-y-2 text-xs leading-relaxed">
              <p>
                One ontology-inspired cobalt case file linking public-source events to value-chain
                stages, indicators and scenario options.
              </p>
              <p>
                Every signal stores a source link. Full provenance, classification methodology and
                unresolved source limitations are documented in Ontology &amp; Method.
              </p>
            </div>
          </section>
        </TabsContent>
        <TabsContent value="signals">
          <Suspense fallback={<TabFallback />}>
            <SignalFeed
              kpi={kpiFilter}
              node={nodeFilter}
              families={feedFamilies}
              direction={feedDirection}
              confidence={feedConfidence}
              query={feedQuery}
              onFamiliesChange={setFeedFamilies}
              onDirectionChange={setFeedDirection}
              onConfidenceChange={setFeedConfidence}
              onQueryChange={setFeedQuery}
              onClearKpi={() => updateFilters(null, nodeFilter)}
              onClearFilters={() => updateFilters(null, null)}
              onKpiChange={(value) => updateFilters(value, nodeFilter)}
              onNodeChange={(value) => updateFilters(kpiFilter, value)}
            />
          </Suspense>
        </TabsContent>
        <TabsContent value="scenarios">
          <Suspense fallback={<TabFallback />}>
            <ScenarioTree
              onOpenKpi={openKpi}
              onShowMap={(p) => {
                setMapPool(p);
                setTab("overview");
              }}
            />
          </Suspense>
        </TabsContent>
        <TabsContent value="backtest">
          <Suspense fallback={<TabFallback />}>
            <Backtest />
          </Suspense>
        </TabsContent>
      </Tabs>
    </main>
  );
}
