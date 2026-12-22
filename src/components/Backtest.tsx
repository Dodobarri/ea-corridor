import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as RPointerEvent,
} from "react";
import { scaleLinear, scaleUtc } from "d3-scale";
import { zoom as d3zoom, zoomIdentity, type ZoomBehavior } from "d3-zoom";
import { brushX, type BrushBehavior } from "d3-brush";
import { axisBottom, axisLeft } from "d3-axis";
import { select, pointer } from "d3-selection";
import "d3-transition";
import { line } from "d3-shape";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BacktestLeadTable } from "@/components/backtest/BacktestLeadTable";
import { BacktestReadouts } from "@/components/backtest/BacktestReadouts";
import { breakingPoints, backtestSignals, PERIOD, priceSeries, regimes } from "@/data/backtest";
import { useWalkthrough } from "@/components/WalkthroughProvider";
import {
  breakingPointStats,
  capEvents,
  DAY,
  selectEventsInWindow,
  filterBacktestSignals,
  fmtDate,
  lastBreakingPointBefore,
  leadRows,
  parseView,
  priceAt,
  shouldShowEventLabel,
  TIMELINE_EVENT_CAP,
  signalNoiseCheck,
  signalsNear,
  toIso,
  toMs,
  viewSearch,
  type SignalFilter,
} from "@/lib/backtestModel";

const M = { l: 56, r: 12 };
const MAIN_H = 260;
const AXIS_H = 22;
const SIG_H = 44;
const OV_H = 44;
const FULL: [number, number] = [toMs(PERIOD.from), toMs(PERIOD.to)];
const FULL_SPAN = FULL[1] - FULL[0];
const MIN_SPAN = FULL_SPAN / 60;
const VIEWS = [
  { label: "Whole period", d: FULL },
  { label: "Export suspension", d: [toMs("2025-02-22"), toMs("2025-10-16")] as [number, number] },
  { label: "Quota period", d: [toMs("2025-10-16"), toMs("2026-02-05")] as [number, number] },
];
const FILTERS: { id: SignalFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "high", label: "High confidence" },
  { id: "riskup", label: "Risk-up only" },
];
const REGIME_SHORT_LABELS: Record<string, string> = {
  "Exports open": "Open",
  "Export suspension": "Suspension",
  "Quota regime (from 16 Oct)": "Quota regime",
  "Quota exports (resumption announced)": "Quota exports",
};
const yPrice = scaleLinear()
  .domain([20000, 60000])
  .range([MAIN_H - 8, 16]);

function isSameWindow(a: [number, number], b: [number, number]): boolean {
  return Math.abs(a[0] - b[0]) <= DAY && Math.abs(a[1] - b[1]) <= DAY;
}

function clampDomain([a, b]: [number, number]): [number, number] {
  let span = Math.min(FULL_SPAN, Math.max(MIN_SPAN, b - a));
  let s = (a + b) / 2 - span / 2;
  s = Math.max(FULL[0], Math.min(FULL[1] - span, s));
  span = Math.min(span, FULL_SPAN);
  return [s, s + span];
}

export function Backtest() {
  const { completeAction } = useWalkthrough();
  const wrapRef = useRef<HTMLDivElement>(null);
  const zoomRectRef = useRef<SVGRectElement>(null);
  const brushRef = useRef<SVGGElement>(null);
  const xAxisRef = useRef<SVGGElement>(null);
  const yAxisRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGRectElement, unknown> | null>(null);
  const brushBeh = useRef<BrushBehavior<unknown> | null>(null);
  const lock = useRef(false);
  const focused = useRef(false);
  const [width, setWidth] = useState(0);
  const [domain, setDomain] = useState<[number, number]>(FULL);
  const domainRef = useRef(domain);
  domainRef.current = domain;
  const [cursor, setCursor] = useState(toMs("2025-12-24"));
  const [selected, setSelected] = useState<number | null>(null);
  const [filter, setFilter] = useState<SignalFilter>("all");
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  const w = Math.max(0, width - M.l - M.r);
  const baseX = useMemo(() => scaleUtc().domain(FULL).range([0, w]), [w]);
  const x = useMemo(() => scaleUtc().domain(domain).range([0, w]), [domain, w]);
  const list = useMemo(() => filterBacktestSignals(backtestSignals, filter), [filter]);
  const rows = useMemo(() => leadRows(backtestSignals), []);
  const noise = useMemo(() => signalNoiseCheck(backtestSignals), []);
  const visibleSignalSelection = useMemo(
    () => selectEventsInWindow(list, (s) => s.date, domain),
    [list, domain],
  );
  const visibleSignals = visibleSignalSelection.items;
  const indexedBreakingPoints = useMemo(
    () => breakingPoints.map((bp, index) => ({ bp, index })),
    [],
  );
  const visibleBreakingPointSelection = useMemo(
    () => selectEventsInWindow(indexedBreakingPoints, ({ bp }) => bp.date, domain),
    [indexedBreakingPoints, domain],
  );
  const visibleBreakingPoints = visibleBreakingPointSelection.items;
  const omittedVisibleEvents =
    visibleSignalSelection.omitted + visibleBreakingPointSelection.omitted;
  const visibleDays = (domain[1] - domain[0]) / DAY;
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Measure
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => e && setWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const applyDomain = useCallback(
    (d: [number, number], animate = false) => {
      const rect = zoomRectRef.current;
      const z = zoomRef.current;
      if (!rect || !z || w <= 0) {
        setDomain(clampDomain(d));
        return;
      }
      const [a, b] = clampDomain(d);
      const k = FULL_SPAN / (b - a);
      const t = zoomIdentity.scale(k).translate(-baseX(a), 0);
      const sel = select(rect);
      if (animate && !reduced) sel.transition().duration(600).call(z.transform, t);
      else sel.call(z.transform, t);
    },
    [baseX, w, reduced],
  );

  // Zoom + brush (rebuilt on width change; keeps the visible range)
  useEffect(() => {
    if (w <= 0 || !zoomRectRef.current || !brushRef.current) return;
    const z = d3zoom<SVGRectElement, unknown>()
      .scaleExtent([1, 60])
      .extent([
        [0, 0],
        [w, MAIN_H],
      ])
      .translateExtent([
        [0, 0],
        [w, MAIN_H],
      ])
      .filter((ev: Event) => {
        if (ev.type === "wheel") return focused.current || (ev as WheelEvent).ctrlKey;
        return !(ev as MouseEvent).button;
      })
      .on("zoom", (ev) => {
        const nd = ev.transform.rescaleX(baseX).domain().map(Number) as [number, number];
        setDomain(nd);
        if (!lock.current && brushRef.current && brushBeh.current) {
          lock.current = true;
          select(brushRef.current).call(brushBeh.current.move, [baseX(nd[0]), baseX(nd[1])]);
          lock.current = false;
        }
      });
    const b = brushX<unknown>()
      .extent([
        [0, 0],
        [w, OV_H],
      ])
      .on("brush end", (ev) => {
        if (lock.current || !ev.sourceEvent || !ev.selection) return;
        const [a, c] = ev.selection as [number, number];
        if (c - a < 2) return;
        lock.current = true;
        select(zoomRectRef.current!).call(
          z.transform,
          zoomIdentity.scale(w / (c - a)).translate(-a, 0),
        );
        lock.current = false;
      });
    zoomRef.current = z;
    brushBeh.current = b;
    const rect = select(zoomRectRef.current).call(z);
    rect.on("dblclick.zoom", null);
    select(brushRef.current).call(b);
    const [a, c] = clampDomain(domainRef.current);
    rect.call(z.transform, zoomIdentity.scale(FULL_SPAN / (c - a)).translate(-baseX(a), 0));
    setReady(true);
  }, [w, baseX]);

  // Restore from URL once ready and keep in sync with browser history navigation.
  const restored = useRef(false);
  useEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    const v = parseView(window.location.search);
    if (v.bp !== null) {
      setSelected(v.bp - 1);
      setCursor(toMs(breakingPoints[v.bp - 1]!.date));
    }
    if (v.from && v.to) applyDomain([toMs(v.from), toMs(v.to)]);
  }, [ready, applyDomain]);

  useEffect(() => {
    if (!ready) return;
    const syncFromHistory = () => {
      const v = parseView(window.location.search);
      if (v.bp !== null && breakingPoints[v.bp - 1]) {
        setSelected(v.bp - 1);
        setCursor(toMs(breakingPoints[v.bp - 1]!.date));
      } else {
        setSelected(null);
      }
      if (v.from && v.to) applyDomain([toMs(v.from), toMs(v.to)]);
    };
    window.addEventListener("popstate", syncFromHistory);
    return () => window.removeEventListener("popstate", syncFromHistory);
  }, [ready, applyDomain]);

  // Save to URL
  useEffect(() => {
    if (!restored.current) return;
    const id = window.setTimeout(() => {
      const s = viewSearch(
        toIso(domain[0]),
        toIso(domain[1]),
        selected === null ? null : selected + 1,
        window.location.search,
      );
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${s}#backtest`,
      );
    }, 300);
    return () => window.clearTimeout(id);
  }, [domain, selected]);

  // Axes
  useEffect(() => {
    if (w <= 0 || !xAxisRef.current || !yAxisRef.current) return;
    select(xAxisRef.current).call(
      axisBottom(x)
        .ticks(Math.max(2, Math.floor(w / 90)))
        .tickSizeOuter(0),
    );
    select(yAxisRef.current).call(
      axisLeft(yPrice)
        .ticks(5)
        .tickSize(-w)
        .tickFormat((d) => `$${Number(d) / 1000}k`),
    );
  }, [x, w]);

  const goBp = useCallback(
    (i: number) => {
      const bp = breakingPoints[i];
      if (!bp) return;
      const t = toMs(bp.date);
      setSelected(i);
      setCursor(t);
      completeAction("timeline-explore");
      applyDomain([t - 60 * DAY, t + 30 * DAY], true);
    },
    [applyDomain, completeAction],
  );
  const step = (dir: 1 | -1) => {
    if (selected === null) {
      const before = lastBreakingPointBefore(cursor);
      const i = before ? breakingPoints.indexOf(before) : -1;
      goBp(Math.max(0, Math.min(breakingPoints.length - 1, dir === 1 ? i + 1 : Math.max(0, i))));
      return;
    }
    goBp(Math.max(0, Math.min(breakingPoints.length - 1, selected + dir)));
  };

  // Tour
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      const next = selected === null ? 0 : selected + 1;
      if (next >= breakingPoints.length) {
        setPlaying(false);
        return;
      }
      const bp = breakingPoints[next];
      if (!bp) {
        setPlaying(false);
        return;
      }
      const t = toMs(bp.date);
      setSelected(next);
      setCursor(t);
      applyDomain([t - 60 * DAY, t + 30 * DAY], true);
    }, 4000);
    return () => window.clearTimeout(id);
  }, [playing, selected, applyDomain]);
  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (selected === null || selected >= breakingPoints.length - 1) goBp(0);
    setPlaying(true);
  };

  const moveCursor = (t: number) => {
    const c = Math.max(FULL[0], Math.min(FULL[1], t));
    setCursor(c);
    const [a, b] = domainRef.current;
    if (c < a || c > b) {
      const span = b - a;
      applyDomain([c - span / 2, c + span / 2]);
    }
  };
  const zoomAround = (factor: number) => {
    const [a, b] = domainRef.current;
    const span = Math.min(FULL_SPAN, Math.max(MIN_SPAN, (b - a) / factor));
    const r = (cursor - a) / (b - a);
    applyDomain([cursor - r * span, cursor - r * span + span]);
  };

  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowRight") {
      e.preventDefault();
      setSelected(null);
      moveCursor(cursor + (k === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 7 : 1) * DAY);
    } else if (k === "+" || k === "=") {
      e.preventDefault();
      zoomAround(1.5);
    } else if (k === "-" || k === "_") {
      e.preventDefault();
      zoomAround(1 / 1.5);
    } else if (k === "0") {
      e.preventDefault();
      applyDomain(FULL, true);
    } else if (k === "PageDown" || k === "]") {
      e.preventDefault();
      step(1);
    } else if (k === "PageUp" || k === "[") {
      e.preventDefault();
      step(-1);
    }
  };

  const onPointerMove = (e: RPointerEvent<SVGRectElement>) => {
    if (e.pointerType !== "mouse" || w <= 0) return;
    const [px] = pointer(e.nativeEvent, e.currentTarget);
    let best: number | null = null;
    let bestD = 6;
    for (const t of [
      ...list.map((s) => toMs(s.date)),
      ...breakingPoints.map((b) => toMs(b.date)),
    ]) {
      const d = Math.abs(x(t) - px);
      if (d <= bestD) {
        bestD = d;
        best = t;
      }
    }
    setCursor(best ?? Math.round(+x.invert(px) / DAY) * DAY);
  };

  // Readouts
  const near = capEvents(signalsNear(list, cursor), 4);
  const price = priceAt(cursor);
  const shownBp =
    selected !== null ? (breakingPoints[selected] ?? null) : lastBreakingPointBefore(cursor);
  const shownIdx = shownBp ? breakingPoints.indexOf(shownBp) : -1;
  const stats = shownBp ? breakingPointStats(shownBp, list) : null;
  const lastQuote = priceSeries[priceSeries.length - 1] ?? null;
  const afterLastQuote = shownBp !== null && lastQuote !== null && shownBp.date > lastQuote.date;
  const pricePath =
    line<{ date: string; value: number }>()
      .x((p) => x(toMs(p.date)))
      .y((p) => yPrice(p.value))(priceSeries) ?? "";
  const ovY = scaleLinear()
    .domain([20000, 60000])
    .range([OV_H - 4, 4]);
  const ovPath =
    line<{ date: string; value: number }>()
      .x((p) => baseX(toMs(p.date)))
      .y((p) => ovY(p.value))(priceSeries) ?? "";
  const cx = x(cursor);
  const sliderDays = Math.round(FULL_SPAN / DAY);

  return (
    <div data-tour="backtest-timeline" className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-2xl tracking-[-0.015em] text-foreground">
            Retrospective case timeline
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Quoted cobalt price points alongside breaking points and prior same-KPI signals.
          </p>
        </div>
        <p className="font-mono text-xs tabular-nums text-muted-foreground">
          Data as of 29 January 2026
        </p>
      </div>

      <div
        role="note"
        className="mt-4 border border-border border-l-2 border-l-lift bg-muted/50 px-4 py-3 text-xs leading-relaxed text-foreground"
      >
        <p className="max-w-[70ch]">
          <span className="font-semibold">Data &amp; method honesty:</span> the price series behind
          this chart uses 5 quoted reference points with linear interpolation between quotes (marked{" "}
          <span className="font-mono">est.</span>), not a licensed tick series. Lead-time rows are
          exploratory same-KPI retrospective associations (60-day lookbacks, with signals designated
          as breaking points excluded), not out-of-sample precision or predictive validation.
          Scenario trigger marks are omitted because the signals lack numeric, period-aligned
          observations. Replace the five-point series with a licensed weekly price series before
          quantitative reliance.
        </p>
      </div>

      <div className="mt-4 max-w-full overflow-x-auto">
        <div className="flex w-max gap-2 pb-1">
          {VIEWS.map((v) => {
            const active = isSameWindow(domain, v.d);
            return (
              <Button
                key={v.label}
                size="sm"
                variant="outline"
                aria-pressed={active}
                className={
                  active ? "border-lift bg-accent text-foreground hover:bg-accent" : undefined
                }
                onClick={() => {
                  completeAction("timeline-explore");
                  applyDomain(v.d, true);
                }}
              >
                {v.label}
              </Button>
            );
          })}
          <span className="mx-1 w-px self-stretch bg-border" aria-hidden="true" />
          {FILTERS.map((f) => (
            <Button
              key={f.id}
              size="sm"
              variant={filter === f.id ? "default" : "outline"}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </Button>
          ))}
          <span className="mx-1 w-px self-stretch bg-border" aria-hidden="true" />
          <Button
            size="sm"
            variant="outline"
            onClick={() => step(-1)}
            aria-label="Previous breaking point"
          >
            <ChevronLeft aria-hidden="true" />
            Prev
          </Button>
          <Button size="sm" variant="outline" onClick={togglePlay}>
            {playing ? (
              <>
                <Pause aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play aria-hidden="true" />
                Play tour
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => step(1)}
            aria-label="Next breaking point"
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>

      {omittedVisibleEvents > 0 && (
        <p role="status" className="mt-3 border border-lift p-3 text-xs text-muted-foreground">
          Display cap {TIMELINE_EVENT_CAP}: {visibleSignalSelection.omitted} signals and{" "}
          {visibleBreakingPointSelection.omitted} breaking points are omitted from this window. Zoom
          or filter to reveal later events.
        </p>
      )}

      <div
        ref={wrapRef}
        tabIndex={0}
        role="group"
        aria-label="Retrospective price chart controls. Click or focus, then scroll or pinch to zoom, drag to pan. Keys: Left and Right arrows move the cursor one day, Shift with arrows one week, plus and minus zoom around the cursor, 0 resets, Page Up and Page Down or [ and ] jump between breaking points."
        onKeyDown={onKey}
        onFocus={() => {
          focused.current = true;
        }}
        onBlur={() => {
          focused.current = false;
        }}
        onPointerDown={() => wrapRef.current?.focus({ preventScroll: true })}
        className="relative mt-3 w-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
      >
        {w > 0 && (
          <>
            <div className="relative h-9 max-sm:hidden" style={{ marginLeft: M.l, width: w }}>
              {visibleBreakingPoints.map(({ bp, index: i }, visibleIndex) => {
                const t = toMs(bp.date);
                const sel = selected === i;
                const next = visibleBreakingPoints[visibleIndex + 1]?.bp;
                const room = next ? x(toMs(next.date)) - x(t) : w - x(t);
                const showLabel = shouldShowEventLabel(bp.shortLabel, visibleDays, room);
                return (
                  <div
                    key={bp.id}
                    className="absolute top-0 flex items-center gap-1"
                    style={{ left: x(t) - 16 }}
                  >
                    <button
                      type="button"
                      aria-label={`Breaking point ${i + 1}: ${bp.shortLabel}, ${fmtDate(t)}`}
                      aria-pressed={sel}
                      onClick={() => goBp(i)}
                      className={`grid h-8 w-8 shrink-0 place-items-center border-2 border-lift font-mono text-xs font-semibold ${sel ? "bg-lift text-ink" : "bg-card text-lift"}`}
                    >
                      {i + 1}
                    </button>
                    {showLabel && (
                      <span className="whitespace-nowrap bg-card px-1 text-xs text-foreground">
                        {bp.shortLabel}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div
              role="group"
              className="mt-2 flex gap-2 overflow-x-auto pb-2 sm:hidden"
              aria-label="Breaking point controls"
            >
              {visibleBreakingPoints.map(({ bp, index: i }) => {
                const t = toMs(bp.date);
                const sel = selected === i;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    aria-label={`Breaking point ${i + 1}: ${bp.shortLabel}, ${fmtDate(t)}`}
                    aria-pressed={sel}
                    onClick={() => goBp(i)}
                    className={`flex h-8 flex-none items-center gap-2 whitespace-nowrap border-2 border-lift px-2 text-xs font-semibold ${sel ? "bg-lift text-ink" : "bg-card text-lift"}`}
                  >
                    <span className="font-mono">{i + 1}</span>
                    <span>{bp.shortLabel}</span>
                  </button>
                );
              })}
            </div>
            <svg
              width={width}
              height={MAIN_H + AXIS_H + SIG_H + OV_H + 16}
              className="block overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="bt-clip-main">
                  <rect width={w} height={MAIN_H} />
                </clipPath>
                <clipPath id="bt-clip-sig">
                  <rect width={w} height={SIG_H} />
                </clipPath>
              </defs>
              <g transform={`translate(${M.l},0)`}>
                <g clipPath="url(#bt-clip-main)">
                  {regimes.map((r, i) => {
                    const a = Math.max(0, x(toMs(r.from)));
                    const b = Math.min(w, x(toMs(r.to)));
                    const spanPx = b - a;
                    const shortLabel = REGIME_SHORT_LABELS[r.label] ?? r.label;
                    const regimeLabel =
                      spanPx >= r.label.length * 6.4 + 12
                        ? r.label
                        : spanPx >= shortLabel.length * 6.4 + 12
                          ? shortLabel
                          : null;
                    return (
                      <g key={r.label}>
                        <rect
                          x={a}
                          width={Math.max(0, spanPx)}
                          height={MAIN_H}
                          fill="var(--foreground)"
                          opacity={i % 2 ? 0.08 : 0.04}
                        />
                        {regimeLabel && (
                          <text
                            x={a + 6}
                            y={13}
                            fill="var(--muted-foreground)"
                            fontSize={10}
                            className="font-mono"
                          >
                            {regimeLabel}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
                <g
                  ref={yAxisRef}
                  className="font-mono text-muted-foreground [&_.domain]:hidden [&_line]:opacity-20"
                  fontSize={10}
                />
                <g clipPath="url(#bt-clip-main)">
                  {visibleBreakingPoints.map(({ bp, index: i }) => (
                    <line
                      key={bp.id}
                      x1={x(toMs(bp.date))}
                      x2={x(toMs(bp.date))}
                      y1={0}
                      y2={MAIN_H}
                      stroke="var(--brand-lift)"
                      strokeWidth={selected === i ? 3 : 1.5}
                    />
                  ))}
                  <path
                    d={pricePath}
                    fill="none"
                    stroke="var(--foreground)"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />
                  {priceSeries.map((p) => (
                    <circle
                      key={p.date}
                      cx={x(toMs(p.date))}
                      cy={yPrice(p.value)}
                      r={4}
                      fill="var(--card)"
                      stroke="var(--foreground)"
                      strokeWidth={2}
                    />
                  ))}
                  <line
                    x1={cx}
                    x2={cx}
                    y1={0}
                    y2={MAIN_H}
                    stroke="var(--foreground)"
                    strokeWidth={1}
                  />
                  <g
                    transform={`translate(${
                      cx > w - 102 ? Math.max(44, cx - 50) : Math.min(w - 44, cx + 50)
                    },36)`}
                  >
                    <rect
                      x={-44}
                      y={-10}
                      width={88}
                      height={18}
                      fill="var(--card)"
                      stroke="var(--border)"
                    />
                    <text
                      textAnchor="middle"
                      y={3}
                      fill="var(--foreground)"
                      fontSize={10}
                      fontFamily="var(--font-mono)"
                    >
                      {fmtDate(cursor)}
                    </text>
                  </g>
                </g>
                <rect
                  ref={zoomRectRef}
                  width={w}
                  height={MAIN_H}
                  fill="transparent"
                  style={{ cursor: "grab", touchAction: "pan-y" }}
                  onPointerMove={onPointerMove}
                />
                <g
                  ref={xAxisRef}
                  transform={`translate(0,${MAIN_H})`}
                  className="font-mono text-muted-foreground"
                  fontSize={10}
                />
                <g transform={`translate(0,${MAIN_H + AXIS_H})`}>
                  <g clipPath="url(#bt-clip-sig)">
                    <line x1={0} x2={w} y1={SIG_H / 2} y2={SIG_H / 2} stroke="var(--border)" />
                    {visibleSignals.map((s) => {
                      const t = toMs(s.date);
                      const h = s.confidence === "High" ? 18 : 9;
                      const up = s.direction === "Risk-up";
                      return (
                        <line
                          key={s.id}
                          x1={x(t)}
                          x2={x(t)}
                          y1={SIG_H / 2}
                          y2={SIG_H / 2 + (up ? -h : h)}
                          stroke={up ? "var(--brand-lift)" : "var(--brand-secondary)"}
                          strokeWidth={2}
                        />
                      );
                    })}
                    {visibleBreakingPoints.map(({ bp, index: i }) => (
                      <line
                        key={bp.id}
                        x1={x(toMs(bp.date))}
                        x2={x(toMs(bp.date))}
                        y1={0}
                        y2={SIG_H}
                        stroke="var(--brand-lift)"
                        strokeWidth={selected === i ? 3 : 1.5}
                        opacity={0.6}
                      />
                    ))}
                    {visibleSignalSelection.omitted > 0 &&
                      visibleSignals.length > 0 &&
                      (() => {
                        const lastSignal = visibleSignals[visibleSignals.length - 1]!;
                        const cutX = Math.min(w - 4, x(toMs(lastSignal.date)) + 6);
                        const labelFitsRight = w - cutX >= 145;
                        return (
                          <g>
                            <line
                              x1={cutX}
                              x2={cutX}
                              y1={0}
                              y2={SIG_H}
                              stroke="var(--brand-lift)"
                              strokeDasharray="3 3"
                              opacity={0.75}
                            />
                            <text
                              x={labelFitsRight ? cutX + 8 : cutX - 8}
                              y={11}
                              textAnchor={labelFitsRight ? "start" : "end"}
                              fill="var(--muted-foreground)"
                              fontSize={9}
                              fontFamily="var(--font-mono)"
                            >
                              {`+${visibleSignalSelection.omitted} omitted — zoom in`}
                            </text>
                          </g>
                        );
                      })()}
                    <line x1={cx} x2={cx} y1={0} y2={SIG_H} stroke="var(--foreground)" />
                  </g>
                  <text x={-6} y={12} textAnchor="end" fill="var(--muted-foreground)" fontSize={9}>
                    up
                  </text>
                  <text
                    x={-6}
                    y={SIG_H - 4}
                    textAnchor="end"
                    fill="var(--muted-foreground)"
                    fontSize={9}
                  >
                    down
                  </text>
                </g>
                <g transform={`translate(0,${MAIN_H + AXIS_H + SIG_H + 12})`}>
                  <rect width={w} height={OV_H} fill="var(--background)" />
                  {breakingPoints.map((bp) => (
                    <line
                      key={bp.id}
                      x1={baseX(toMs(bp.date))}
                      x2={baseX(toMs(bp.date))}
                      y1={0}
                      y2={OV_H}
                      stroke="var(--brand-lift)"
                      opacity={0.7}
                    />
                  ))}
                  <path
                    d={ovPath}
                    fill="none"
                    stroke="var(--foreground)"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                  <g
                    ref={brushRef}
                    className="[&_.selection]:fill-[var(--brand-lift)] [&_.selection]:opacity-25 [&_.selection]:stroke-[var(--brand-lift)]"
                  />
                </g>
              </g>
            </svg>
          </>
        )}
        {w <= 0 && <div style={{ height: MAIN_H + AXIS_H + SIG_H + OV_H + 52 }} />}
      </div>

      <label className="mt-3 block text-xs text-muted-foreground" htmlFor="bt-cursor">
        Cursor date
      </label>
      <input
        id="bt-cursor"
        type="range"
        min={0}
        max={sliderDays}
        step={1}
        value={Math.round((cursor - FULL[0]) / DAY)}
        aria-valuetext={fmtDate(cursor)}
        onChange={(e) => {
          setSelected(null);
          moveCursor(FULL[0] + Number(e.target.value) * DAY);
        }}
        className="mt-1 w-full accent-[var(--brand-lift)]"
      />

      <ul
        className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
        aria-label="Chart legend"
      >
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-4 bg-foreground/10" aria-hidden="true" />
          Regime bands (labels shown on the chart)
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-0.5 bg-lift" aria-hidden="true" />
          Risk-up signal (above line; taller = high confidence)
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-0.5 bg-brand-secondary" aria-hidden="true" />
          Risk-down signal (below line)
        </li>
        <li className="flex items-center gap-1.5">
          <span
            className="inline-grid h-4 w-4 place-items-center border border-lift text-[9px] text-lift"
            aria-hidden="true"
          >
            n
          </span>
          Breaking point
        </li>
        <li className="flex items-center gap-1.5">
          <span
            className="inline-block h-0 w-4 border-t-2 border-dashed border-foreground"
            aria-hidden="true"
          />
          Price ($/t)
        </li>
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        Price source: 5 quoted points from case signals; prices between them are interpolated
        (est.). Two points lack source references.
      </p>

      <BacktestReadouts
        playing={playing}
        cursor={cursor}
        price={price}
        near={near}
        selected={selected}
        shownBp={shownBp}
        shownIdx={shownIdx}
        stats={stats}
        lastQuote={lastQuote}
        afterLastQuote={afterLastQuote}
      />

      <BacktestLeadTable rows={rows} noise={noise} selected={selected} onSelectBp={goBp} />
    </div>
  );
}
