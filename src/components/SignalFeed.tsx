import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { filterFeedSignals, sortSignalsByDateDesc } from "@/lib/filterSignals";
import { evidenceFlagsFor } from "@/lib/evidenceFlags";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { signals, type Confidence, type Family, type Signal } from "@/data/caseData";
import { useWalkthrough } from "@/components/WalkthroughProvider";

const familyGlyph: Record<Family, string> = {
  Political: "●",
  Societal: "■",
  "In-Country": "▲",
  "Out-of-Country": "◆",
};

function FamilyLabel({ value }: { value: Family }) {
  return (
    <span className="font-medium text-foreground">
      <span aria-hidden="true" className="mr-1.5 text-lift">
        {familyGlyph[value]}
      </span>
      {value}
    </span>
  );
}

function DirectionLabel({ value }: { value: string }) {
  const up = value === "Risk-up";
  return (
    <span
      className={
        up
          ? "inline-flex items-center gap-1 font-mono text-xs text-lift"
          : "inline-flex items-center gap-1 font-mono text-xs text-muted-foreground"
      }
    >
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      {value}
    </span>
  );
}

function ConfidenceBadge({ value }: { value: Confidence }) {
  if (value === "High")
    return (
      <Badge className="border-transparent bg-confidence-high text-primary-foreground">High</Badge>
    );
  if (value === "Medium")
    return (
      <Badge variant="outline" className="border-confidence-medium text-foreground">
        Medium
      </Badge>
    );
  return (
    <Badge
      variant="outline"
      className="border-dashed border-confidence-estimate text-muted-foreground"
    >
      Estimate
    </Badge>
  );
}

const families: Family[] = ["Political", "Societal", "In-Country", "Out-of-Country"];
const familyCounts = new Map<Family, number>(
  families.map((f) => [f, signals.filter((s) => s.family === f).length]),
);
const kpiOptions = [...new Set(signals.map((signal) => signal.kpi_impacted))].sort();
const nodeOptions = ["Mine", "Corridor", "Refiner", "Plant"];
const directionOptions = [...new Set(signals.map((signal) => signal.direction))].sort();
const confidenceOptions: Confidence[] = ["High", "Medium", "Estimate"];

function useCompactViewport(): boolean {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);
  return compact;
}

function SourceLink({ url, title }: { url: string; title: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open source for ${title} (new tab)`}
      onClick={(e) => e.stopPropagation()}
      className="whitespace-nowrap text-lift underline underline-offset-4 hover:text-foreground"
    >
      Open source
    </a>
  );
}

export function SignalFeed({
  kpi = null,
  node = null,
  families: controlledFamilies,
  direction: controlledDirection,
  confidence: controlledConfidence,
  query: controlledQuery,
  onFamiliesChange,
  onDirectionChange,
  onConfidenceChange,
  onQueryChange,
  onClearKpi,
  onClearFilters,
  onKpiChange,
  onNodeChange,
}: {
  kpi?: string | null;
  node?: string | null;
  families?: Family[];
  direction?: string;
  confidence?: string;
  query?: string;
  onFamiliesChange?: (next: Family[]) => void;
  onDirectionChange?: (value: string) => void;
  onConfidenceChange?: (value: string) => void;
  onQueryChange?: (value: string) => void;
  onClearKpi?: () => void;
  onClearFilters?: () => void;
  onKpiChange: (kpi: string | null) => void;
  onNodeChange?: (node: string | null) => void;
}) {
  const { isActive: tourActive, currentStep: tourStep, completeAction } = useWalkthrough();
  const [localSelected, setLocalSelected] = useState<Family[]>([]);
  const [active, setActive] = useState<Signal | null>(null);
  const openSignal = (signal: Signal) => {
    setActive(signal);
    completeAction("signal-inspect");
  };
  useEffect(() => {
    if (tourActive && tourStep?.id !== "signal-feed") {
      setActive(null);
    }
  }, [tourActive, tourStep?.id]);
  const activeFlags = active ? evidenceFlagsFor(active.id) : [];
  const [localDirection, setLocalDirection] = useState("all");
  const [localConfidence, setLocalConfidence] = useState("all");
  const [localQuery, setLocalQuery] = useState("");
  const selected = controlledFamilies ?? localSelected;
  const setSelected = (next: Family[]) => {
    if (onFamiliesChange) onFamiliesChange(next);
    else setLocalSelected(next);
  };
  const direction = controlledDirection ?? localDirection;
  const setDirection = (value: string) => {
    if (onDirectionChange) onDirectionChange(value);
    else setLocalDirection(value);
  };
  const confidence = controlledConfidence ?? localConfidence;
  const setConfidence = (value: string) => {
    if (onConfidenceChange) onConfidenceChange(value);
    else setLocalConfidence(value);
  };
  const query = controlledQuery ?? localQuery;
  const setQuery = (value: string) => {
    if (onQueryChange) onQueryChange(value);
    else setLocalQuery(value);
  };
  const isCompact = useCompactViewport();
  const activeNode = node ?? "all";
  const rows = sortSignalsByDateDesc(
    filterFeedSignals(signals, selected, kpi, direction, confidence, activeNode, query),
  );
  const toggle = (f: Family) =>
    setSelected(selected.includes(f) ? selected.filter((x) => x !== f) : [...selected, f]);
  const hasAnyFilter =
    Boolean(kpi) ||
    Boolean(node) ||
    selected.length > 0 ||
    direction !== "all" ||
    confidence !== "all" ||
    query.trim().length > 0;

  return (
    <div data-tour="signal-feed" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 pb-2">
        <div className="min-w-0">
          <h2 className="font-display text-2xl tracking-[-0.015em] text-foreground">Signal Feed</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Source-linked cobalt events across families, channels, chain stages and KPIs.
          </p>
        </div>
        <p className="font-mono text-xs tabular-nums text-muted-foreground">
          Data as of 29 January 2026
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelected([])}
          data-on={selected.length === 0}
          aria-pressed={selected.length === 0}
          className="h-8 cursor-pointer border border-border px-3 text-xs font-medium text-foreground transition-colors hover:border-lift data-[on=true]:border-lift data-[on=true]:bg-lift data-[on=true]:text-ink"
        >
          All
        </button>
        {families.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => toggle(f)}
            data-on={selected.includes(f)}
            aria-pressed={selected.includes(f)}
            className="h-8 cursor-pointer border border-border px-3 text-xs font-medium text-foreground transition-colors hover:border-lift data-[on=true]:border-lift data-[on=true]:bg-lift data-[on=true]:text-ink"
          >
            <span aria-hidden="true" className="mr-1.5">
              {familyGlyph[f]}
            </span>
            {f} ({familyCounts.get(f) ?? 0})
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.35fr)_auto] lg:items-end">
        <div className="min-w-0 space-y-1">
          <label htmlFor="feed-search" className="text-xs text-muted-foreground">
            Search signals
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"
            />
            <input
              id="feed-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, publisher, channel..."
              className="h-9 w-full border border-input bg-background pl-8 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        </div>
        <div className="min-w-0 space-y-1">
          <label htmlFor="feed-kpi" className="text-xs text-muted-foreground">
            KPI Impacted
          </label>
          <Select
            value={kpi ?? "all"}
            onValueChange={(value) => onKpiChange(value === "all" ? null : value)}
          >
            <SelectTrigger id="feed-kpi" aria-label="KPI Impacted">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All KPIs</SelectItem>
              {kpiOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-1">
          <label htmlFor="feed-node" className="text-xs text-muted-foreground">
            Node
          </label>
          <Select
            value={activeNode}
            onValueChange={(value) => onNodeChange?.(value === "all" ? null : value)}
          >
            <SelectTrigger id="feed-node" aria-label="Chain node">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All nodes</SelectItem>
              {nodeOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-1">
          <label htmlFor="feed-direction" className="text-xs text-muted-foreground">
            Direction
          </label>
          <Select value={direction} onValueChange={setDirection}>
            <SelectTrigger id="feed-direction" aria-label="Signal direction">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All directions</SelectItem>
              {directionOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-1">
          <label htmlFor="feed-confidence" className="text-xs text-muted-foreground">
            Confidence
          </label>
          <Select value={confidence} onValueChange={setConfidence}>
            <SelectTrigger id="feed-confidence" aria-label="Signal confidence">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All confidence levels</SelectItem>
              {confidenceOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="justify-self-start lg:justify-self-end"
          disabled={!hasAnyFilter}
          onClick={() => {
            if (onClearFilters) onClearFilters();
            else {
              onKpiChange(null);
              onNodeChange?.(null);
            }
            setSelected([]);
            setDirection("all");
            setConfidence("all");
            setQuery("");
          }}
        >
          Clear filters
        </Button>
      </div>
      {(kpi || node) && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {kpi && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">KPI impacted:</span>
              <span className="font-medium text-foreground">{kpi}</span>
              <button
                type="button"
                onClick={onClearKpi}
                className="cursor-pointer border border-border px-2.5 py-0.5 text-xs text-foreground hover:bg-muted"
              >
                Clear KPI
              </button>
            </div>
          )}
          {node && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Chain node:</span>
              <span className="font-medium text-foreground">{node}</span>
              <button
                type="button"
                onClick={() => onNodeChange?.(null)}
                className="cursor-pointer border border-border px-2.5 py-0.5 text-xs text-foreground hover:bg-muted"
              >
                Clear node
              </button>
            </div>
          )}
        </div>
      )}
      <p role="status" className="text-sm text-muted-foreground">
        {rows.length} signals shown
      </p>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {!kpi && !node && direction === "all" && confidence === "all" && !query.trim()
            ? "No signals for the selected families."
            : "No signals for the selected filters."}
        </p>
      ) : isCompact ? (
        <ul className="divide-y divide-border border border-border bg-card">
          {rows.map((s) => (
            <li key={s.id} className="space-y-2.5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <time className="font-mono text-xs tabular-nums text-muted-foreground">
                  {s.date}
                </time>
                <div className="flex items-center gap-2">
                  <DirectionLabel value={s.direction} />
                  <ConfidenceBadge value={s.confidence} />
                </div>
              </div>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`Inspect signal: ${s.title}`}
                onClick={() => openSignal(s)}
                className="block w-full text-left text-sm font-medium leading-snug text-foreground underline decoration-border underline-offset-4 hover:decoration-lift"
              >
                {s.title}
              </button>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <FamilyLabel value={s.family} />
                  <span>{s.kpi_impacted}</span>
                </div>
                <SourceLink url={s.source_url} title={s.title} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="border border-border bg-card">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="whitespace-nowrap">Date</TableHead>
                <TableHead className="min-w-[260px]">Title</TableHead>
                <TableHead className="whitespace-nowrap">Family</TableHead>
                <TableHead className="whitespace-nowrap">Channel</TableHead>
                <TableHead>KPI impacted</TableHead>
                <TableHead className="whitespace-nowrap">Direction</TableHead>
                <TableHead className="whitespace-nowrap">Confidence</TableHead>
                <TableHead className="whitespace-nowrap">Source</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <TableRow
                  key={s.id}
                  className="cursor-pointer hover:bg-accent/70"
                  onClick={() => openSignal(s)}
                >
                  <TableCell className="whitespace-nowrap font-mono text-xs tabular-nums">
                    {s.date}
                  </TableCell>
                  <TableCell className="min-w-[260px]">
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label={`Inspect signal: ${s.title}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        openSignal(s);
                      }}
                      className="text-left underline decoration-border underline-offset-4 hover:decoration-lift"
                    >
                      {s.title}
                    </button>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <FamilyLabel value={s.family} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{s.channel}</TableCell>
                  <TableCell>{s.kpi_impacted}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <DirectionLabel value={s.direction} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <ConfidenceBadge value={s.confidence} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <SourceLink url={s.source_url} title={s.title} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Sheet open={active !== null} onOpenChange={(o) => !o && setActive(null)} modal={!tourActive}>
        <SheetContent
          side="right"
          className="overflow-y-auto"
          onPointerDownOutside={(event) => {
            if (event.target instanceof Element && event.target.closest("[data-walkthrough-ui]")) {
              event.preventDefault();
            }
          }}
        >
          {active && (
            <div className="space-y-5">
              <SheetHeader>
                <p className="font-mono text-xs tabular-nums text-muted-foreground">
                  {active.date}
                </p>
                <SheetTitle>{active.title}</SheetTitle>
                <SheetDescription>{active.source_publisher}</SheetDescription>
                <div className="pt-1">
                  <ConfidenceBadge value={active.confidence} />
                </div>
              </SheetHeader>
              <div>
                <h3 className="mb-3 text-sm font-medium text-foreground">
                  Frozen classification fields
                </h3>
                <dl className="grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      ["Node", active.node],
                      ["Family", active.family],
                      ["Channel", active.channel],
                      ["KPI impacted", active.kpi_impacted],
                      ["Direction", active.direction],
                    ] as const
                  ).map(([label, value]) => (
                    <div key={label} className="border border-border px-3 py-2">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="text-foreground">
                        {label === "Family" ? (
                          <FamilyLabel value={active.family} />
                        ) : label === "Direction" ? (
                          <DirectionLabel value={active.direction} />
                        ) : (
                          value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-2 text-xs text-muted-foreground">
                  These are independent classifications, not a causal transmission path.
                </p>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Source: </span>
                <SourceLink url={active.source_url} title={active.title} />
              </div>
              {activeFlags.length > 0 && (
                <div role="note" className="border border-lift p-3 text-xs leading-relaxed">
                  <h4 className="font-semibold text-foreground">Unresolved evidence flags</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">
                    {activeFlags.map((flag) => (
                      <li key={flag}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                This signal is tagged to {active.node} and linked to {active.kpi_impacted}.
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
