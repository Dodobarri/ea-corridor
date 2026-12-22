import { breakingPoints, type BreakingPoint, type PricePoint } from "@/data/backtest";
import type { Signal } from "@/data/caseData";
import {
  daysBetween,
  fmtDate,
  regimeAt,
  toIso,
  toMs,
  type breakingPointStats,
  type priceAt,
} from "@/lib/backtestModel";

const fmtPrice = (v: number) => `$${v.toLocaleString("en-GB")}/t`;

function DirectionChip({ s }: { s: Signal }) {
  const up = s.direction === "Risk-up";
  return (
    <span
      className={`shrink-0 px-2 py-0.5 text-[11px] font-semibold ${up ? "chip-risk" : "chip-neutral"}`}
    >
      {up ? "Risk-up ▲" : "Risk-down ▼"}
    </span>
  );
}

function SignalLine({ s }: { s: Signal }) {
  return (
    <li className="flex min-w-0 items-start gap-2 text-sm">
      <DirectionChip s={s} />
      <span className="min-w-0">
        <span className="block">{s.title}</span>
        <span className="block text-xs text-muted-foreground">
          {s.date} / {s.kpi_impacted} /{" "}
          <a
            href={s.source_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open source for ${s.title} (new tab)`}
            className="text-lift underline"
          >
            Open source
          </a>
        </span>
      </span>
    </li>
  );
}

export function BacktestReadouts({
  playing,
  cursor,
  price,
  near,
  selected,
  shownBp,
  shownIdx,
  stats,
  lastQuote,
  afterLastQuote,
}: {
  playing: boolean;
  cursor: number;
  price: ReturnType<typeof priceAt>;
  near: { items: Signal[]; omitted: number };
  selected: number | null;
  shownBp: BreakingPoint | null;
  shownIdx: number;
  stats: ReturnType<typeof breakingPointStats> | null;
  lastQuote: PricePoint | null;
  afterLastQuote: boolean;
}) {
  return (
    <div aria-live={playing ? "off" : "polite"} className="mt-5 grid gap-4 min-[560px]:grid-cols-2">
      <section className="min-w-0 border border-border p-4">
        <h3 className="text-sm font-semibold text-foreground">At the cursor</h3>
        <p className="mt-2 font-display text-lg">{fmtDate(cursor)}</p>
        <p className="text-sm text-muted-foreground">{regimeAt(cursor) ?? "Outside regime data"}</p>
        <p className="mt-1 text-sm">
          {price.value === null ? (
            <span className="text-muted-foreground">Price: outside quoted range</span>
          ) : (
            <>
              Price: {fmtPrice(price.value)}
              {price.kind === "est" && <span className="text-muted-foreground"> est.</span>}
            </>
          )}
        </p>
        <ul className="mt-3 space-y-2">
          {near.items.map((s) => (
            <SignalLine key={s.id} s={s} />
          ))}
        </ul>
        {near.items.length === 0 && (
          <p className="mt-3 text-sm text-muted-foreground">No signals within ±3 days.</p>
        )}
        {near.omitted > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">+{near.omitted} more</p>
        )}
      </section>
      <section className="min-w-0 border border-border p-4">
        {shownBp && stats ? (
          <>
            <h3 className="text-sm font-semibold text-foreground">
              Breaking point {shownIdx + 1} of {breakingPoints.length}
            </h3>
            <p className="mt-2 font-display text-lg">{fmtDate(toMs(shownBp.date))}</p>
            {selected === null && (
              <p className="text-xs text-muted-foreground">
                {daysBetween(shownBp.date, toIso(cursor))} days since
              </p>
            )}
            <p className="mt-1 text-sm">{stats.signal?.title ?? shownBp.shortLabel}</p>
            {stats.signal && (
              <a
                href={stats.signal.source_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open source for ${stats.signal.title} (new tab)`}
                className="text-xs text-lift underline"
              >
                Open source
              </a>
            )}
            <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Same-KPI Risk-up, 30 days before</dt>
                <dd className="font-mono">
                  {stats.riskUp}{" "}
                  <span className="text-xs text-muted-foreground">({stats.highRiskUp} high)</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Price at event</dt>
                <dd className="font-mono">
                  {stats.price === null ? (
                    <>
                      <span
                        className="text-muted-foreground"
                        title={
                          afterLastQuote && lastQuote
                            ? `Last quote ${fmtDate(toMs(lastQuote.date))}: ${fmtPrice(lastQuote.value)}`
                            : undefined
                        }
                      >
                        n/a
                      </span>
                      {afterLastQuote && lastQuote && (
                        <span className="mt-0.5 block font-sans text-[11px] leading-tight text-muted-foreground">
                          Last quote {fmtDate(toMs(lastQuote.date))}: {fmtPrice(lastQuote.value)}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      {fmtPrice(stats.price)}{" "}
                      <span className="text-xs text-muted-foreground">est.</span>
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Change 90 days later</dt>
                <dd className="font-mono">
                  {stats.change90 === null ? (
                    <span className="text-muted-foreground">n/a</span>
                  ) : (
                    <>
                      {stats.change90 > 0 ? "+" : ""}
                      {stats.change90}% <span className="text-xs text-muted-foreground">est.</span>
                    </>
                  )}
                </dd>
              </div>
            </dl>
            <h4 className="mt-4 text-sm font-semibold">
              Prior same-KPI high-confidence Risk-up signals (30 days before; breaking-point signals
              excluded)
            </h4>
            {stats.warnings.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">
                No eligible same-KPI high-confidence Risk-up signals in the 30 days before.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {stats.warnings.map((s) => (
                  <SignalLine key={s.id} s={s} />
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No breaking point before the cursor yet.</p>
        )}
      </section>
    </div>
  );
}
