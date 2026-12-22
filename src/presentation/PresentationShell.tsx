import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Wordmark";
import { navigateToHash } from "@/lib/tabHash";
import { MapPhase } from "./MapPhase";
import "./presentation.css";

const families = [
  { name: "Political", glyph: "●" },
  { name: "Societal", glyph: "■" },
  { name: "In-Country", glyph: "▲" },
  { name: "Out-of-Country", glyph: "◆" },
];
const channels = ["Policy/Quota", "Cost", "Logistics", "Compliance"];
const nodes = ["Mine", "Corridor", "Refiner", "Plant"];

const analystPrompt =
  "We are a downstream buyer of cobalt chemicals. Under the DRC ARECOMS quota regime (96,600 t total for 2026: 87,000 t base plus 9,600 t strategic reserve; 2027 subject to quarterly adjustments), review the source-linked chain from mine to plant, compare quota tightening, stability with Indonesian recovery, and escalation, and identify the triggers and recommended chain moves.";
const analysisSteps = ["Signals", "Corridors", "Scenarios"];

function MeridianMark({ active }: { active: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width="56"
      height="56"
      className={`meridian-mark${active ? " meridian-mark-active" : ""}`}
      role="img"
      aria-label="EA-Corridor Meridian mark"
    >
      <path
        className="meridian-bracket-tl"
        fill="var(--brand-paper)"
        d="M 24 124 V 24 H 124 V 52 H 52 V 124 Z"
      />
      <path
        className="meridian-bracket-br"
        fill="var(--brand-paper)"
        d="M 232 132 V 232 H 132 V 204 H 204 V 132 Z"
      />
      <path
        className="meridian-node meridian-node-1"
        fill="var(--brand-lift)"
        d="M 68 164 L 92 188 L 68 212 L 44 188 Z"
      />
      <path
        className="meridian-node meridian-node-2"
        fill="var(--brand-lift)"
        d="M 128 84 L 172 128 L 128 172 L 84 128 Z"
      />
      <path
        className="meridian-node meridian-node-3"
        fill="var(--brand-lift)"
        d="M 188 44 L 212 68 L 188 92 L 164 68 Z"
      />
    </svg>
  );
}

function OntologyDiagram() {
  return (
    <div className="ontology-diagram" role="region" aria-label="EA-Corridor two-tier architecture">
      <div className="ontology-tier">
        <span className="ontology-tier-label">Tier 1 — Signal intake</span>
        <div className="ontology-tier-grid">
          <div className="ontology-node ontology-node-accent">
            <div className="ontology-node-head">
              <span className="ontology-node-index">01</span>
              <h3>Signal</h3>
            </div>
            <div className="ontology-visual-glyphs" aria-hidden="true">
              {families.map((family) => (
                <span key={family.name} className="ontology-glyph">
                  {family.glyph}
                </span>
              ))}
            </div>
            <div className="ontology-chip-row" aria-hidden="true">
              <span className="ontology-micro-chip ontology-micro-chip-lift">Risk-up</span>
              <span className="ontology-micro-chip">Risk-down</span>
              <span className="ontology-micro-chip">High / Med / Est</span>
            </div>
            <p className="ontology-caption">Source-linked event</p>
          </div>

          <ArrowRight className="ontology-arrow" aria-hidden="true" />

          <div className="ontology-node">
            <div className="ontology-node-head">
              <span className="ontology-node-index">02</span>
              <h3>Classification</h3>
            </div>
            <div className="ontology-tag-grid" aria-hidden="true">
              {channels.map((channel) => (
                <span key={channel} className="ontology-tag">
                  {channel}
                </span>
              ))}
            </div>
            <p className="ontology-caption">Family &amp; channel</p>
          </div>

          <ArrowRight className="ontology-arrow" aria-hidden="true" />

          <div className="ontology-node">
            <div className="ontology-node-head">
              <span className="ontology-node-index">03</span>
              <h3>Chain stage</h3>
            </div>
            <div className="ontology-chain-graphic" aria-hidden="true">
              {nodes.map((node, index) => (
                <span key={node} className="ontology-chain-item">
                  {index > 0 && <span className="ontology-chain-link" />}
                  <span className="ontology-chain-dot" title={node} />
                </span>
              ))}
            </div>
            <p className="ontology-chain-labels" aria-hidden="true">
              Mine → Corridor → Refiner → Plant
            </p>
            <p className="ontology-caption">Value-chain position</p>
          </div>
        </div>
      </div>

      <div className="ontology-route-connector" aria-hidden="true">
        <span className="ontology-route-line" />
        <span className="ontology-route-label">
          <ArrowDown className="size-3.5 text-lift" />
          Aggregates into
        </span>
        <span className="ontology-route-line" />
      </div>

      <div className="ontology-tier">
        <span className="ontology-tier-label">Tier 2 — Decision synthesis</span>
        <div className="ontology-tier-grid">
          <div className="ontology-node">
            <div className="ontology-node-head">
              <span className="ontology-node-index">04</span>
              <h3>Six KPIs</h3>
            </div>
            <div className="ontology-kpi-visual" aria-hidden="true">
              <div className="ontology-status-squares">
                <span className="ontology-sq ontology-sq-normal" />
                <span className="ontology-sq ontology-sq-elevated" />
                <span className="ontology-sq ontology-sq-critical" />
              </div>
              <div className="ontology-bars">
                <span style={{ width: "78%" }} />
                <span style={{ width: "68%" }} />
                <span style={{ width: "42%" }} />
              </div>
            </div>
            <p className="ontology-caption">Risk state indicators</p>
          </div>

          <ArrowRight className="ontology-arrow" aria-hidden="true" />

          <div className="ontology-node">
            <div className="ontology-node-head">
              <span className="ontology-node-index">05</span>
              <h3>Scenario trigger</h3>
            </div>
            <div className="ontology-chip-row" aria-hidden="true">
              <span className="ontology-micro-chip">obs vs base</span>
              <span className="ontology-micro-chip ontology-micro-chip-lift">&gt; 7 d</span>
              <span className="ontology-micro-chip">&lt; 80%</span>
            </div>
            <p className="ontology-caption">Escalation condition</p>
          </div>

          <ArrowRight className="ontology-arrow" aria-hidden="true" />

          <div className="ontology-node ontology-node-accent">
            <div className="ontology-node-head">
              <span className="ontology-node-index">06</span>
              <h3>Chain move</h3>
            </div>
            <div className="ontology-fork" aria-hidden="true">
              <span className="ontology-fork-branch">Hold</span>
              <span className="ontology-fork-branch ontology-fork-active">Switch pool</span>
              <span className="ontology-fork-branch ontology-fork-active">Reroute</span>
            </div>
            <p className="ontology-caption">Sourcing response</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AnalystWindow({
  onMapDone = () => {},
  fading = false,
}: { onMapDone?: () => void; fading?: boolean } = {}) {
  const [phase, setPhase] = useState<"ready" | "running" | "map">("ready");
  const [completed, setCompleted] = useState(0);
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    if (phase === "running" && reducedMotion) {
      setCompleted(analysisSteps.length);
      setPhase("map");
      return undefined;
    }
    if (phase === "running") {
      const timer = window.setTimeout(() => {
        const next = completed + 1;
        setCompleted(next);
        if (next >= analysisSteps.length) setPhase("map");
      }, 750);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [phase, completed, reducedMotion]);

  const skip = () => {
    if (phase === "running") {
      setCompleted(analysisSteps.length);
      setPhase("map");
    }
  };

  return (
    <div
      id="analyst-window"
      className="analyst-window scroll-mt-6"
      role="group"
      aria-label="EA-Corridor: Cobalt analyst"
      tabIndex={0}
      onClick={skip}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          skip();
        }
      }}
    >
      <div className="analyst-topbar">
        <span>EA-Corridor / Cobalt analyst</span>
        <span className="ml-auto font-mono text-xs text-muted-foreground">
          {phase === "ready" ? "Ready" : phase === "running" ? "Analyzing" : "Mapping"}
        </span>
      </div>
      <div className="analyst-body">
        <div className="analyst-assistant">What supply-chain exposure should we review?</div>
        {phase === "ready" && (
          <div className="analyst-input">
            <p className="analyst-message">{analystPrompt}</p>
            <Button
              onClick={(event) => {
                event.stopPropagation();
                setPhase("running");
              }}
              className="bg-lift text-ink hover:bg-lift/90"
            >
              Run analysis
            </Button>
          </div>
        )}
        {(phase === "running" || phase === "map") && (
          <div className="analyst-loader">
            <MeridianMark active={phase === "running"} />
            <div className="analyst-loader-track">
              <ol className="analyst-stepper" aria-label="Analysis progress" aria-live="polite">
                {analysisSteps.map((step, index) => {
                  const status =
                    index < completed
                      ? "complete"
                      : index === completed
                        ? "in progress"
                        : "pending";
                  return (
                    <li
                      key={step}
                      className={`analyst-step analyst-step-${status.replace(" ", "-")}`}
                      aria-label={`${step}: ${status}`}
                    >
                      {index > 0 && (
                        <ArrowRight className="analyst-step-arrow" aria-hidden="true" />
                      )}
                      <span className="analyst-step-dot" aria-hidden="true" />
                      <span>{step}</span>
                    </li>
                  );
                })}
              </ol>
              <div className="analyst-progress-rail" aria-hidden="true">
                <div
                  className="analyst-progress-fill"
                  style={{ width: `${(completed / analysisSteps.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}
        {phase === "map" && <MapPhase onDone={onMapDone} fading={fading} />}
      </div>
    </div>
  );
}

export function PresentationShell({ dashboard }: { dashboard?: ReactNode } = {}) {
  const [demoKey, setDemoKey] = useState(0);
  const [finale, setFinale] = useState<"demo" | "morph" | "done">("demo");
  const [entering, setEntering] = useState(false);
  const onMapDone = useCallback(() => {
    // Keep the shell mounted for the morph/replay, but make reload and sharing
    // open the native dashboard rather than restarting the presentation.
    navigateToHash("overview", { replace: true, notify: false });
    window.scrollTo({ top: 0, behavior: "instant" });
    setFinale("morph");
    setEntering(true);
  }, []);
  useEffect(() => {
    if (finale !== "morph") return undefined;
    const fade = window.setTimeout(() => {
      setFinale("done");
      document.getElementById("main-content")?.focus({ preventScroll: true });
      window.dispatchEvent(new CustomEvent("ea-corridor:start-tour"));
    }, 900);
    const settle = window.setTimeout(() => setEntering(false), 1450);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(settle);
    };
  }, [finale]);
  const replay = () => {
    navigateToHash("demo", { replace: true, notify: false });
    setEntering(false);
    setFinale("demo");
    setDemoKey((value) => value + 1);
  };
  useEffect(() => {
    if (demoKey > 0)
      document
        .getElementById("analyst-window")
        ?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [demoKey]);

  return (
    <>
      {finale !== "demo" && (
        <div className={entering ? "entered-from-demo" : undefined}>{dashboard}</div>
      )}
      {finale === "done" && (
        <Button variant="outline" size="sm" className="replay-demo" onClick={replay}>
          <RotateCcw aria-hidden="true" />
          Replay walkthrough
        </Button>
      )}
      {finale !== "done" && (
        <div className="corridor-presentation" hidden={finale === "morph"}>
          <header className="presentation-header">
            <div className="presentation-width flex items-center justify-between gap-4">
              <Wordmark />
              <a
                href="#overview"
                className="text-xs font-medium text-lift underline underline-offset-4 hover:text-foreground"
              >
                Skip to dashboard
              </a>
            </div>
          </header>
          <main>
            <section className="presentation-hero presentation-width">
              <h1>Cobalt sourcing intelligence under DRC quota uncertainty.</h1>
              <p className="presentation-metadata">
                <span>EA-Corridor</span>
                <span className="presentation-meta-sep" aria-hidden="true" />
                <span>Cobalt supply chain</span>
                <span className="presentation-meta-sep" aria-hidden="true" />
                <span>92 source-linked signals, as of 29 January 2026</span>
              </p>
            </section>
            <section
              className="presentation-simulation presentation-width"
              aria-label="Cobalt analyst simulation"
            >
              <AnalystWindow key={demoKey} onMapDone={onMapDone} fading={finale === "morph"} />
            </section>
            <section className="presentation-section" aria-labelledby="ontology-heading">
              <div className="presentation-width">
                <h2 id="ontology-heading">Ontology</h2>
                <OntologyDiagram />
              </div>
            </section>
            <section className="presentation-section" aria-labelledby="taxonomy-heading">
              <div className="presentation-width">
                <h2 id="taxonomy-heading">Taxonomy</h2>
                <div className="taxonomy-grid">
                  <div className="taxonomy-column">
                    <h3>Families</h3>
                    <ul>
                      {families.map((family) => (
                        <li key={family.name}>
                          <span aria-hidden="true" className="mr-2 text-lift">
                            {family.glyph}
                          </span>
                          {family.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="taxonomy-column">
                    <h3>Channels</h3>
                    <ul>
                      {channels.map((channel) => (
                        <li key={channel}>{channel}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="taxonomy-column">
                    <h3>Nodes</h3>
                    <ul>
                      {nodes.map((node) => (
                        <li key={node}>{node}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="taxonomy-column">
                    <h3>Metadata</h3>
                    <ul>
                      <li>Direction (Risk-up, Risk-down)</li>
                      <li>Confidence (High, Medium, Estimate)</li>
                      <li>KPI status light (green, yellow, red)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      )}
    </>
  );
}
