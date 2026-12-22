# EA-Corridor — technical appendix

**Status:** Frozen illustrative case · AI-assisted corpus and review · not operational, predictive, or validated.

## Review and attribution provenance

All source reviews referenced here were AI-assisted agent reviews using web tools. No human or domain-expert validation has occurred. “Main-review pass” means a separate AI-assisted agent pass, not human replication. User validation remains planned; no sessions, participants, quotes, or usability results exist.

The original hackathon team created the origin project. **Edoardo Barca, from CORRIDOR Project**, is the named editor of the current EA-Corridor edition. The personal coding claim is **“I directed and reviewed AI-assisted changes”**, not sole original authorship or line-by-line engineering credit. Other teammates remain unnamed pending consent.

## 1. What the application is

EA-Corridor is a browser-based decision-support prototype for exploring a frozen cobalt-supply-chain case. It organizes 92 dated signals around six analyst-defined KPIs, scenario ladders, a retrospective timeline, and a scripted product walkthrough. It is intended to demonstrate how an analyst could move from a decision question to linked evidence and a reviewable brief.

It does **not** ingest live data, run a forecasting model, execute recommendations, validate source classifications, or measure operational performance. All corpus material is public/unclassified. The current deployment configuration is present, but no public production URL is claimed.

## 2. Architecture and data flow

| Layer | Current implementation | Evidence |
|---|---|---|
| Application shell | React/TanStack Start routes with a shared header, footer, and root outlet | `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/components/ProductShell.tsx` |
| Frozen corpus | Typed static JSON/TypeScript data; no database or remote ingestion | `src/data/caseData.json`, `src/data/caseData.ts` |
| Decision model | Six KPIs, scenario definitions, chain-map rows, and explicit signal IDs | `src/data/caseData.json`, `src/data/scenarios.ts` |
| Pure presentation logic | Browser-safe filtering, matching, overview splitting, scenario detail, URL-backed tab/filter state, and retrospective backtest helpers | `src/lib/*` |
| Runtime validation | Fail-fast structural validation for the frozen corpus, geography, and presentation-local demo snapshots; known evidence conflicts remain visible as unresolved flags | `src/lib/frozenDataValidation.ts`, `src/lib/evidenceFlags.ts` |
| Retrospective timeline | Five quoted price points and six breaking points evaluated against frozen signals | `src/data/backtest.ts`, `src/lib/backtestModel.ts`, `src/components/Backtest.tsx` |
| Scripted demonstration | Presentation-local playback state, timers, local vector geography, fonts, and signal snapshots; no external requests during scripted playback | `src/presentation/PresentationShell.tsx`, `src/presentation/PresentationEntry.tsx`, `src/presentation/DemoWorldMap.tsx`, `src/presentation/demoSignals.json`, `src/presentation/mapPlayback.ts`, `public/fonts/` |
| Maps | Scripted demo uses local vector geometry; native Leaflet loads dynamically after hydration and may request configured OSM/CARTO tiles after the finale; map-parent filters feed both markers and summaries | `src/components/GeoChainMap.tsx`, `src/presentation/MapPhase.tsx`, `src/presentation/DemoWorldMap.tsx` |
| Runtime/configuration | SSR Worker serves the application with request-scoped AsyncLocalStorage error capture, per-request nonce-based production CSP, baseline headers, and stricter standalone error policies; Worker and private package name are `ea-corridor` | `src/server.ts`, `src/start.ts`, `src/lib/server-request-context.ts`, `src/lib/securityHeaders.ts`, `src/lib/server-error-capture.ts`, `cloudflare.config.ts`, `package.json` |

**Flow:** frozen JSON → typed data helpers → route/tab components → shared filtered corpus → signal drawer, KPI summaries, scenario comparison, or retrospective timeline → analyst-authored brief outside the application.

There is no operational write-back path. The brief templates in this package are documents, not application transactions.

## 3. Current frozen-data audit

A fresh Python audit of the post-patch `src/data/caseData.json` found:

- Top-level keys: `signals`, `kpis`, `scenarios`, `chain_map`; the unused monthly `prices` index is absent.
- 92 signals with unique, sequential explicit IDs `sig-000` through `sig-091`.
- Signal dates from `2025-01-02` through `2026-01-29`.
- Zero signals referencing a KPI absent from the six-KPI set.
- Zero missing/non-HTTP `source_url` fields; 26 distinct publisher strings.
- URL presence is not evidence that a source supports a claim.

All provenance reviews are AI-assisted; no human or domain-expert validation has occurred. Dated history: an earlier 12-signal quota-slice review inspected 11 cited sources with narrowed claims supported (8 as stated + 3 wording-correction outcomes, since applied) and one original URL blocked by HTTP 404 (`sig-079`, later corrected). A later 80-signal review ([`02-remaining-80-review.md`](02-remaining-80-review.md)) inspected 65 cited sources with narrowed claims supported (52 as stated + 13 wording-correction outcomes), 15 blocked, 0 rejected — every new row single-session AI-assisted evidence with no independent replication. Per the APPROVAL ADDENDUM in that report, all 13 new wording corrections and the `sig-083` URL-only replacement are now applied in `src/data/caseData.json` (with `sig-035`/`sig-038`/`sig-065` synchronized in `src/presentation/demoSignals.json`; `sig-030`'s registered ellipsis preserved within the existing sentence). Combined: all 92 signals have a recorded AI-assisted outcome — 76 inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected. Of the 16 historical blocked outcomes, `sig-079` and `sig-083` now have approved corrected URLs; 14 access-blocked outcomes remain unresolved (the historical 16-blocked count is unchanged). Source inspection is distinct from classification validation and from independent replication. The corrections for `sig-043`, `sig-055`, `sig-079`, and `sig-091` remain applied; `sig-079` has a corrected URL/title but remains outside the core demo because resumption was announced and implementation remained uncertain. `sig-083` has an approved corrected URL (URL-only replacement; title unchanged; historical blocked/partial-corroboration outcome preserved — no verification upgrade).

Core demonstration cut: **`sig-003`, `sig-043`, `sig-050`, `sig-055`, `sig-091`**. `sig-069` and `sig-073` are optional session-reported appendix material only; the separate main automated reader was blocked, and no mirror/archive/proxy retry is authorized. The 80-signal review leaves the core five unchanged. Flags still pending domain review: the `sig-072` vs `sig-091` cross-source tension (test cargo vs zero Q4-2025 exports) and the Kalando/Kalondo/Mulondo place-name inconsistency.

### Quota wording now in the corpus

- `96,600 t` is the 2026 total: `87,000 t` base plus `9,600 t` strategic reserve; 2027 is subject to quarterly adjustments.
- `18,125 t` is the source-backed Q4-2025 allocation: `3,625 + 7,250 + 7,250`.
- The former `24,150 t` figure (`96,600 / 4`, analyst-derived) appears only as historical documentation. The allocation-observation design from [`threshold-recalibration-proposal.md`](04/threshold-recalibration-proposal.md) (retained as design history) is **implemented** with an explicitly illustrative Q4-2025 example: 2025-10-16 through 2025-12-31, both sides `announced_allocation` / `DRC_total`, expected = observed = **18,125 t**. The expected side is a user-confirmed assumption, not an independently published expected base; the observed side records AI-assisted inspection of Glencore’s Q3 report and supporting `sig-043`/`sig-050`/`sig-055` references. Strategic reserve and materiality tolerance remain null. The pure helper returns `within_expected_base`, zero shortfall, and `reviewRequired: true` because the context is illustrative. Below-80% payable share is adverse for Tightening; at/above 80% is an illustrative Stability condition; two-quarter and seven-day thresholds are unchanged.

## 4. Scenario and retrospective-timeline state

`src/data/scenarios.ts` now contains no hardcoded `currentValue` overrides, no `approaching` status, and no populated `statusSince`. All trigger readings/update dates are null, all statuses are dormant, and `decideBy`, action owner, lead time, and reversibility fields are null. These are deliberate empty decision fields, not live computations.

`currentStage()` in `src/data/scenarios.ts` returns only an explicitly fired stage; readings and observation examples never infer Baseline or another current stage. `ScenarioTree.tsx` therefore displays **Not evaluated**. Tightening remains the default scenario only for exploration, not as an assessed current state.

The `quarterly-allocation` trigger implements the allocation-observation schema with null legacy `operator`, `threshold`, `unit`, and `window`. Its `allocationObservation` has `context: "illustrative_example"` and matching expected/observed sides (`announced_allocation` / `DRC_total`, 2025-10-16 through 2025-12-31, 18,125 t). The expected side has a `user_confirmed_assumption` review with an explicit decision note; the observed side has an AI-assisted `supported` review, an inspected excerpt, a Glencore source URL, and supporting signal IDs. `strategicReserveTonnes` and `materialityToleranceRatio` are null; observation `lastUpdated` is `2025-10-29`, while trigger `currentValue`/`lastUpdated` remain null. `evaluateAllocationObservation` checks metric/scope/period/value/source and review metadata, rejects URL-only evidence, and returns `within_expected_base` with zero shortfall and `reviewRequired: true` for this illustration. `triggerReadout` returns `Illustrative example — Within expected base (DRC_total, 2025-10-16 to 2025-12-31); analyst review required`; `triggerProgress` returns null and no legacy allocation progress bar renders. The scenario remains dormant and no action fires automatically. Incomplete or invalid evidence returns `not_evaluated` with review required; tolerance and strategic reserve never suppress review, change scenario status, or execute an action.

`src/data/backtest.ts` is explicitly retrospective. It contains five price points and six breaking points. `bp-5` is labeled **“Resumption announced”**, its regime is **“Quota exports (resumption announced)”**, and the quota-regime boundary is 2025-10-16. `src/lib/backtestModel.ts` describes patterns within the frozen corpus; it does not claim out-of-sample validation or predictive performance. Proxy trigger-fire rows were removed. Exploratory recall uses the same eligible same-KPI High Risk-up signal for display and lead-day statistics, excludes signals designated as breaking points to prevent circular recall, normalizes price dates to calendar days, and breaks equal-date ties by ID. The current result is **2/6 with median 54 calendar days**, not a validated performance measure. `selectEventsInWindow()` independently combines inclusive window eligibility, ascending date/ID ordering, and `TIMELINE_EVENT_CAP = 20`; the full window displays 20 of 92 signals and reports 72 signals and 0 breaking points omitted.

The separate backtest `PricePoint` type remains in `src/data/backtest.ts`; only the unused monthly corpus `PricePoint`/`prices` export was removed from `src/data/caseData.ts`.

## 5. Presentation mechanics that must remain intact

The implementation preserves the repository’s AGENTS.md constraints:

- Overview-only value splitting and shared frozen-corpus stage matching remain in browser-safe helpers. Optional direct-node/pool keys are mutually exclusive and validated; stage matching is always required, unkeyed signals use fallback, and no real geographic mappings are populated.
- Map markers and the stepper use the same case-insensitive stage matching; approved keys may narrow but never replace that stage check. Current counts are stage-level, not precise geolocation.
- Map direction/confidence filters are applied once in the map parent; the resulting corpus feeds popup matching and stage summaries.
- Backtest event selection remains in a browser-safe helper within the displayed window, with deterministic date/ID ordering, the hard cap of 20, and a rendered omitted count.
- Signal Feed family/dropdown filtering intersects through its helper; KPI selection is shared with overview navigation, while direction/confidence remain feed-local.
- `ProductShell` retains the shared header/footer around the root outlet and reserves responsive header space.
- Playback state and timers remain inside the presentation shell with viewport activation and cleanup; scripted interactions do not invoke dashboard logic. Scripted playback uses local assets and makes no external requests during playback.
- Demo geography and eligible snapshots remain presentation-local; native Leaflet is dynamically loaded after hydration; the untouched dashboard renders natively after the finale and may then load its configured OSM/CARTO tiles.

`src/routeTree.gen.ts` is generated and must not be hand-edited.

## 6. Runtime, metadata, and security boundary

- `cloudflare.config.ts` names the Worker `ea-corridor`; `package.json` and the lockfile use the same private package name. This is configuration, not evidence of deployment.
- `src/routes/__root.tsx` carries EA-Corridor metadata and the attribution **Edoardo Barca, from CORRIDOR Project**.
- `src/routes/index.tsx` no longer emits `SITE_URL`, `og:url`, `og:image`, image dimensions, `twitter:image`, or the old workers.dev social URL. It uses `twitter:card: summary`.
- `src/components/Wordmark.tsx` displays EA-Corridor and the current attribution; `src/styles.css` includes responsive wrapping.
- The Worker configuration includes observability/redaction settings. `src/server.ts` uses request-local `AsyncLocalStorage` capture, resets rejected dynamic imports, and applies baseline headers plus a per-request nonce-based production CSP through TanStack Router `ssr.nonce`; `src/start.ts` preserves a stricter script-free CSP on the standalone error path. Development alone allows local HMR exceptions, and inline styles remain allowed for React/D3. This is not authentication, authorization, classified-data handling, tenant isolation, or a formal security certification; see [`SECURITY.md`](../SECURITY.md).

## 7. Honest Data / Logic / Action / Security mapping

| Dimension | Implemented | Partial or illustrative | Not implemented / not established |
|---|---|---|---|
| **Data** | Static typed corpus; explicit signal IDs; publisher/URL fields; KPI links; all 16 wording-correction outcomes applied (including material `sig-015`/`026`/`035`/`065`); `sig-079` and `sig-083` corrected URLs | AI-assisted reviews record an outcome for all 92 signals: 76 inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected; latest 80 rows single-session with no independent replication; 14 access-blocked outcomes remain unresolved; KPI statuses and values are frozen analyst inputs | Live ingestion, database, source-change monitoring, human/domain validation, independent replication, classification validation |
| **Logic** | Deterministic typed helpers for filtering, matching, selection, URL state, scenario display, capped retrospective event selection, runtime data validation, geographic-key validation/fallback, and like-for-like allocation-observation evaluation; coupled unit/component/E2E tests | Hardcoded KPI statuses; null/dormant scenario fields with Not-evaluated current stage; the Q4 allocation row is an illustrative expected = observed = 18,125 t example returning `within_expected_base` with review required (former `24,150 t` historical only); exploratory recall currently 2/6, median 54 days; real geographic mappings and operational observations remain unpopulated | Live risk scoring, forecasting, causal inference, out-of-sample validation, generalization beyond this case, live allocation values, automatic actions |
| **Action** | Recommendation options and external brief templates, plus a [verified one-page A4 PDF](03-decision-brief-print.pdf) for analyst review | Owners, lead times, decide-by dates, reversibility, and next review are null/TBD | Recommendation execution, workflow integration, write-back, measured decision impact |
| **Security** | Public/unclassified material; source links; confidence labels; Worker redaction; request-scoped error capture; baseline headers; per-request nonce-based production CSP and stricter error-page CSP; public read-only threat model in `SECURITY.md`; local audit reports 0 vulnerabilities | AI-assisted source review only; confidence is an unvalidated classification; inline styles remain allowed; serializer/dependency supply chain and deployed configuration are not formally audited; remote CI has not run | Authentication, authorization, classified handling, operational monitoring, incident response, formal human security review |

## 8. Verification actually run

Earlier integration and Apply-pass results are retained as history; the final gap-resolution results are identified separately below.

| Check | Result |
|---|---|
| Earlier integration Python audit of `caseData.json` and coupled files (historical) | 92 sequential unique IDs; 0 KPI orphans; 0 missing/non-HTTP source URLs; 26 publishers; no `prices`; all 13 approved titles exact; signal deep diff exactly 13 titles plus the `sig-083` URL; presentation snapshot deep diff exactly the `sig-035`/`sig-038`/`sig-065` titles; null/dormant scenario state and active allocation null fields; 5 price points; 6 breaking points; Worker/package `ea-corridor` |
| `npm test` — gap-resolution pass | **25 test files passed; 128/128 tests passed** (Vitest 4.1.12), including allocation evidence, geographic keys/fallback, cap-20 selection, accessibility, CSP, and request isolation |
| `npx tsc --noEmit` — gap-resolution pass | Passed after the final source edits |
| `npm run lint` — gap-resolution pass | Exit 0 with zero warnings after unused-check cleanup |
| `npm run build` — gap-resolution pass | Client and SSR builds passed; the existing Vite CSS sourcemap warning remains |
| Earlier document/PDF/HTTP integration checks (historical unless remeasured in the Apply-pass changelog) | Demo 387 spoken words/180-second windows; brief 814 words/51 lines; earlier pitch 190 words; 110 local links/0 missing; regenerated PDF one A4 page (149,852 bytes, SHA256 `02d8676fe1609fc6b9ea8a1a9f65b24c204ace8aeff38b3ac08e51044b47338a`); local HTTP returned 200 with then-current metadata |
| Gap-resolution document and production-browser checks | `npm audit --audit-level=high` reported **0 vulnerabilities**; `npm run test:e2e` passed **4/4** Playwright tests (nonce rotation, CSP-safe workflows, mobile controls, demo network behavior). Two production responses had distinct nonces and every script/meta tag matched; mobile inspection found no horizontal overflow or console/page errors. Demo **386 words / 178.2 seconds at 130 wpm**; pitch **206 words**; brief **794 words / 51 lines**; local links **110 / 0 missing**. Regenerated PDF: **one A4 page**, **151,727 bytes**, SHA256 `9a476de12d247f30293f49fc4f138f62de0c76ea939b56c6356bdfc7b0e37d1a`, visually inspected with no clipping or wrapped signal IDs. |

These checks establish internal consistency and regression status, not source truth, forecasting accuracy, security certification, or user acceptance. Final document-link, metadata, generated-file, and local-HTTP checks are recorded in `04/implementation-changelog.md`.

## 9. Limitations to state without prompting

1. Single frozen case; no evidence that the method generalizes.
2. AI-assisted corpus construction and AI-assisted review; no human/domain-expert validation.
3. All 92 signals have a recorded AI-assisted outcome — 76 inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected — but the latest 80 rows are single-session AI-assisted evidence with no independent replication, and classifications, directions, confidence labels, and KPI mappings remain unvalidated. Of the 16 historical blocked outcomes, 14 access-blocked remain unresolved (`sig-079` and `sig-083` have approved corrected URLs; the historical count is unchanged).
4. Cross-source flags await domain review: the `sig-072` vs `sig-091` tension and the Kalando/Kalondo/Mulondo place-name inconsistency. `sig-083` has an approved corrected URL (URL-only replacement; title unchanged; historical blocked/partial-corroboration outcome preserved — no verification upgrade).
5. KPI statuses and values are frozen analyst inputs, not computations from incoming events.
6. Scenario decision fields are null/dormant, and no current stage is inferred without an explicitly fired status. The allocation-observation schema contains an explicitly illustrative Q4-2025 row (2025-10-16 through 2025-12-31; expected = observed = 18,125 t): expected is a user-confirmed assumption, observed is AI-assisted inspected evidence, and the result is `within_expected_base` with analyst review required—not a live or independently published threshold. Strategic reserve, tolerance, owner, and decide-by remain null; real observations and domain decisions remain open before operational use. The former `24,150 t` figure is historical documentation only ([`04/threshold-recalibration-proposal.md`](04/threshold-recalibration-proposal.md)). No action fires automatically.
7. The retrospective timeline uses five quoted price points and exploratory leakage-aware recall (currently 2/6, median 54 calendar days); displayed windows are capped at 20 with omitted counts. It is not a predictive backtest. Below-80% payable share is adverse for Tightening; at/above 80% is an illustrative Stability condition, and domain semantics still require owner review.
8. The persona and workflow are assumed; real task-based user validation is still planned.
9. No public canonical URL, production usage, operational outcome, or deployment claim is established.
10. Runtime validators check structure, not source truth or classification correctness. Optional geographic keys are validated but unpopulated; unkeyed signals use stage fallback. Request-scoped error capture and nonce-based production/error CSPs do not provide authentication, authorization, or a formal security certification; inline styles remain allowed. Scripted playback is offline, but native map tiles may be requested after the finale.

## 10. Proposed—not implemented—independent validation query

A future reviewer could load the verified subset and frozen corpus into SQL/pandas and test referential integrity, date ordering, duplicate IDs, and claim-wording differences. Example conceptual SQL:

```sql
-- PROPOSAL ONLY: no database is included in EA-Corridor.
SELECT s.id, s.date, s.kpi_impacted, s.source_url
FROM signals s
LEFT JOIN kpis k ON k.name = s.kpi_impacted
WHERE k.name IS NULL
   OR s.source_url IS NULL
ORDER BY s.date, s.id;
```

This would check structure only. It would not verify that a publisher supports a claim; that requires source inspection and, ideally, human/domain review.
