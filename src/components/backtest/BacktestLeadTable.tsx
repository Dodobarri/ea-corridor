import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { breakingPoints } from "@/data/backtest";
import { leadSummary, type leadRows, type signalNoiseCheck } from "@/lib/backtestModel";

export function BacktestLeadTable({
  rows,
  noise,
  selected,
  onSelectBp,
}: {
  rows: ReturnType<typeof leadRows>;
  noise: ReturnType<typeof signalNoiseCheck>;
  selected: number | null;
  onSelectBp: (index: number) => void;
}) {
  return (
    <>
      <p className="mt-6 text-sm font-medium text-foreground">{leadSummary(rows)}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Base-rate context (same KPI; breaking-point signals excluded): {noise.outsideWindow} of{" "}
        {noise.totalHighRiskUp} eligible high-confidence Risk-up signals occurred outside any
        same-KPI 60-day pre-breaking-point window ({noise.inWindow} inside).
      </p>
      <div className="mt-3 max-w-full overflow-x-auto border border-border bg-card">
        <Table className="min-w-[720px]">
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead>Event</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>First eligible same-KPI High Risk-up signal (60 days before)</TableHead>
              <TableHead>Days before (same signal)</TableHead>
              <TableHead>Price change 90 days after (est.)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const isSel = selected !== null && breakingPoints[selected]?.id === r.id;
              const pick = () => {
                onSelectBp(breakingPoints.findIndex((b) => b.id === r.id));
              };
              return (
                <TableRow
                  key={r.id}
                  onClick={pick}
                  className={`cursor-pointer ${isSel ? "bg-accent outline outline-2 -outline-offset-2 outline-lift" : "hover:bg-accent"}`}
                >
                  <TableCell>
                    <button
                      type="button"
                      aria-pressed={isSel}
                      aria-label={`Show ${r.label} on chart`}
                      onClick={(event) => {
                        event.stopPropagation();
                        pick();
                      }}
                      className="text-left underline underline-offset-4"
                    >
                      {r.label}
                    </button>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs tabular-nums">
                    {r.date}
                  </TableCell>
                  <TableCell className="whitespace-normal text-xs">
                    {r.firstWarning ? (
                      <>
                        <span className="mr-2 font-mono tabular-nums text-muted-foreground">
                          {r.firstWarning.date}
                        </span>
                        <span>{r.firstWarning.title}</span>
                      </>
                    ) : (
                      <span className="text-muted-foreground">None</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {r.leadDays === null ? (
                      <span className="text-muted-foreground">
                        No eligible same-KPI High Risk-up signal
                      </span>
                    ) : (
                      `${r.leadDays} days`
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs tabular-nums">
                    {r.change90 === null ? (
                      <span className="text-muted-foreground">n/a</span>
                    ) : (
                      `${r.change90 > 0 ? "+" : ""}${r.change90}% est.`
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
