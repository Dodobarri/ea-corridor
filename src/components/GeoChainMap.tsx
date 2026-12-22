import { lazy, Suspense, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { chainMap } from "@/data/caseData";
import { geoMap } from "@/data/geoMap";
import { signals } from "@/data/caseData";
import { filterMapSignals, stageSummary } from "@/lib/overviewPresentation";
import { useWalkthrough } from "@/components/WalkthroughProvider";

const Inner = lazy(() => import("./GeoChainMapInner"));

const TOGGLES = [
  {
    label: "DRC",
    pool: "DRC hydroxide",
    swatch: "border-t-2 border-solid border-[var(--pool-drc)]",
  },
  {
    label: "Indonesia",
    pool: "Indonesian MHP",
    swatch: "border-t-2 border-dashed border-[var(--pool-indonesia)]",
  },
  {
    label: "Recycled",
    pool: "Recycled units",
    swatch: "border-t-2 border-dotted border-[var(--pool-recycled)]",
  },
];

export function GeoChainMap({
  pool,
  onPoolChange,
  onSelectNode,
}: {
  pool?: string;
  onPoolChange?: (pool: string) => void;
  onSelectNode?: (stage: string) => void;
} = {}) {
  const { completeAction } = useWalkthrough();
  const [ownSelected, setOwnSelected] = useState<string>("DRC hydroxide");
  const selected = pool ?? ownSelected;
  const setSelected = (p: string) => {
    setOwnSelected(p);
    onPoolChange?.(p);
    completeAction("map-explore");
  };
  const [direction, setDirection] = useState("all");
  const [confidence, setConfidence] = useState("all");
  const matchedSignals = filterMapSignals(signals, direction, confidence);
  const [focus, setFocus] = useState<{ id: string; n: number } | null>(null);
  const row = chainMap.find((r) => r.pool === selected);
  const fallback = (
    <div
      role="status"
      className="flex h-[480px] w-full items-center justify-center bg-muted p-6 text-sm text-muted-foreground"
    >
      Loading map…
    </div>
  );
  const focusStage = (stage: string) => {
    const node = geoMap.nodes.find(
      (g) => g.pools.includes(selected) && g.stage.toLowerCase() === stage.toLowerCase(),
    );
    if (node) {
      completeAction("map-explore");
      setFocus((f) => ({ id: node.id, n: (f?.n ?? 0) + 1 }));
    }
  };
  return (
    <section aria-label="Node-to-node value chains" data-tour="geo-map" className="mt-8">
      <h2 className="font-display text-2xl tracking-[-0.015em] text-foreground">
        Node-to-node value chains
      </h2>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="block text-xs text-muted-foreground">Supply pool</span>
          <div className="flex flex-wrap gap-2">
            {TOGGLES.map((t) => (
              <Button
                key={t.label}
                size="sm"
                variant="outline"
                aria-pressed={selected === t.pool}
                onClick={() => {
                  setSelected(t.pool);
                  setFocus(null);
                }}
                className={
                  selected === t.pool
                    ? "border-lift bg-accent text-foreground hover:bg-accent"
                    : "text-muted-foreground hover:border-lift hover:text-foreground"
                }
              >
                <span aria-hidden="true" className={`inline-block w-4 shrink-0 ${t.swatch}`} />
                {t.label}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-40 space-y-1">
            <label htmlFor="map-direction" className="block text-xs text-muted-foreground">
              Direction
            </label>
            <Select value={direction} onValueChange={setDirection}>
              <SelectTrigger id="map-direction" aria-label="Map direction">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All directions</SelectItem>
                <SelectItem value="Risk-up">Risk-up</SelectItem>
                <SelectItem value="Risk-down">Risk-down</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-44 space-y-1">
            <label htmlFor="map-confidence" className="block text-xs text-muted-foreground">
              Confidence
            </label>
            <Select value={confidence} onValueChange={setConfidence}>
              <SelectTrigger id="map-confidence" aria-label="Map confidence">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All confidence levels</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Estimate">Estimate</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="ghost"
            size="sm"
            disabled={direction === "all" && confidence === "all"}
            onClick={() => {
              setDirection("all");
              setConfidence("all");
            }}
          >
            Clear map filters
          </Button>
        </div>
      </div>
      <div className="relative z-0 mt-3 overflow-hidden border border-border">
        <ClientOnly fallback={fallback}>
          <Suspense fallback={fallback}>
            <Inner
              selected={selected}
              focus={focus}
              matchedSignals={matchedSignals}
              onSelectNode={onSelectNode}
            />
          </Suspense>
        </ClientOnly>
        {row && (
          <div className="border-t border-border bg-card px-4 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="shrink-0 text-xs text-muted-foreground">Focus map:</span>
                {row.nodes.map((node, i) => {
                  const { count, tone } = stageSummary(matchedSignals, node.stage, geoMap.nodes);
                  return (
                    <div key={node.stage} className="flex shrink-0 items-center gap-2">
                      {i > 0 && (
                        <ArrowRight
                          className="h-3.5 w-3.5 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => focusStage(node.stage)}
                        className="h-8 gap-2 border-border bg-card px-2.5 text-xs font-medium text-foreground hover:border-lift hover:bg-accent"
                      >
                        <span
                          aria-hidden="true"
                          className={
                            tone === "red"
                              ? "inline-block h-2 w-2 shrink-0 bg-lift"
                              : "inline-block h-2 w-2 shrink-0 border border-brand-secondary bg-transparent"
                          }
                        />
                        <span>{node.stage}</span>
                        <span className="font-mono tabular-nums text-muted-foreground">
                          {count}
                        </span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
      <div
        role="group"
        className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 border border-border bg-muted/40 px-3.5 py-2.5 font-mono text-xs text-muted-foreground"
        aria-label="Map legend"
      >
        <span className="flex items-center gap-2 text-foreground">
          <span
            aria-hidden="true"
            className="inline-block w-6 border-t-2 border-solid border-[var(--pool-drc)]"
          />
          DRC hydroxide
        </span>
        <span className="flex items-center gap-2 text-foreground">
          <span
            aria-hidden="true"
            className="inline-block w-6 border-t-2 border-dashed border-[var(--pool-indonesia)]"
          />
          Indonesian MHP
        </span>
        <span className="flex items-center gap-2 text-foreground">
          <span
            aria-hidden="true"
            className="inline-block w-6 border-t-2 border-dotted border-[var(--pool-recycled)]"
          />
          Recycled units
        </span>
        <span className="hidden h-3.5 w-px bg-border sm:inline-block" aria-hidden="true" />
        <span className="flex items-center gap-2">
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="shrink-0">
            <circle
              cx="5"
              cy="5"
              r="3.5"
              fill="var(--brand-lift)"
              stroke="var(--brand-paper)"
              strokeWidth="1.5"
            />
          </svg>
          Risk-up marker (pulsing on active pool)
        </span>
        <span>Sea legs are thinner; animated dash shows Mine → Plant direction.</span>
      </div>
      <p className="mt-2 max-w-[65ch] text-xs leading-relaxed text-muted-foreground">
        Stylized routes, indicative positions — markers are not signal geolocations. Until approved
        geographic keys are populated, counts use shared stage-level matching across the corpus.
      </p>
    </section>
  );
}
