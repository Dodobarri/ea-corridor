import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { signals } from "@/data/caseData";
import { navigateToHash } from "@/lib/tabHash";
import { useWalkthrough } from "@/components/WalkthroughProvider";
import {
  currentStage,
  defaultSelectedStage,
  ladder,
  SIGNALS_AS_OF,
  type ScenarioModel,
  type ScenarioStatus,
} from "@/data/scenarios";
import {
  decideBy,
  scenarioEvidence,
  scenarioEvidenceKpis,
  sortActions,
  triggerProgress,
  triggerReadout,
} from "@/lib/scenarioDetail";

const STATUS: Record<ScenarioStatus, { label: string; className: string }> = {
  dormant: { label: "Dormant", className: "border border-border text-muted-foreground" },
  approaching: { label: "Approaching", className: "bg-status-yellow text-ink" },
  fired: {
    label: "Fired",
    className: "bg-status-red text-ink outline outline-2 outline-offset-2 outline-status-red",
  },
};

const POOL_FOR_MAP: Record<string, string> = {
  "DRC hydroxide": "DRC hydroxide",
  "DRC hydroxide via Kasumbalesa": "DRC hydroxide",
  "DRC hydroxide via Lobito rail": "DRC hydroxide",
  "Indonesian MHP": "Indonesian MHP",
  "Recycled units": "Recycled units",
};
/** Return every explicitly mapped destination; never silently choose a fallback pool. */
function mapPools(s: ScenarioModel): string[] {
  return [
    ...new Set(
      s.chainTo.map((c) => POOL_FOR_MAP[c.node]).filter((pool): pool is string => Boolean(pool)),
    ),
  ];
}

const stageName = (s: ScenarioModel) => s.stage[0]!.toUpperCase() + s.stage.slice(1);
const NotSetDash = () => (
  <span className="font-mono text-muted-foreground" aria-label="Not set in this prototype">
    —
  </span>
);

function StatusPill({ s }: { s: ScenarioModel }) {
  const st = STATUS[s.status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold ${st.className}`}
    >
      {st.label}
      {s.statusSince ? `, since ${s.statusSince}` : ""}
    </span>
  );
}

function Detail({
  s,
  onOpenKpi,
  onShowMap,
}: {
  s: ScenarioModel;
  onOpenKpi?: ((k: string) => void) | undefined;
  onShowMap?: ((p: string) => void) | undefined;
}) {
  const ev = scenarioEvidence(s, signals);
  const evidenceKpis = scenarioEvidenceKpis(s);
  const decide = decideBy(s, null);
  const pools = mapPools(s);
  const hasUnmappedDestination = s.chainTo.some((c) => !POOL_FOR_MAP[c.node]);
  return (
    <section className="mt-6 min-w-0 border border-border bg-card p-5 text-card-foreground sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-xl">{stageName(s)}</h3>
        <StatusPill s={s} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{s.name}</p>
      <div className="mt-3 max-w-[65ch] space-y-2">
        <p className="text-sm leading-relaxed text-foreground/90">{s.condition}</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Statuses and thresholds are analyst-assigned illustrations; trigger currentValue readings,
          owners, lead times and decide-by dates are unset. Allocation observations are labeled
          examples or reviewed observations, never live feeds.
        </p>
        {s.id === "tightening" && (
          <p className="border-l-2 border-border pl-3 text-xs leading-relaxed text-muted-foreground">
            Allocation evaluation requires matching period, metric, scope, values, sources, and
            evidence-review metadata. The Q4-2025 row is an illustrative expected-equals-observed
            example: the observed total has AI-assisted source inspection, while the expected side
            is a user-confirmed assumption. Analyst review is required and nothing fires
            automatically. Annual strategic reserve, tolerance, and owners are unassigned. The
            former 24,150 t illustration is retained only in historical documentation.
          </p>
        )}
      </div>

      <h4 className="mt-7 text-sm font-semibold text-foreground">Triggers</h4>
      {s.triggers.length === 0 && (
        <p className="mt-2 max-w-[65ch] text-sm text-muted-foreground">
          No trigger: this stage holds while none of the others fire.
        </p>
      )}
      {s.triggers.length > 1 && (
        <p className="mt-2 max-w-[65ch] text-xs text-muted-foreground">
          Trigger logic: ANY listed condition prompts analyst review, not automatic firing.
        </p>
      )}
      <ul className="mt-3 space-y-4">
        {s.triggers.map((t) => {
          const p = triggerProgress(t);
          const obs = t.allocationObservation;
          return (
            <li key={t.id} className="text-sm">
              <p className="max-w-[65ch] font-medium text-foreground">{t.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.metric}
                {t.operator && t.threshold !== null
                  ? ` ${t.operator} ${t.threshold.toLocaleString("en-GB")}${t.unit ? ` ${t.unit}` : ""}`
                  : ""}
                {t.window ? ` / ${t.window}` : ""}
              </p>
              {obs ? (
                <div className="mt-3 max-w-[68ch] border border-border bg-muted/40 p-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Expected base</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-foreground">
                        {obs.expected.tonnes !== null
                          ? `${obs.expected.tonnes.toLocaleString("en-GB")} t`
                          : "Unset"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {obs.expected.evidenceReview?.status === "user_confirmed_assumption"
                          ? "User-confirmed assumption"
                          : (obs.expected.evidenceReview?.method ?? "Unreviewed")}
                      </p>
                    </div>
                    <div className="sm:border-l sm:border-border sm:pl-3">
                      <p className="text-xs text-muted-foreground">Observed</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-foreground">
                        {obs.observed.tonnes !== null
                          ? `${obs.observed.tonnes.toLocaleString("en-GB")} t`
                          : "Unset"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {obs.observed.evidenceReview?.method ?? "Unreviewed"}
                        {obs.observed.sourceUrl && (
                          <>
                            {" — "}
                            <a
                              href={obs.observed.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Open source for observed allocation (new tab)"
                              className="text-lift underline underline-offset-2 hover:text-foreground"
                            >
                              Source
                            </a>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <p
                    role="status"
                    className="mt-3 border-l-2 border-lift pl-2.5 text-xs leading-relaxed text-foreground"
                  >
                    {triggerReadout(t)}
                  </p>
                </div>
              ) : p === null ? (
                <p className="mt-2 text-xs text-muted-foreground">{triggerReadout(t)}</p>
              ) : (
                <div className="mt-2 flex items-center gap-3">
                  <div
                    className="h-2 flex-1 bg-muted"
                    role="progressbar"
                    aria-label={`${t.metric} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(p * 100)}
                  >
                    <div className="h-full bg-lift" style={{ width: `${p * 100}%` }} />
                  </div>
                  <span className="shrink-0 font-mono text-xs">{triggerReadout(t)}</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <h4 className="mt-6 text-sm font-semibold text-foreground">Evidence</h4>
      {evidenceKpis.length > 0 ? (
        <div className="mt-2 space-y-2">
          <p className="text-sm">
            {ev.supporting} supporting, {ev.contradicting} contradicting signals across{" "}
            {evidenceKpis.length} trigger KPI{evidenceKpis.length === 1 ? "" : "s"}.
          </p>
          <div className="flex flex-wrap gap-2">
            {evidenceKpis.map((kpi) => (
              <button
                key={kpi}
                type="button"
                onClick={() => onOpenKpi?.(kpi)}
                aria-label={`Show signals for ${kpi}`}
                className="text-left text-xs text-lift underline underline-offset-2 hover:text-foreground"
              >
                {kpi}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Direction-tag counts are exploratory, not validated hypothesis scores; open a KPI to
            inspect its source links and classifications.
          </p>
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">No linked KPI.</p>
      )}

      <h4 className="mt-6 text-sm font-semibold text-foreground">Chain change</h4>
      {s.chainFrom.length === 0 && s.chainTo.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No change: keep the current chain.</p>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          {s.chainFrom.map((c) => (
            <span key={c.node} className="text-muted-foreground line-through">
              {c.node}
            </span>
          ))}
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sr-only">becomes</span>
          {s.chainTo.map((c) => (
            <span key={c.node} className="chip-neutral px-2 py-0.5 text-xs">
              {c.node} ({c.share === null ? "share unset" : `${c.share}%`})
            </span>
          ))}
          <div className="ml-auto flex flex-wrap gap-2">
            {pools.map((pool) => (
              <Button
                key={pool}
                size="sm"
                variant="outline"
                onClick={() => onShowMap?.(pool)}
                aria-label={`Show ${pool} on map`}
              >
                <MapPin aria-hidden="true" />
                Show {pool} on map
              </Button>
            ))}
          </div>
          {s.chainTo.some((c) => c.share === null) && (
            <p className="w-full max-w-[65ch] text-xs text-muted-foreground">
              Destination shares are not set in this prototype.
            </p>
          )}
          {(pools.length === 0 || hasUnmappedDestination) && (
            <p className="w-full max-w-[65ch] text-xs text-muted-foreground">
              {pools.length === 0
                ? "No destination has an explicit map pool; the map handoff is unavailable."
                : "Some destinations have no explicit map pool; only the labeled pools above are available."}
            </p>
          )}
        </div>
      )}

      <h4 className="mt-7 text-sm font-semibold text-foreground">Actions</h4>
      {s.actions.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Monitor the triggers above.</p>
      ) : (
        <div className="mt-2 max-w-full overflow-x-auto border border-border bg-card">
          <Table className="min-w-[560px]">
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead>Action</TableHead>
                <TableHead className="whitespace-nowrap">Type</TableHead>
                <TableHead className="whitespace-nowrap">Lead time</TableHead>
                <TableHead className="whitespace-nowrap">Reversible</TableHead>
                <TableHead className="whitespace-nowrap">Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortActions(s.actions).map((a) => (
                <TableRow key={a.label}>
                  <TableCell className="whitespace-normal">{a.label}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {a.kind === "no-regret" ? "No-regret option (not executed)" : "On trigger"}
                  </TableCell>
                  <TableCell>
                    {a.leadTimeWeeks === null ? <NotSetDash /> : `${a.leadTimeWeeks} wk`}
                  </TableCell>
                  <TableCell>{a.reversible === null ? <NotSetDash /> : a.reversible}</TableCell>
                  <TableCell>{a.owner === null ? <NotSetDash /> : a.owner}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {s.actions.some(
            (a) => a.leadTimeWeeks === null || a.reversible === null || a.owner === null,
          ) && (
            <p className="mt-2 max-w-[65ch] text-xs text-muted-foreground">
              Dashes (—) indicate fields not set in this prototype (lead time, reversibility, and
              owner).
            </p>
          )}
        </div>
      )}

      <p className="mt-6 border-t border-border pt-4 text-sm">
        {decide ? (
          <span className="font-semibold text-lift">
            Decide by {decide.date}
            {decide.estimated ? " (estimated)" : ""}
          </span>
        ) : (
          <span className="text-muted-foreground">
            Decide-by date not set: owner and switch lead times are unset in this prototype
          </span>
        )}
      </p>
    </section>
  );
}

function questionFor(t: ScenarioModel["triggers"][number]): string {
  if (t.operator && t.threshold !== null)
    return `${t.metric} ${t.operator} ${t.threshold.toLocaleString("en-GB")}${t.unit ? ` ${t.unit}` : ""}?`;
  return `${t.metric}?`;
}

const BRANCH: Record<ScenarioStatus, string> = {
  dormant: "border-border",
  approaching: "border-lift",
  fired: "border-paper",
};

function LogicTree({
  current,
  selectedId,
  onSelect,
}: {
  current: ScenarioModel | null;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const ends = ladder.filter((s) => s.id !== current?.id && s.triggers.length > 0);
  const MAX = 3;
  return (
    <div className="mt-6 min-w-0" role="group" aria-label="Decision logic">
      <div className="inline-block border-2 border-foreground bg-card px-4 py-2">
        <span className="font-mono text-xs text-muted-foreground">Now: </span>
        <span className="font-display">{current ? stageName(current) : "Not evaluated"}</span>
        {current && <span className="ml-2 text-xs text-muted-foreground">{current.posture}</span>}
      </div>
      <ul className="ml-4 mt-2 space-y-3 border-l border-border pl-4">
        {ends.map((s) => {
          const shown = s.triggers.slice(0, MAX);
          const more = s.triggers.length - shown.length;
          return (
            <li
              key={s.id}
              className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,16rem)] sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                {shown.map((t) => (
                  <div
                    key={t.id}
                    className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-l-4 bg-card px-3 py-2 text-sm ${BRANCH[s.status]}`}
                  >
                    <span>{questionFor(t)}</span>
                    <span className="text-xs text-muted-foreground">
                      Yes → {stageName(s)} ({s.posture})
                    </span>
                  </div>
                ))}
                {more > 0 && (
                  <div className="bg-card px-3 py-2 text-xs text-muted-foreground">
                    +{more} more
                  </div>
                )}
                {s.triggers.length > 1 && (
                  <p className="text-xs text-muted-foreground">Any one is enough</p>
                )}
              </div>
              <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />
              <button
                type="button"
                aria-pressed={selectedId === s.id}
                onClick={() => onSelect(s.id)}
                className={`min-w-0 border p-3 text-left text-card-foreground ${
                  selectedId === s.id
                    ? "border-lift bg-accent"
                    : "border-border bg-card hover:bg-accent"
                }`}
              >
                <span className="block font-display">{stageName(s)}</span>
                <span className="block text-xs">{s.posture}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {s.chainTo.map((c) => c.node).join(" + ") || "Keep current chain"}
                </span>
                <span className="mt-2 inline-block">
                  <StatusPill s={s} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">
        No → {current ? `stay at ${stageName(current)}` : "no current stage is assessed yet"}.
      </p>
    </div>
  );
}

export function ScenarioTree({
  onOpenKpi,
  onShowMap,
}: {
  onOpenKpi?: (kpi: string) => void;
  onShowMap?: (pool: string) => void;
}) {
  const { completeAction } = useWalkthrough();
  const current = currentStage();
  const [selectedId, setSelectedId] = useState(defaultSelectedStage().id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [logic, setLogic] = useState(false);
  const selectStage = (id: string) => {
    setSelectedId(id);
    completeAction("scenario-explore");
  };
  useEffect(() => {
    const sync = () => setLogic(window.location.hash === "#scenarios-logic");
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  const toggleLogic = () => {
    const next = !logic;
    setLogic(next);
    completeAction("scenario-explore");
    navigateToHash(next ? "scenarios-logic" : "scenarios", { replace: true });
  };
  const selected = ladder.find((s) => s.id === selectedId) ?? current ?? defaultSelectedStage();
  const onKey = (e: KeyboardEvent, i: number) => {
    const next =
      e.key === "ArrowRight"
        ? i + 1
        : e.key === "ArrowLeft"
          ? i - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? ladder.length - 1
              : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + ladder.length) % ladder.length;
    selectStage(ladder[n]!.id);
    refs.current[n]?.focus();
  };
  return (
    <div data-tour="scenario-tree" className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-2xl tracking-[-0.015em] text-foreground">
            Scenario Tree
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Where this case sits on the switching ladder, and which options it lists.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            aria-pressed={logic}
            onClick={toggleLogic}
            className={
              logic ? "border-lift bg-accent text-foreground hover:bg-accent" : "hover:border-lift"
            }
          >
            {logic ? "Show ladder" : "Show logic"}
          </Button>
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            Signals as of {SIGNALS_AS_OF}
          </p>
        </div>
      </div>
      {!current && (
        <p role="status" className="mt-4 border border-lift p-3 text-sm text-muted-foreground">
          Not evaluated: no scenario stage has been explicitly assessed. Select a stage to inspect
          its trigger logic; readings and observation examples do not infer a current stage.
        </p>
      )}
      {logic ? (
        <LogicTree current={current} selectedId={selected.id} onSelect={selectStage} />
      ) : (
        <div
          role="group"
          aria-label="Switching ladder"
          className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {ladder.map((s, i) => {
            const isCurrent = s.id === current?.id;
            const isSelected = s.id === selected.id;
            return (
              <div key={s.id} className="min-w-0">
                <button
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectStage(s.id)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`flex h-full w-full flex-col items-start gap-2 border bg-card p-4 text-left text-card-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring ${isCurrent ? "outline-4 outline-foreground" : ""} ${isSelected ? "border-lift border-t-2 border-t-lift bg-accent" : "border-border hover:bg-accent"}`}
                >
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {String(s.stageOrder).padStart(2, "0")}
                  </span>
                  <span className="font-display text-lg leading-tight">{stageName(s)}</span>
                  <span className="text-sm">{s.posture}</span>
                  <StatusPill s={s} />
                </button>
                {isCurrent && (
                  <p className="mt-3 text-xs font-semibold text-foreground">
                    Current stage
                    {s.statusSince ? ` since ${s.statusSince}` : ""}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
      <Detail s={selected} onOpenKpi={onOpenKpi} onShowMap={onShowMap} />
    </div>
  );
}
