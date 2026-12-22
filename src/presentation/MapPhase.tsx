import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ClientOnly } from "@tanstack/react-router";
import { dashboardAt, playbackAt, pulsesEnd, stageTotals } from "./mapPlayback";
import "./live-map.css";

const DemoWorldMap = lazy(() => import("./DemoWorldMap"));

/** Full-screen, deterministic, run-once finale. Calls onDone after the closing pause. */
export function MapPhase({
  onDone = () => {},
  fading = false,
}: {
  onDone?: () => void;
  fading?: boolean;
}) {
  const [elapsed, setElapsed] = useState(0);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const doneRef = useRef(false);
  const state = playbackAt(elapsed);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!ready || state.dashboard) return undefined;
    if (reducedMotion) {
      setElapsed(dashboardAt);
      return undefined;
    }
    const timer = window.setInterval(
      () => setElapsed((value) => Math.min(dashboardAt, value + 100)),
      100,
    );
    return () => window.clearInterval(timer);
  }, [ready, reducedMotion, state.dashboard]);

  useEffect(() => {
    if (state.dashboard && !doneRef.current) {
      doneRef.current = true;
      onDone();
    }
  }, [state.dashboard, onDone]);

  const animating = elapsed < pulsesEnd;
  const totalSignals = stageTotals.reduce((sum, item) => sum + item.count, 0);
  const countedTotal = stageTotals
    .slice(0, state.countedStages)
    .reduce((sum, item) => sum + item.count, 0);
  const overlay = (
    <section
      className={`finale-canvas${fading ? " finale-fading" : ""}`}
      aria-label="Mapping the case"
      role="status"
    >
      <div className="finale-header">
        <h2 className="finale-title">Mapping the case</h2>
        <div className="finale-stage-hud" aria-label="Stage signal counts">
          {stageTotals.map((item, index) => {
            const isActive = state.signalIndex === index;
            const isDone = index < state.countedStages && !isActive;
            const stateClass = isActive ? "stage-active" : isDone ? "stage-done" : "stage-pending";
            return (
              <span key={item.stage} className={`finale-stage-chip ${stateClass}`}>
                <i aria-hidden="true" />
                <span className="finale-stage-name">{item.stage}</span>
                <span className="finale-stage-count">{item.count}</span>
              </span>
            );
          })}
          <span className="finale-stage-total">
            {countedTotal} / {totalSignals} signals
          </span>
        </div>
      </div>
      <div className="finale-map">
        <ClientOnly
          fallback={
            <div className="finale-loading" role="status">
              Loading offline map…
            </div>
          }
        >
          <Suspense
            fallback={
              <div className="finale-loading" role="status">
                Loading offline map…
              </div>
            }
          >
            <DemoWorldMap elapsed={elapsed} onReady={() => setReady(true)} />
          </Suspense>
        </ClientOnly>
        <p className="finale-offline-note">
          Offline vector sketch · indicative positions · no tile service
        </p>
      </div>
      <div className="finale-pools">
        <span className="pool-drc">
          <i />
          DRC hydroxide
        </span>
        <span className="pool-indonesian">
          <i />
          Indonesian MHP
        </span>
        <span className="pool-recycled">
          <i />
          Recycled units
        </span>
      </div>
      {animating && (
        <button type="button" className="finale-skip" onClick={() => setElapsed(dashboardAt)}>
          Skip
        </button>
      )}
    </section>
  );
  return mounted ? createPortal(overlay, document.body) : null;
}
