# Quota threshold recalibration proposal

**Status: IMPLEMENTED DESIGN WITH AN EXPLICITLY ILLUSTRATIVE Q4-2025 EXAMPLE — the original proposal is retained below as design history.**

**Evidence caveat:** This is AI-assisted analysis of the frozen public-source case. No human or domain-expert validation has occurred. A domain owner must choose the operational metric, scope, period rule, and any materiality tolerance before real use; the populated Q4 row is only an explicitly illustrative example.

## Implementation addendum (2026-12-21)

The user approved implementation of the period-, metric-, and scope-aware design and subsequently selected the Q4-2025 example for the current illustration. The following changes are applied:

- `src/data/scenarios.ts` defines `AllocationMetric`, `AllocationSide`, `AllocationObservation`, and evidence-review metadata. The active `quarterly-allocation` trigger retains null legacy `operator`, `threshold`, `unit`, `window`, `currentValue`, and `lastUpdated` fields.
- Its `allocationObservation` has `context: "illustrative_example"`. Expected and observed sides both use `announced_allocation` / `DRC_total`, period **2025-10-16 through 2025-12-31**, and **18,125 t**. The expected side records a `user_confirmed_assumption` with an explicit decision note: this is not an independently published expected base. The observed side records AI-assisted source inspection of Glencore’s Q3 report, an excerpt, and supporting `sig-043`/`sig-050`/`sig-055` references; this is not human/domain validation.
- `src/lib/allocationObservation.ts` purely evaluates like-for-like evidence and rejects missing/mismatched evidence or URL-only proof. For this illustration it returns `within_expected_base`, zero shortfall, and `reviewRequired: true` because illustrative examples always require analyst review. `src/lib/scenarioDetail.ts` renders **Illustrative example — Within expected base (DRC_total, 2025-10-16 to 2025-12-31); analyst review required**; no legacy allocation progress bar renders.
- `strategicReserveTonnes` and `materialityToleranceRatio` remain null. Observation `lastUpdated` is `2025-10-29`; trigger readings/update dates remain null. Every scenario remains dormant with null owner, lead-time, reversibility, statusSince, and decide-by fields. No live value, tolerance, owner, automatic scenario fire, or action execution was added.
- Below-80% hydroxide payable share is now explicitly **adverse** for Tightening; at/above 80% is an illustrative Stability condition. The two-consecutive-quarter and seven-day thresholds are unchanged. Incomplete or invalid observation evidence returns `not_evaluated` with review required.
- Focused allocation, scenario, geographic-key/fallback, cap-20 timeline, accessibility, CSP, and browser regressions were added. Final full-suite and document/PDF results are recorded in `implementation-changelog.md`.

The original sections below preserve the design analysis and approval history. Statements that no code/data had changed, or that all active observation fields were null, were true only before the later implementation and Q4-example addenda. Real operational use still requires separate sourced period observations and domain decisions on materiality tolerance, ownership, and review dates; the populated Q4 row is explicitly illustrative and is not those decisions.

## Historical proposal sections — not current implementation state

## 1. Current state at proposal time

- `src/data/scenarios.ts` defines the Tightening trigger `quarterly-allocation` with operator `<`, threshold `24150`, unit `t`, and window `quarter`.
- Its `currentValue` and `lastUpdated` are null; the scenario is dormant with null `statusSince`. Owner, lead-time, reversibility, and decide-by fields are also null.
- The KPI and scenario copy in `src/data/caseData.json`, plus the caveat in `src/components/ScenarioTree.tsx`, labels `24,150 t` analyst-derived and miscalibrated.
- The source-backed figures are:
  - 2026 total: **96,600 t = 87,000 t base + 9,600 t strategic reserve**; 2027 is subject to quarterly adjustments.
  - Q4-2025 allocation: **18,125 t = 3,625 + 7,250 + 7,250**, covering the regime from 16 October through December—not a full calendar quarter.
- `src/lib/scenarioDetail.ts` currently renders a simple `currentValue / threshold` progress ratio. That ratio does not encode period, producer scope, metric type, or the direction of risk.

## 2. Why the current trigger is not decision-ready

1. **It mixes total and base quantities.** `96,600 / 4 = 24,150` includes the 9,600 t strategic reserve, which is discretionary and is not established as a guaranteed quarterly allocation.
2. **It mixes period lengths.** A full-quarter threshold is compared with the partial Q4-2025 allocation period. Being below 24,150 t is therefore not, by itself, evidence of tightening.
3. **It mixes possible metrics.** Announced quota allocation, verified exports, and producer compliance are different measurements. `sig-091` reports zero exports by KCC/Mutanda; that must not be compared with a DRC-wide allocation total.
4. **It lacks scope and provenance fields.** A valid comparison needs producer/geography, period start/end, metric type, expected value, observed value, and source references for both sides.
5. **It lacks an approved materiality rule.** Any tolerance—such as 5% or 10%—would be another analyst choice, not a published ARECOMS rule.

The existing “miscalibrated” label remains appropriate, but the reason is more specific than “18,125 is below 24,150”: **the comparison is not period-, metric-, or scope-aligned.**

## 3. Options considered

| Option | Rule | Benefit | Limit | Recommendation |
|---|---|---|---|---|
| A. Retain 24,150 t | Annual total including strategic reserve divided by four | Simple to explain as a historical illustration | Not period- or reserve-aligned; unsuitable for operational decisions | Keep only as a labeled historical illustration; do not use as a trigger |
| B. Use 21,750 t | 2026 base `87,000 / 4` for a full quarter | Removes the discretionary reserve from the base reference | Still invalid for partial periods and does not distinguish allocation from exports | Use only as a full-quarter base reference within option C |
| C. Period- and scope-aware comparison | Compare the same metric and producer/geography over the same period against a sourced expected base | Handles partial periods, reserve separation, and null evidence honestly | Requires new fields, source data, and domain-owner decisions | **Recommended design direction** |
| D. Event-only review | Use documented revocation, suspension, or blockade events without a numeric allocation threshold | Avoids false precision | Misses gradual allocation shortfalls | Keep as a complementary trigger, not a replacement for allocation monitoring |

## 4. Recommended design

Use **option C**, with **option B as the full-quarter base reference** and **option D as a separate event trigger**. Retire `24,150 t` from decision logic while retaining it in historical documentation as the superseded illustration.

### Default monitoring rule proposed for approval

- **Metric:** DRC-wide announced quota allocation, not exports and not producer compliance.
- **Expected base:** sum the sourced base allocations for the exact period being evaluated.
- **Observed value:** sourced announced allocation for that same period and scope.
- **Strategic reserve:** track separately; include it only when a source assigns it to the same period and scope.
- **Shortfall:** `expected base − observed allocation` when both are present and comparable.
- **Review outcome:** any verified shortfall prompts analyst review; it does not automatically fire a scenario or execute an action.
- **Materiality tolerance:** null until a domain owner approves one. Do not invent a 5% or 10% rule.
- **Scenario status:** remains dormant until an analyst records a review decision with owner and date.

Producer-level export compliance should be a **separate future trigger** with producer scope, allocated quota, verified exports, and period fields. It must not reuse the DRC-wide allocation comparison.

### Worked examples

| Case | Expected base | Observed value | Correct interpretation |
|---|---:|---:|---|
| Q4-2025 DRC-wide allocation, 16 Oct–31 Dec | 18,125 t | 18,125 t announced allocation | No allocation shortfall on these figures; do not compare this partial period with a full-quarter threshold |
| Full 2026 quarter, only if base remains evenly distributed | 21,750 t (`87,000 / 4`) | Null | Not evaluated; the even-distribution assumption and observed allocation both require sources |
| Strategic reserve | Tracked separately | Null unless assigned | Do not add 9,600 t to expected quarterly base without a period-specific source |
| KCC/Mutanda exports | Producer-specific allocated quota required | Zero Q4 exports reported by Glencore | Evaluate only against the matching producers, period, and allocation scope—not against DRC-wide 18,125 t |
| 2027 period | Null until quarterly adjustment is sourced | Null | Not evaluated; do not reuse the 2026 base automatically |

## 5. Conceptual schema—not applied

```ts
type AllocationMetric = "announced_allocation" | "verified_exports";

interface AllocationObservation {
  metric: AllocationMetric;
  scope: string;                 // e.g. "DRC_total" or a specific producer
  periodStart: string;           // ISO date
  periodEnd: string;             // ISO date
  expectedBaseTonnes: number | null;
  observedTonnes: number | null;
  strategicReserveTonnes: number | null;
  expectedSourceUrl: string | null;
  observedSourceUrl: string | null;
  lastUpdated: string | null;
  materialityToleranceRatio: number | null; // null until approved
}
```

Conceptual evaluation:

```text
if metric, scope, or period is missing or mismatched:
  result = not_evaluated
if expected base or observed value or either source is missing:
  result = not_evaluated
if observed value < expected base:
  result = below_expected_base → analyst review, not automatic action
otherwise:
  result = within_expected_base
```

This evaluation is separate from the existing `dormant / approaching / fired` scenario status. An adapter would be required; the current `triggerReadout` and `triggerProgress` helpers must not silently treat the new observation as a simple ratio.

## 6. Implementation steps only after approval

1. Record the domain owner’s choices for metric, scope, period rule, reserve treatment, and materiality.
2. Add a period/scope-aware observation model rather than overloading `currentValue` and a single static threshold.
3. Update `triggerReadout`, `triggerProgress`, KPI/scenario copy, and `ScenarioTree` so null and non-comparable states cannot render as live readings.
4. Keep all current readings null and scenarios dormant until sourced observations and an analyst review exist.
5. Add tests for:
   - partial Q4-2025 period arithmetic and no false shortfall;
   - full-quarter base of 21,750 t only under the stated assumption;
   - strategic reserve exclusion unless period-assigned;
   - null observed values and missing sources returning `not_evaluated`;
   - producer/DRC and allocation/export scope mismatches being rejected;
   - 2027 adjustments requiring a new expected base;
   - no automatic scenario firing or action execution.
6. Preserve all AGENTS.md-protected filtering, matching, playback, and presentation mechanics.

## 7. Decisions required from the domain owner / user

1. Should the first trigger monitor DRC-wide announced allocations, producer exports, or producer compliance?
2. What exact period and publisher source qualify each expected and observed value?
3. Should any materiality tolerance apply, and who approves it?
4. Who owns the review, decide-by date, and any resulting action?
5. Should the superseded 24,150 t illustration remain visible in historical documentation only?

## 8. Verification performed for this proposal

Read-only inspection covered `src/data/scenarios.ts`, `src/data/scenarios.test.ts`, `src/lib/scenarioDetail.ts`, the quota copy in `src/data/caseData.json`, and `src/components/ScenarioTree.tsx`. Independent arithmetic checks confirm `96,600 / 4 = 24,150`, `87,000 / 4 = 21,750`, and `3,625 + 7,250 + 7,250 = 18,125`.

Those no-edit/no-test statements describe the original document-only proposal. Implementation edits and tests are recorded in the addendum above and in `implementation-changelog.md`.
