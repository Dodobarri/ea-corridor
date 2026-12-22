# EA-Corridor — implementation changelog

**Date:** 2026-12-21\
**Status:** Frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.

**Evidence caveat:** Source and provenance reviews were AI-assisted agent reviews using web tools. No human or domain-expert validation has occurred. “Main-replicated” means a separate AI-assisted review pass, not human replication. User validation remains planned; no feedback sessions, participants, quotes, or metrics exist.

This log records the approved implementation that followed the integrated review package. The `02-*` provenance files and the original `04/product-scope.md`, `04/copy-register.md`, and `04/integration-patch-plan.md` are **pre-implementation snapshots**. Their baseline comparisons, scenario wiring, title status, and line citations describe the state at review time, not the current edition.

## Approved values

- Public attribution: **Edoardo Barca, from CORRIDOR Project**.
- Product name: **EA-Corridor**.
- Worker and private npm package name: **`ea-corridor`** (DNS-safe normalization of the supplied product name).
- Social metadata: remove canonical/social URL entries.
- Scenario values: revert to null/dormant.
- Frozen data: apply documented corrections with this changelog.
- Unused monthly prices index: remove.
- No push or deployment was authorized or performed.

## Branding and metadata

- Renamed visible product strings to **EA-Corridor**, the private package and lockfile name to `ea-corridor`, and the local Cloudflare Worker name to `ea-corridor`.
- Wordmark now shows `EA-Corridor` with the secondary line `Edoardo Barca, from CORRIDOR Project`; author metadata uses the same exact attribution. Responsive wrapping was added for the longer line.
- README and Methodology preserve the origin as the unnamed original hackathon team pending teammate-name consent, and identify the current-edition editor using the supplied attribution.
- Removed `SITE_URL`, `og:url`, `og:image`, image dimensions, and `twitter:image`; changed `twitter:card` to `summary`. This patch deleted no image assets; the pre-existing `public/corridor-logo.svg` deletion was left untouched.
- Worker/config tests were updated. No deployment was run.

## Honesty and presentation copy

- Replaced “early-warning,” “live case,” “Schema-ready,” and “Run analysis” with frozen-case, coming-soon, reference-case, and scripted-walkthrough wording.
- The scripted walkthrough now states that it performs no live analysis and calls no external services. Its prompt, button, progress label, tests, hero, replay label, and case-library copy were updated.
- Renamed the visible Backtest tab to **Timeline (retrospective)** while retaining the `backtest` hash/URL value for compatibility.
- Retrospective chart copy now describes prior-signal proxies and frozen-corpus patterns, not platform warnings or out-of-sample validation. `leadSummary` explicitly says “Retrospective frozen-corpus pattern, not out-of-sample validation.”
- KPI statuses are labeled analyst-assigned illustrations. Scenario and methodology copy no longer implies live feeds, production ingestion, populated decide-by logic, or human-verified content.
- Updated NodeChain, SignalFeed, ScenarioTree, footer, metadata, and accessibility labels without changing the AGENTS.md-protected filtering, playback, map, or shared-helper mechanics.

## Scenario model

- Removed the hardcoded `currentValue: 100` and `currentValue: 18125` overrides and their `lastUpdated` dates. All trigger `currentValue` and `lastUpdated` fields are again null.
- Restored every scenario to `status: "dormant"` with `statusSince: null`. `decideBy`, action `owner`, `leadTimeWeeks`, and `reversible` remain null.
- At the initial reset stage, retained the `24,150 t` threshold as an analyst-derived (`96,600 / 4`) illustration and noted that actual Q4-2025 allocation (`18,125 t`) was already below it. The subsequently approved allocation implementation below supersedes that trigger design: `24,150 t` is now historical documentation only, while the other thresholds remain unchanged.
- Updated scenario tests to assert null readings, null update dates, dormant status, and null ownership fields.

## Frozen-data corrections

The following corrections were applied to `src/data/caseData.json` and synchronized to `src/presentation/demoSignals.json` where applicable:

| Signal | Current-edition correction |
|---|---|
| `sig-043` | Title now says the suspension was extended to 15 October and quotas started on 16 October; it no longer says the ban was simply replaced. |
| `sig-055` | Title now says Glencore will prioritise copper **where it makes sense**, preserving the source’s conditional wording. |
| `sig-091` | Title now cites uncertainty over 2026 guidance; it no longer claims formal withdrawal of guidance. |
| `sig-079` | Title now says resumption was **announced** amid implementation uncertainty. The dead URL was replaced with the inspected corrected Agence Ecofin URL. It remains outside the five-source core demo because implementation is uncertain. |

Additional synchronization:

- Retrospective breaking-point label changed from “Exports resume” to “Resumption announced”; the regime label is now “Quota exports (resumption announced).”
- KPI value now states `18,125 t` Q4-2025 allocation and `96,600 t` 2026 total (`87,000` base + `9,600` strategic), with 2027 subject to quarterly adjustments.
- KPI/scenario trigger copy identifies the `24,150 t` threshold as an analyst-derived illustration and notes that Q4-2025 actual `18,125 t` is already below it.
- Scenario condition copy in both data files uses the same 2026/2027 qualification.

## Removed unused data

- Removed the 13-point monthly `prices` array from `src/data/caseData.json`.
- Removed the unused `PricePoint` interface and `prices` export from `src/data/caseData.ts`.
- Retained the separate `PricePoint` interface and five-point `priceSeries` in `src/data/backtest.ts`; the retrospective chart still uses that series with its interpolation and source-limit caveats.

## Documentation synchronization

- Rewrote the public-facing README, CV narrative, demo/validation materials, and technical/interview documents to the implemented state.
- Preserved the earlier `02-provenance-log.md`, `02-methodology.md`, and `02-verified-subset.json` as dated evidence with implementation/completion-pass notes; added `02-remaining-80-review.md` as the current completion-pass report.
- Marked the original product-audit documents as pre-implementation proposals; do not reapply them blindly or use their old line numbers as current references.
- Original handouts remain scope history. `handouts/cv-mvp/00-index.md` links to the current package and this changelog.

## Completion pass — print brief, threshold design, and provenance

- Added [`03-decision-brief-print.html`](../03-decision-brief-print.html) as a browser-readable print source and [`03-decision-brief-print.pdf`](../03-decision-brief-print.pdf) as the verified one-page A4 artifact. The PDF preserves the current evidence, contradiction, assumptions, null decision fields, review triggers, and AI-assisted-review caveats.
- LibreOffice’s HTML import narrowed the signal column and wrapped IDs. The final PDF was therefore exported through a native ODT intermediate with the actual signal column widened; no signal text was changed. The saved PDF was hash-matched to the tested render, inspected visually, and checked with `pdfinfo` and `pdftotext`.
- Added [`threshold-recalibration-proposal.md`](threshold-recalibration-proposal.md). It recommends a period-, metric-, and scope-aware design rather than simply replacing `24,150 t` with another hardcoded number. At that stage it was **proposal only**; the subsequent approved implementation is recorded in the next section and in the document’s implementation addendum.
- Added [`02-remaining-80-review.md`](../02-remaining-80-review.md), covering every previously unreviewed signal: **65 inspections with narrowed claims (52 as stated +13 wording proposals), 15 blocked, 0 rejected**. Every new row is single-session AI-assisted evidence with no independent replication.
- Combined review coverage is **92 recorded AI-assisted outcomes: 76 inspections (60 as stated +16 correction outcomes), 16 blocked at review time, 0 rejected**. At review time only the earlier three wording corrections were applied; all 13 newer corrections were subsequently approved and applied as recorded in the next section. This is not blanket verification.
- The main session independently parsed the saved report and verified 80 unique rows against the exact corpus remainder, all dates/titles/URLs and classification fields against `caseData.json`, the correction/blocked ID sets, count arithmetic, and local links. The core five remains unchanged.
- Domain-review flags are recorded for `sig-072` versus `sig-091` and Kalando/Kalondo/Mulondo place-name inconsistency. `sig-083` re-citation was subsequently approved as a URL-only change. The four material proposals (`sig-015`/`sig-026`/`sig-035`/`sig-065`) were subsequently approved and applied. No mirrors, archives, caches, proxies, or access circumvention were used; `sig-069`/`sig-073` were not inspected or retried.
- Added completion-pass addenda to the earlier provenance/scope snapshots and a `completion_pass_review` object to `02-verified-subset.json`; historical counts remain labeled as historical.

## Approved corrections and allocation implementation

- The user approved all 13 completion-pass title corrections. They are applied in `src/data/caseData.json`; `sig-035`/`sig-038`/`sig-065` are synchronized in `src/presentation/demoSignals.json`. For `sig-030`, the registered ellipsis was preserved within the existing sentence, yielding “DRC ban extension lifts Wuxi cobalt 10% and hydroxide offers above $12/lb”. A deep before/after comparison confirmed exactly 13 title changes and no other signal-field changes; the data-patch suite passed 71/71 tests.
- The user approved the `sig-083` URL-only replacement from the dead `…kinshasa-rassure` URL to `…kinshasa-rassure-lusaka`. Its title and historical blocked/partial-corroboration outcome are unchanged; no verification upgrade is claimed. Together with `sig-079`, this leaves 14 of the 16 historical blocked outcomes access-limited.
- The user approved implementation of the period/metric/scope-aware allocation design. `src/data/scenarios.ts` now defines the observation types and an active trigger with null operator/threshold/unit/window and null expected/observed periods, values, sources, reserve, tolerance, and update date. `src/lib/allocationObservation.ts` purely evaluates like-for-like evidence and returns `not_evaluated` for the active trigger.
- `src/lib/scenarioDetail.ts` renders `Not set — allocation evidence incomplete` and never applies the legacy ratio to allocation observations. `src/components/ScenarioTree.tsx` removes the allocation progress bar and labels the former `24,150 t` value historical only. KPI/scenario copy in `src/data/caseData.json` was synchronized. Other thresholds (80, two quarters, seven days) are unchanged; scenarios remain dormant and no action fires automatically.
- Added `src/lib/allocationObservation.test.ts` with 12 focused tests and `src/components/ScenarioTree.test.tsx` with the rendered incomplete-evidence/no-progress-bar check. Typecheck and the 83-test suite passed before the component test was added; the component test then passed independently. The final full-suite result is recorded in final verification below.
- Added approval/implementation addenda to the review report, earlier evidence snapshots, `02-verified-subset.json`, the package guide, handout index, and `threshold-recalibration-proposal.md`. Earlier proposal-stage statements are retained only as history.

## Verification at changelog creation

- JSON validation passed for `caseData.json`, `demoSignals.json`, `package.json`, and `package-lock.json`.
- `npx tsc --noEmit` passed after the application and data edits.
- `npm test` passed after the data edits: **14 test files, 71/71 tests**. One intermediate failure was the expected old regime-label assertion; the test was updated to the approved “Quota exports (resumption announced)” label and the full suite then passed.
- Final lint, production build, metadata/grep checks, document consistency checks, and local HTTP verification are recorded in the final verification section below.

## Final verification (completed 2026-12-21)

- **Fresh final data audit (Python):** top-level corpus keys are `signals`, `kpis`, `scenarios`, and `chain_map`; 92 unique sequential IDs `sig-000`–`sig-091`; dates `2025-01-02`→`2026-01-29`; zero orphaned KPI references; zero missing/non-HTTP source URLs; 26 publishers; no monthly `prices` key. Every approved title matches the approval map exactly. The signal-level before/after deep diff contains exactly the 13 approved title changes plus the `sig-083` URL and no other signal-field changes; the 12-entry presentation snapshot differs only in the approved `sig-035`/`sig-038`/`sig-065` titles. The audit also confirmed five retrospective price points, six breaking points, corrected resumption labels, null/dormant scenario state, the active allocation observation's null fields and `announced_allocation`/`DRC_total` sides, unchanged 80%/two-quarter/seven-day thresholds, and Worker/package names `ea-corridor`.
- **JSON parsing:** passed for `src/data/caseData.json`, `src/presentation/demoSignals.json`, `cv-mvp-output/02-verified-subset.json`, `package.json`, and `package-lock.json`. Both lockfile package-name fields are `ea-corridor`.
- **Application checks after the last source edit:** `npm test` passed **16 files / 84 of 84 tests** (Vitest 4.1.12), including the 12 `allocationObservation` tests and the rendered `ScenarioTree` test; `npx tsc --noEmit` passed; `npm run lint` exited 0 with only the two pre-existing fast-refresh warnings in `src/components/ui/badge.tsx` and `button.tsx`; `npm run build` passed both client and SSR builds with the existing Vite CSS sourcemap warning.
- **Source and rendered-metadata audit:** the source grep found no `SITE_URL`, `og:url`, `og:image`, `twitter:image`, old Worker/workers.dev URL, old product name, or retired overclaim wording in application source/README/package/config (generated `src/routeTree.gen.ts` excluded). `curl http://127.0.0.1:5173/` returned **HTTP 200 OK** from the actual project Vite process; rendered HTML contains `Case Overview | EA-Corridor`, the exact editor attribution, and `twitter:card=summary`, and none of the retired tags/URLs/copy. Port 3000 was identified as an unrelated pre-existing portfolio service and was not used as evidence for this app.
- **Document measurements:** final demo Say blocks are **46 + 67 + 86 + 86 + 58 + 44 = 387 words**, headings and timing table match, windows sum to **180 seconds**, and the measured pace is **178.6 seconds at 130 wpm**. The brief is **814 whitespace-delimited words / 51 lines**. The pitch is **190 words** (about **95.0 seconds at 120 wpm**). The local-link scan covered **24 Markdown files plus the print HTML / 110 local links / 0 missing targets**.
- **Historical-state controls:** all five older provenance/scope Markdown files carry pre-implementation banners, changelog links, completion-pass addenda, and approval/implementation addenda. `02-verified-subset.json` contains implementation, `completion_pass_review`, `approval_addendum`, and `allocation_schema_implementation` notes, per-record applied-correction status, historical zero-diff/scenario/coverage labels, removed-prices state, and corrected-but-still-excluded `sig-079` status; earlier review counts remain explicitly historical.
- **Repository safety:** `git diff --check` exited 0; a separate scan of all 24 Markdown files (root README, package, and handouts) plus the print HTML (25 files total) found zero trailing-whitespace lines. `src/routeTree.gen.ts` has no diff and no status entry. No commit, push, deployment, or external contact was performed. The original patch performed no blocked-URL retry. The completion report records one diagnostic retry with standard browser headers on two BGR HTTP-400 responses and one ordinary-web-search corrected-URL inspection for `sig-083`, with no further retries; no mirrors, archives, caches, proxies, or access circumvention were used, and `sig-069`/`sig-073` were not inspected or retried. Existing unrelated dirty work remains in the checkout.
- **Physical print/PDF layout:** regenerated from the final print HTML after the document synchronization. LibreOffice's HTML import still narrowed the signal column, so the ODT intermediate used `Table2.B = 0.7000in` and `Table2.C = 3.9438in`; layout-only CSS compaction kept the expanded brief on one page without changing its text. `pdfinfo` reports **1 page**, **595.304 × 841.89 pts (A4)**, and **149,852 bytes**. SHA256 is `02d8676fe1609fc6b9ea8a1a9f65b24c204ace8aeff38b3ac08e51044b47338a`, identical to the tested render. `pdftotext -layout` confirmed 14 required markers, including every core signal ID, `sig-072`, `sig-083`, the combined 76/16 coverage, 14 remaining access-blocked outcomes, `not_evaluated`, the incomplete-evidence readout, historical-only `24,150 t`, and the no-sessions sign-off. The rendered page was visually inspected: no clipping and no wrapped signal IDs. The saved PDF and extracted text match the tested render byte-for-byte.

## Remaining decisions and limitations

- Teammate-name consent beyond the supplied editor attribution.
- Specific AI tools and files the editor can defend line by line in an interview.
- Any future canonical public URL; current social URL metadata was removed rather than inferred.
- Exact target-posting eligibility and application requirements.
- Real task-based feedback from 3–5 participants and human/domain-expert validation; no sessions or expert review have occurred. The procurement-analyst persona remains assumed, not interviewed.
- Actual period/source observations, materiality tolerance, owner/decide-by, and review dates for the [implemented allocation design](threshold-recalibration-proposal.md). Active evidence remains null and `not_evaluated`; scenarios remain dormant and no action fires automatically.
- Domain review of the `sig-072`/`sig-091` cross-source tension and the Kalando/Kalondo/Mulondo place-name inconsistency.
- Independent replication of the completion-pass 80 rows and session-reported `sig-069`/`sig-073`. Of the 16 historical blocked outcomes, `sig-079` and `sig-083` have approved corrected URLs; 14 remain access-limited. The `sig-083` correction is URL-only and is not a verification upgrade.

## Apply pass — determinate review fixes implemented (2026-12-21)

Implemented the determinate fixes from the product/code review while preserving the existing dirty checkout and all binding AGENTS.md mechanics. No commit, push, deployment, or publication was performed.

- **Honesty and scenarios:** updated stale application review copy; `currentStage()` now returns null when all readings/evidence are unset and the UI says **Not evaluated** rather than inferring Baseline. Incomplete or invalid allocation evidence sets `reviewRequired`; URL syntax is explicitly not proof of source support. Scenario branches name their destination stages, all trigger KPIs feed evidence summaries, operator-aware/null progress is handled, recommendations are not presented as executed, and map handoff offers explicit pools without silently falling back to DRC.
- **Retrospective timeline:** removed proxy trigger-fire marks. Display and lead days now use the same eligible same-KPI High Risk-up signal, designated breaking-point signals are excluded to prevent circular recall, and base-rate context uses the same rules. The resulting exploratory display is **2/6, median 54 calendar days**, not predictive or out-of-sample validation. Also added strict dates, day-normalized price readings, the 2025-10-16 regime boundary, final-endpoint handling, deterministic ID tie-breaks, query-preserving URL state, regime-aligned presets, and scrollable mobile controls.
- **Navigation and accessibility:** tab/filter state is URL-backed and survives tab switches, reload, and Back/Forward; Clear filters is atomic. Navigation preserves router history state and notifies existing hash listeners. Post-finale silently changes `#demo` to `#overview`; replay restores `#demo`. Added stable signal keys, signal-specific source-link names, pressed states, accessible KPI names, a skip link, and a visible global `:focus-visible` outline.
- **Presentation isolation:** self-hosted IBM Plex fonts under SIL OFL; removed the Google Fonts runtime dependency. Scripted playback uses presentation-local vector geography without a tile service and made zero external requests in Chromium. Reduced-motion/loading/skip behavior was tightened. After the finale, the untouched native dashboard renders and may request its configured OSM/CARTO tiles; copy now says so.
- **Runtime and platform:** added structural validators for the frozen corpus, geography, and demo snapshots; surfaced the known sig-058 and sig-072/sig-091 conflicts as unresolved evidence flags. SSR error capture now uses request-local `AsyncLocalStorage`, rejected imports reset correctly, baseline security headers were added, and the standalone error page has a restrictive CSP and a normal link instead of inline `onclick`. This is not an app-wide CSP or an authentication/authorization system.
- **Documentation:** synchronized only the current root README, `01-cv-narrative.md`, `03-demo-script.md`, `05-technical-appendix.md`, `05-interview-prep.md`, this changelog, and the package README addendum. Explicitly historical `02-*`, scope/audit snapshots, and handouts were left unchanged.

### Apply-pass verification actually run

- **Application checks after the final source edit:** `npm test` passed **19 files / 104 of 104 tests** (Vitest 4.1.12); `npx tsc --noEmit` passed; `npm run lint` exited 0 with only the two pre-existing Fast Refresh warnings in `src/components/ui/badge.tsx:32` and `src/components/ui/button.tsx:49`; `npm run build` passed client and SSR builds with only the existing Vite CSS sourcemap warning. Prettier's check passed for the Apply-touched application/test files. The root README's intentional Markdown continuation indentation was preserved rather than applying Prettier's regressing whitespace change.
- **Fresh production preview:** `http://127.0.0.1:4173/` returned **HTTP 200** with `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`. `/fonts/ibm-plex-sans-400.ttf` returned **200 font/ttf, 205,252 bytes**; served HTML contained the current title/summary metadata and no Google Fonts references.
- **Chromium against the fresh production build:** Back/refresh selected the same Overview tab; the Quota Compliance Risk filter showed **15 signals** across tab switches and reload; Clear filters atomically restored **92**; scenario copy showed Not evaluated; logic view had **0 `Yes → Dormant`** branches and explicit DRC/Indonesian/Recycled map buttons; DRC handoff selected the DRC pool; computed focus was a visible **2px solid outline**; the 360px timeline had **0 measured button overlaps** and was visually inspected; the summary read **2/6, median 54 days**; scripted playback had **0 external origins** and showed the offline-vector note; post-finale hash was `#overview`, the native dashboard/replay control were present, and the documented native request to `https://tile.openstreetmap.org` occurred only after the finale; **0 page errors**. Evidence: `/tmp/ea-apply-playwright-production-results.json` and `/tmp/ea-apply-backtest-mobile-production.png`. This ad hoc browser verification is not a checked-in end-to-end suite.
- **Documents:** recomputed demo Say blocks as **46 + 67 + 86 + 86 + 58 + 44 = 387 words**, with all headings/timing rows matching and windows totaling **180 seconds**. Revised pitch: **196 words**. Brief unchanged: **814 words / 51 lines**. Local-link scan: **110 links / 0 missing targets**. Current-document scans found no stale `80 unreviewed`, `3 of 6`, `median 52`, `Yes → Dormant`, or old `calls no external services` wording. Print HTML/PDF were not edited or regenerated because the brief was unchanged in this pass.
- **Repository scope:** regenerated `/tmp/ea-apply-isolated.diff` against `/tmp/ea-pre-apply-tree`; it contains exactly the **30 expected pre-existing tracked files**. The scope record is `/tmp/ea-apply-scope.json`; new-code/license diff is `/tmp/ea-apply-new-files.diff`. `src/routeTree.gen.ts` has no status entry or diff and no generated source file was hand-edited. `git diff --check` exited 0. Application/current-document whitespace scans were clean; the verbatim OFL license retains its original whitespace. Existing unrelated dirty work, including the pre-existing package-lock change, was preserved.

### Still open after this Apply pass

- Payable-share polarity and other domain semantics; real observation periods/sources/values, materiality tolerance, owners, decide-by/review dates, and any operational use.
- Verified-passage provenance, retrieval/review state, corroboration model, geographic signal keys, duplicate-source/ontology redesign, and the AGENTS timeline hard-cap interpretation.
- App-wide CSP, authentication/authorization, formal threat model, dependency/complexity reduction, remaining contrast/semantics coverage, and checked-in component/E2E/accessibility tests.
- The known sig-058 place-name and sig-072/sig-091 cross-source flags remain visible but unresolved; 14 access-blocked outcomes and independent/human/domain replication remain open.
- Real task-based user validation and human/domain-expert review have not occurred. All source reviews and this implementation review remain AI-assisted; runtime validators establish structure, not source truth or classification correctness.

## Gap-resolution pass — current state and final verification (2026-12-21)

**This section is the current state.** Earlier sections are dated history, including their descriptions of null active allocation evidence. The user-approved gap decisions are implemented locally; no commit, push, deployment, publication, or outreach was performed. Verification was local except for the documented package-audit and native map-tile requests; scripted playback itself made zero external requests.

### Implemented gaps

- **Dependency and static checks:** removed unused React Query/router scaffolding, moved Leaflet types to devDependencies, made Cloudflare config tooling explicit, enabled unused checks, and removed unused variant exports. Vite is pinned to **8.1.7** after the advisory review. `npm audit --audit-level=high` reports **0 vulnerabilities**. The existing `cf` engine warning remains: it requires Node `^22.23.0 || ^24.22.0 || ^26.12.0`; this machine uses Node **24.19.0**, so Node 24.22+ is recommended for deployment work.
- **Accessibility and responsive behavior:** interactive signal/timeline rows are real buttons, invalid tree/table ARIA was removed, filter results and tour announcements are exposed appropriately, reduced-motion behavior is covered, placeholder/border contrast was raised, and mobile controls remain separate and scrollable. Computed token guards cover dark/light border contrast and reduced motion.
- **Timeline:** `selectEventsInWindow()` in `src/lib/backtestModel.ts` combines inclusive window eligibility, ascending date/ID ordering, and `TIMELINE_EVENT_CAP = 20`. The UI renders omitted counts. The full window displays **20 of 92 signals**, with **72 signals and 0 breaking points omitted**; exploratory recall remains **2/6, median 54 calendar days**, not predictive validation.
- **Payable polarity:** below-80% hydroxide payable share is explicitly **adverse** for Tightening; at/above 80% is an analyst-assigned illustrative Stability condition. Stability no longer treats lower payables as beneficial or recommends capturing them. The unrelated LME clause remains a separate atomic label. Tightening evidence now spans three trigger KPIs (**31 supporting / 12 contradicting**).
- **Allocation evidence:** the active trigger retains null legacy operator/threshold/unit/window and null trigger `currentValue`/`lastUpdated`. Its `allocationObservation` is an **explicitly illustrative Q4-2025 example**, 2025-10-16 through 2025-12-31, with matching `announced_allocation` / `DRC_total` sides and expected = observed = **18,125 t**. Expected records the user-confirmed assumption (not an independently published base); observed records AI-assisted inspection of Glencore's Q3 report, an excerpt, and `sig-043`/`sig-050`/`sig-055` supporting references. Strategic reserve, materiality tolerance, owner, and decide-by remain null. The pure evaluator returns `within_expected_base`, zero shortfall, and `reviewRequired: true`; the readout is `Illustrative example — Within expected base (DRC_total, 2025-10-16 to 2025-12-31); analyst review required`. No legacy progress bar, automatic scenario fire, or action execution occurs. Missing/mismatched evidence and URL-only evidence return `not_evaluated` with review required. `currentStage()` returns only an explicitly fired stage.
- **Geography:** optional, mutually exclusive `geo_node_ids` and `pool_keys` are validated for references, duplicates, exclusivity, and stage consistency. Stage matching is always required; direct IDs narrow to a node, pool keys require pool and stage, and unknown references fail validation. No real signal mappings are populated, so every current signal uses case-insensitive stage fallback and map counts are stage-level—not precise geolocation. Real mappings must be supplied/approved, never inferred from headlines.
- **Runtime security and browser coverage:** production SSR uses request-local `AsyncLocalStorage` nonces through TanStack Router `ssr.nonce`; production scripts require the matching nonce, while development alone has broader HMR exceptions. Inline styles remain allowed for React/D3. Image/tile hosts are enumerated, production connections are same-origin, and both standalone error paths retain a stricter script-free CSP. Added `SECURITY.md` (public read-only AI-assisted threat model), portable Playwright coverage, and CI audit/generated-tree/E2E checks. No authentication was added because the app remains public/static/read-only; remote CI has not run.

### Current documentation and print artifact

Synchronized the root `README.md`, `SECURITY.md`, package guide, `01-cv-narrative.md`, all current `03-*` demo/brief/validation documents, `05-technical-appendix.md`, `05-interview-prep.md`, and the threshold implementation addendum. The validation banners, blank consent/quote-permission instrument, and every real-result `[TBD]` remain intact. Explicitly historical `02-*` reviews, older scope/audit snapshots, and handouts were not rewritten.

The brief Markdown and print HTML were updated together and compacted to **794 whitespace-delimited words / 51 lines**. The PDF was regenerated from the saved print HTML with LibreOffice **26.8.2.2** (using `env -u LD_LIBRARY_PATH` to avoid the desktop environment's incompatible library path), then inspected with `pdfinfo`, `pdftotext -layout`, and a rendered PNG. It is **one A4 page**, **151,727 bytes**, SHA256 **`9a476de12d247f30293f49fc4f138f62de0c76ea939b56c6356bdfc7b0e37d1a`**. Visual inspection found no clipping and no wrapped signal IDs; saved-PDF text matched the tested candidate exactly. The previous PDF hash is retained only in dated history.

### Final checks actually completed

An initial parallel verification invocation was interrupted by an app restart; its startup-only/`Killed` logs are **not** counted as results. The following are sequential reruns after that interruption:

- `npm test` — **25 test files passed; 128/128 tests passed** (Vitest **4.1.12**), including 17 allocation-observation tests, geographic-key/fallback validation, cap-20 selection, accessibility, CSP, and request-isolation regressions.
- `npx tsc --noEmit` — passed with no output.
- `npm run lint` — exit **0**, no warnings or errors.
- `npm audit --audit-level=high` — **found 0 vulnerabilities**.
- `npm run build` — client and SSR production builds passed; only the existing Vite CSS sourcemap warning remains.
- `npm run test:e2e` — **4/4 Playwright tests passed** against the preview started from the final build: nonce rotation, CSP-safe KPI/scenario/timeline workflows, mobile controls, and scripted-demo network behavior. The latest sequential run took **10.2s**; the managed preview was stopped afterward.
- Two final production requests returned **HTTP 200**, different nonces, and three scripts per response; every script and hydration meta tag matched its own response nonce. Headers included the production CSP, `nosniff`, `DENY`, `strict-origin-when-cross-origin`, and the restrictive Permissions Policy.
- Final Chromium inspection at **360px** reported `scrollWidth: 360`, the exact cap notice (`Display cap 20: 72 signals and 0 breaking points are omitted from this window. Zoom or filter to reveal later events.`), and **0 console/page errors**. Desktop inspection rendered the current EA-Corridor title and self-hosted IBM Plex font. Screenshots/evidence: `/tmp/ea-gap-mobile-final.png`, `/tmp/ea-gap-desktop-final.png`, `/tmp/ea-gap-final-headers-1.txt`, `/tmp/ea-gap-final-headers-2.txt`.
- Document remeasurement from saved files: demo Say blocks **46 + 68 + 86 + 84 + 58 + 44 = 386 words**, **178.2 seconds at 130 wpm**, with windows totaling **180 seconds** and headings/table matching; pitch **206 words** (about **95.1 seconds at 130 wpm**); brief **794 words / 51 lines**; local-link scan **110 links / 0 missing targets**. `git diff --check` passed, and `src/routeTree.gen.ts` has no status entry or diff.

### Remaining limits — not simulated or claimed as resolved

Real geographic mappings remain unpopulated by design; raw JSON/TS scenario duplication has not been fully consolidated; operational owners, tolerance, real observations, and review dates remain unset; remote CI has not run; inline styles and serializer/dependency supply chain lack formal audit; the `cf` Node-engine warning remains. Human/domain review, independent source replication, inaccessible-source resolution, and real task-based user sessions remain undone. The `sig-072`/`sig-091` tension and Kalando/Kalondo/Mulondo inconsistency still await domain review. No predictive, operational, deployment, human-validation, or user-validation claim is made.
