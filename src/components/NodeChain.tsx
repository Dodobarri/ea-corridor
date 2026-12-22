import { signals } from "@/data/caseData";
import { geoMap } from "@/data/geoMap";
import { stageRiskUpCount, stageSummary } from "@/lib/overviewPresentation";

const NODES = ["Mine", "Corridor", "Refiner", "Plant"] as const;

export function NodeChain({ onSelectNode }: { onSelectNode?: (node: string) => void } = {}) {
  return (
    <section aria-label="Stage-level signal counts" className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl tracking-[-0.015em] text-foreground">
          Stage-level signal pressure
        </h2>
        <span className="text-xs text-muted-foreground">
          Click a stage to open its filtered signal feed
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-px border border-border bg-border lg:grid-cols-4">
        {NODES.map((node, i) => {
          const summary = stageSummary(signals, node, geoMap.nodes);
          const riskUp = stageRiskUpCount(signals, node, geoMap.nodes);
          const ratio = summary.count === 0 ? 0 : Math.round((riskUp / summary.count) * 100);
          return (
            <button
              key={node}
              type="button"
              onClick={() => onSelectNode?.(node)}
              className="group flex cursor-pointer flex-col justify-between bg-card p-4 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              title={`${summary.count} signal${summary.count === 1 ? "" : "s"} at ${node}: click to filter feed`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  <span className="mr-1.5 font-mono text-xs tabular-nums text-muted-foreground">
                    {i + 1}
                  </span>
                  {node}
                </span>
                <span className="font-mono text-xl font-semibold tabular-nums text-foreground">
                  {summary.count}
                </span>
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{riskUp} risk-up</span>
                  <span className="font-mono tabular-nums">{ratio}%</span>
                </div>
                <div className="mt-1.5 h-[3px] w-full bg-muted" aria-hidden="true">
                  <div className="h-full bg-lift" style={{ width: `${ratio}%` }} />
                </div>
              </div>
              <span className="mt-3 text-xs font-medium text-lift underline-offset-4 group-hover:underline">
                Filter signal feed
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 max-w-[65ch] text-xs leading-relaxed text-muted-foreground">
        Every signal uses shared case-insensitive stage matching. Approved direct-node or pool keys
        narrow matches when present; unkeyed signals use the stage fallback.
      </p>
    </section>
  );
}
