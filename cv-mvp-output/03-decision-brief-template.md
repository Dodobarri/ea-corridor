# EA-Corridor — decision brief

**Status:** Frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.\
**Review:** AI-assisted reviews only; no human/domain validation. All 16 wording corrections are applied; the `sig-083` URL-only correction preserves its historical caveat. The allocation row is an explicitly illustrative Q4-2025 example (2025-10-16 through 2025-12-31; expected = observed = 18,125 t), returning `within_expected_base` with analyst review required. See [`04/implementation-changelog.md`](04/implementation-changelog.md) and [`02-remaining-80-review.md`](02-remaining-80-review.md); earlier `02-*` files are dated evidence.\
**Case:** DRC ARECOMS cobalt quota regime · **Focus:** Quota Compliance Risk\
**Date:** [TBD] · **Author:** Edoardo Barca, from CORRIDOR Project · **Forum:** pre-executive sourcing review, [TBD]\
**Assumed user:** downstream cobalt procurement analyst (not interviewed)

## Recommendation — options, NOT executed actions

- **Posture:** ☐ Prepare to switch ☐ Monitor ☐ Rebuild spot buying
- **Options:** ☐ Pre-qualify Indonesian MHP/recycled suppliers ☐ 3-month inventory buffer ☐ Renegotiate payables ☐ Lock quota-backed volumes
- **Owner / lead time / decide-by:** unset · **Executed:** No · **Operational impact claimed:** None

## Evidence — core five

| # | Signal | Narrowed claim from AI-assisted inspection | Source / status |
|---|---|---|---|
| S1 | [sig-003](https://www.iea.org/policies/28969-temporary-suspension-of-cobalt-export-from-the-democratic-republic-of-congo) | Decision 001/ARECOMS/2025 suspended DRC cobalt exports from 22 Feb until 21 Jun 2025 | IEA; core; living page |
| S2 | [sig-043](https://www.iea.org/policies/29138-drc-arecoms-decision-no-0042025-cobalt-quota-system) | Suspension extended to 15 Oct 2025; quotas from 16 Oct. Q4-2025 = 18,125 t; 2026 = 96,600 t (87,000 + 9,600); 2027 adjustable | IEA; corrected title; core |
| S3 | [sig-050](https://bankable.africa/en/mining/1310-1826-in-drc-cobalt-quota-shake-up-cmoc-wins-the-largest-share-and-a-major-headache) | Q4 quotas allocated to 21 companies; CMOC 6,500 t, Glencore 3,925 t; pro-rata on 2022–2024 exports | bankable.africa; secondary; core |
| S4 | [sig-091](https://www.glencore.com/media-and-insights/news/full-year-2025-production-report) | KCC/Mutanda exported zero cobalt in Q4; quotas usable to 31 Mar 2026; FY2026 guidance `n/a` due to uncertainty, not established withdrawal | Glencore FY2025; corrected title; self-report; core |
| C1 | [sig-055](https://www.glencore.com/media-and-insights/news/third-quarter-2025-production-report) | Glencore reports 22% quota share, sufficient inventories and intent to export per allocations; copper prioritised only “where it makes sense” | Glencore Q3; corrected conditional title; contradicting/uncertain; self-report |

**Appendix/exclusions:** `sig-069`/`sig-073` are session-reported appendix only. `sig-079` has a corrected title/URL but stays outside the core because resumption was announced and implementation uncertain; its original URL was 404. `sig-083` has a URL-only correction; its title and historical blocked outcome are unchanged, with no verification upgrade. AI-assisted review records 92 outcomes: 76 inspected (60 as stated + 16 corrections, all applied), 16 blocked at review time (14 still access-blocked after the `sig-079`/`sig-083` URL corrections), 0 rejected; the newest 80 rows are single-session, not independently replicated. Details: [`02-provenance-log.md`](02-provenance-log.md), [`02-remaining-80-review.md`](02-remaining-80-review.md), and [`04/implementation-changelog.md`](04/implementation-changelog.md).

## Confidence and uncertainty

**Overall:** [Low / Medium / High — justification: TBD]. AI-assisted review: 92 outcomes — 76 inspected (60 as stated + 16 corrections, all applied), 16 blocked at review time, 0 rejected; 14 access-blocked remain. The newest 80 rows are single-session, not independently replicated. Classifications and KPI statuses remain unvalidated or analyst-assigned. The Q4 allocation row is illustrative `within_expected_base`, with analyst review required—not live evidence.

## Assumptions

1. `18,125 t` = source-backed Q4-2025 allocation (`3,625 + 7,250 + 7,250`), hardcoded in the KPI string.
2. `96,600 t` = 2026 total (`87,000` base + `9,600` strategic); 2027 subject to quarterly adjustments.
3. `24,150 t` = former analyst-derived `96,600 ÷ 4`, historical only. The active trigger instead holds an illustrative Q4-2025 observation (2025-10-16 through 2025-12-31; `announced_allocation` / `DRC_total`; expected = observed = `18,125 t`). Expected is a user-confirmed assumption, not a published base; observed is AI-assisted inspected Glencore evidence (`sig-043`/`sig-050`/`sig-055`). Result: `within_expected_base`, zero shortfall, analyst review required; no progress bar or automatic action. Reserve, tolerance, owner, and decide-by remain null; operational use needs separate sourced observations and domain decisions.
4. Trigger readings/update dates are null and scenarios dormant; owner, lead-time, reversibility, and decide-by are unset. Below-80% payables are adverse for Tightening; at/above 80% is an illustrative Stability condition.

## Alternative explanation — analyst inference

Administrative market management with implementation friction is plausible: `sig-055` reports sufficient inventories, export intent, and conditional copper priority; unused quotas remain usable to 31 Mar 2026 (`sig-091`). `sig-072`'s test-cargo report tensions with `sig-091`; domain review is pending. Zero exports may reflect delays rather than quota denial.

## Review triggers

- **Evidence first:** the Q4 row is illustrative `within_expected_base`, not a live or published threshold; operational use requires separate sourced observations and domain decisions on tolerance, owner, and decide-by. Former `24,150 t` is historical only; see the [threshold design record](04/threshold-recalibration-proposal.md).
- **Tightening strengthens if:** a sourced, period/metric/scope-aligned allocation shortfall is confirmed or revocations are issued; no numeric tripwire is inferred from the Q4 illustration.
- **Alternative strengthens if:** carry-over is verifiably used by 31 Mar 2026, Glencore issues FY2026 guidance, or 2027 adjustments leave the total unchanged.
- **Next review:** [TBD]

## Sign-off

Analyst: [TBD] · Reviewer: [TBD] · Date: [TBD] · Validation: **planned — no sessions conducted**
