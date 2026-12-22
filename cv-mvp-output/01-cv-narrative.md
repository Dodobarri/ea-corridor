# CV and narrative — EA-Corridor current edition

Prepared for a Security Studies student targeting Palantir Deployment Strategist / defense-sector early-career roles. This document proposes narrative copy only. Public/unclassified illustrative material only; no employer affiliation or endorsement is stated or implied.

## Positioning

> An independent hackathon-origin prototype exploring how a procurement analyst could turn public-source cobalt signals into a source-linked sourcing brief under DRC quota uncertainty.

**Status label:**

> Frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.

**Review caveat:** All source/provenance reviews referenced here were AI-assisted agent reviews using web tools. No human or domain-expert validation has occurred. “Main-replicated” means a separate AI-assisted review pass, not human replication.

**Attribution:** Credit the original hackathon team for the origin, unnamed pending teammate-name consent. The current/post-hackathon edition is sole-edited by **Edoardo Barca, from CORRIDOR Project**, who directed and reviewed AI-assisted coding changes. Do not claim sole authorship of the original project or that the editor personally wrote most lines.

**Language rules:**

- Use independent, ontology-inspired wording; no Palantir branding, proprietary assets, affiliation, or endorsement.
- Prefer **source-linked** over unqualified “traceable.” A stored URL is not claim support.
- Distinguish the assumed user, source fact from AI-assisted inspection, frozen corpus fields, AI-assisted classification, analyst inference, and human validation. The last has not occurred.
- Lead with the user, decision, workflow, contribution, evidence, and learning. Keep React/Cloudflare/maps/tests secondary.

**Core decision:** What sourcing posture should the analyst recommend at the next review, and what evidence would change that recommendation?

**Workflow:** Frame → Monitor → Verify → Assess → Act → Brief/Review.

## Current status and scope

- **Product:** EA-Corridor; local Worker and private npm package `ea-corridor`. No deployment was performed. Canonical/social URL metadata was removed rather than inferred.
- **Artifact:** a static, frozen dashboard with 92 signals and explicit IDs `sig-000`–`sig-091`, six analyst-assigned KPIs, a four-stage scenario ladder, and a retrospective timeline over five quoted price points with interpolated `est.` segments. An SSR Worker serves the app; there is no database, live ingestion, or operational write-back. Optional, mutually exclusive `geo_node_ids`/`pool_keys` are validated and can narrow matching only after approved mappings exist; all real signals remain unkeyed and use case-insensitive stage fallback, so current map counts are stage-level rather than precise geolocation.
- **Scenarios:** every trigger `currentValue` and `lastUpdated` is null; every scenario is dormant with null `statusSince`. `decideBy`, owner, lead-time, and reversible fields remain null. `currentStage()` returns only an explicitly fired stage, so the UI displays **Not evaluated**, not an inferred Baseline. The allocation-observation design is **implemented** with an explicitly illustrative Q4-2025 example: 2025-10-16 through 2025-12-31, `announced_allocation` / `DRC_total`, expected = observed = **18,125 t**. The expected side records the user-confirmed assumption—not an independently published expected base; the observed side records AI-assisted inspection of the Glencore Q3 report with `sig-043`/`sig-050`/`sig-055` supporting references. Strategic reserve and materiality tolerance remain null. The pure helper returns `within_expected_base`, zero shortfall, and `reviewRequired: true` because the example is illustrative; the readout says **Illustrative example — Within expected base …; analyst review required**. No legacy progress bar renders, and no action fires automatically. The former `24,150 t` figure is historical documentation only. Payable share below 80% is adverse for Tightening; at/above 80% is an illustrative Stability condition. Design history: [`threshold-recalibration-proposal.md`](04/threshold-recalibration-proposal.md).
- **Retrospective timeline:** proxy “trigger fire” rows were removed. Exploratory recall pairs an eligible same-KPI High Risk-up signal with a later breaking point, excludes signals designated as breaking points to avoid circular recall, and uses the same pairs for display and lead-day statistics. The current frozen-corpus result is **2/6, median 54 calendar days**; this is not predictive or out-of-sample validation. `selectEventsInWindow()` applies inclusive window eligibility, ascending date/ID ordering, and a deterministic cap of **20 events per displayed window**; the full window shows 20 of 92 signals and reports **72 signals and 0 breaking points omitted**.
- **Data corrections:** all 16 wording-correction outcomes are now applied — the earlier 3 plus the 13 new ones from the 80-signal review (including material `sig-015`/`sig-026`/`sig-035`/`sig-065`). Approved current-edition titles preserve the conditional/announced wording for `sig-043`, `sig-055`, `sig-091`, and `sig-079`; the dead `sig-079` URL was replaced with the inspected corrected URL. The `sig-083` URL-only replacement is applied (corrected Radio Okapi URL ending `…kinshasa-rassure-lusaka`); its title is unchanged and its historical blocked/partial-corroboration outcome is preserved — no verification upgrade is claimed. For `sig-030`, the registered ellipsis was preserved within the existing sentence. Presentation snapshots (`sig-035`/`sig-038`/`sig-065` in `demoSignals.json`) and retrospective labels are synchronized. No title correction remains pending.
- **Removed data:** the unused monthly `prices` array and export were removed. The separate five-point retrospective `priceSeries` remains with source-limit and interpolation caveats.
- **Evidence review:** all reviews are AI-assisted; no human or domain-expert validation has occurred. Dated history: an earlier 12-signal quota-slice review inspected 11 cited sources with narrowed claims supported (8 as stated + 3 wording-correction outcomes, since applied); the original `sig-079` URL was blocked and later corrected. A later 80-signal review ([`02-remaining-80-review.md`](02-remaining-80-review.md)) inspected 65 sources with narrowed claims (52 as stated + 13 wording-correction outcomes, now all applied), 15 blocked, 0 rejected — every new row single-session AI-assisted evidence with no independent replication. Combined: all 92 signals have a recorded AI-assisted outcome — 76 inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected. Of the 16 historical blocked outcomes, `sig-079` and `sig-083` now have approved corrected URLs; 14 access-blocked outcomes remain unresolved (the historical 16-blocked count is unchanged). Source inspection is distinct from classification validation and from independent replication.
- **Core demo cut:** `sig-003`, `sig-043`, `sig-050`, `sig-055`, `sig-091`, reopened in a separate AI-assisted review pass; the core five is unchanged by the 80-signal review. `sig-069`/`sig-073` are session-reported appendix only because the main automated reader was blocked. `sig-079` now has a corrected URL/title but remains outside the core five because implementation is uncertain. `sig-083` has an approved corrected URL (URL-only replacement; title unchanged; historical blocked/partial-corroboration outcome preserved — not a verification upgrade). Flags still pending domain review: `sig-072` vs `sig-091` cross-source tension (test cargo vs zero Q4-2025 exports) and the Kalando/Kalondo/Mulondo place-name inconsistency.
- **Validation:** planned only. No user sessions, participants, quotes, usage metrics, or validation study exist.

### Quota facts that must stay attached

- `96,600 t` is the **2026 total**: `87,000 t` base plus `9,600 t` strategic reserve. The 2027 level is subject to quarterly adjustments, not an unqualified fixed 2026–2027 cap.
- `18,125 t` is the source-backed Q4-2025 allocation (`3,625 + 7,250 + 7,250`), although hardcoded in the KPI string.
- `24,150 t` is analyst-derived (`96,600 / 4`) and appears only as historical documentation. The implemented allocation-observation schema instead carries the explicitly illustrative Q4-2025 example (2025-10-16 through 2025-12-31; expected = observed = 18,125 t), with the expected side labeled as a user-confirmed assumption and the observed side as AI-assisted source inspection. It returns `within_expected_base` with analyst review required; it is not a live reading, an independently published threshold, or an automatic scenario fire (see [`04/threshold-recalibration-proposal.md`](04/threshold-recalibration-proposal.md) as design history).
- `sig-091` supports zero Q4 exports by KCC/Mutanda and guidance shown as `n/a` because of uncertainty; formal withdrawal of earlier guidance was not established.

## Personal contribution — resolved and still open

**Resolved by the user:**

- Origin credit: “we will reference the origin with the original team.”
- Current edition: “let's use me as the sole editor.”
- Coding role: “I directed and reviewed.”
- Public attribution supplied for implementation: **Edoardo Barca, from CORRIDOR Project**.

**Supported framing:** current-edition editorship; problem framing; ontology-inspired decomposition; source-linking and provenance design; direction and review of AI-assisted changes; integration and honest presentation of limitations. This is not a claim of software-engineering seniority, original sole authorship, personal authorship of most lines, or personal human verification of sources.

**Still open:** teammate-name consent beyond the supplied editor attribution; specific AI tools and files the editor can defend; any future canonical URL; exact posting eligibility; real user feedback; human/domain replication of the AI-assisted outcomes (including `sig-069`/`sig-073`); resolution of the 14 remaining access-blocked outcomes (the historical 16-blocked count is unchanged; `sig-079` and `sig-083` now have approved corrected URLs); domain review of the `sig-072`/`sig-091` tension and the Kalando/Kalondo/Mulondo place-name inconsistency; approved real geographic mappings before keyed map counts can be claimed; and domain-owner decisions on real observation periods/sources, materiality tolerance, and owner/decide-by before any operational use. The populated Q4 row is an illustrative example, not those real-world decisions.

## CV bullets

### Concise

- Sole editor of **EA-Corridor**, an independent hackathon-origin prototype that organizes 92 public-source cobalt signals into a source-linked sourcing workflow for an assumed procurement analyst: Frame → Monitor → Verify → Assess → Act → Brief/Review.
- Directed and reviewed AI-assisted changes across explicit signal IDs, analyst-assigned KPIs and scenarios, a retrospective timeline, and a three-minute scripted walkthrough; added provenance materials distinguishing AI-assisted source inspection from classification validation, independent replication, and human validation.
- **TEMPLATE — post-validation only:** “Improved [task completion/time/confidence] across [N] task-based sessions and iterated on [specific change].” No such measurements exist; insert only real, dated results.

### Explicit provenance

- Origin: an original hackathon team project. Current edition: sole editor **Edoardo Barca, from CORRIDOR Project**, directing and reviewing AI-assisted coding and research. Maintains a frozen illustrative 92-signal cobalt case with explicit IDs and source links; AI-assisted reviews record an outcome for all 92 signals — 76 source inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected — with no independent replication of the latest 80 rows and no human/domain validation. Status: frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.
- **TEMPLATE — post-validation only:** any bullet citing users, time saved, accuracy, adoption, or validated outcomes. None exists yet.

## 90-second pitch

> “For my Security Studies program, I sole-edit EA-Corridor, an independent prototype that originated with my original hackathon team. It explores one decision: what sourcing posture should a procurement analyst recommend, and what evidence would change it? The user is an assumed downstream cobalt analyst, not someone we interviewed.
>
> The workflow is Frame, Monitor, Verify, Assess, Act, Brief and Review. We link 92 frozen public-source signals to value-chain nodes, six analyst-assigned indicators, four scenarios, and recommended options. My current-edition role is to direct and review the AI-assisted changes.
>
> Provenance is deliberately limited: AI-assisted reviews cover all 92 signals—76 inspections supported narrowed claims (60 as stated, 16 with wording corrections, all now applied), 16 blocked, none rejected—but the latest 80 rows lack independent replication, and no human or domain-expert validation has occurred. Scenario readings are unset, so no current stage is inferred. A clearly labeled Q4 illustration evaluates expected = observed = 18,125 tonnes as within the expected base, with analyst review required—no live forecasts, no automatic actions.
>
> The output is a source-linked brief and a three-minute human-led walkthrough, not an operational warning system. My main lesson is that analyst trust depends less on dashboard polish than on visible evidence, uncertainty, and a feedback loop with real users.”

## README opening — implemented

The current `README.md` opens with EA-Corridor, the frozen/source-linked positioning, the status and AI-assisted-review caveats, the corrected 2026/2027 quota wording, and the origin/current-edition attribution. It links to this package for evidence, demo, and validation materials. Keep that opening synchronized with [`04/implementation-changelog.md`](04/implementation-changelog.md).

## Case-study outline

1. **Decision:** state the assumed procurement analyst and sourcing decision; label the persona as assumed.
2. **Frame:** explain the independent hackathon origin, current-edition editorship, and ontology-inspired chain nodes/signals/KPIs/scenarios/actions.
3. **Monitor:** show the frozen 92-signal feed with explicit IDs and source links; do not call it live.
4. **Verify:** distinguish inspected source fact, frozen headlines, and AI-assisted classification. Report the combined review state — all 92 signals with a recorded AI-assisted outcome: 76 inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected — alongside the dated 12-signal history (11 inspected: 8+3; blocked original `sig-079` URL, since corrected), the corrected current titles (all 16 correction outcomes applied, including the 13 new ones), the `sig-083` URL-only replacement (title unchanged; historical blocked/partial-corroboration outcome preserved), and the flags still pending domain review (`sig-072`/`sig-091` tension, Kalando/Kalondo/Mulondo place names).
5. **Assess:** compare tightening and stability using the five core sources, including `sig-055` as contradicting/uncertain evidence and an alternative implementation-friction explanation.
6. **Act:** present options only—pre-qualification, inventory, payables, or quota-backed volumes—with owner, lead time, and decide-by unset.
7. **Brief/Review:** use the [verified one-page A4 brief](03-decision-brief-print.pdf), review triggers, and planned task-based feedback; do not claim results.
8. **Retrospective appendix:** show the five-point interpolated timeline and leakage-aware exploratory recall (currently 2/6, median 54 days) only as a method demonstration, not prediction or validated performance; designated breaking-point signals are excluded from recall evidence, and displayed windows use date/ID ordering with a cap of 20 plus an omitted count.
9. **Contribution and learning:** credit the original team, identify the current editor’s directed/reviewed role, and explain what provenance and validation exposed.
10. **Technical appendix:** keep architecture, tests, maps, and Cloudflare configuration secondary and link to the current changelog.

## LinkedIn/portfolio paragraph

> I’m the sole editor of the current edition of **EA-Corridor**, an independent prototype that originated with my original hackathon team. It explores how an assumed procurement analyst could turn public-source cobalt signals into a source-linked sourcing brief through a Frame → Monitor → Verify → Assess → Act → Brief/Review workflow. I directed and reviewed the AI-assisted changes. The frozen case links 92 signals to nodes, analyst-assigned KPIs, scenarios, and options; AI-assisted provenance reviews record an outcome for all 92 signals — 76 source inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected — with no independent replication of the latest 80 rows and no human/domain validation. Status: frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.

## Claims-to-evidence matrix

| Claim | Evidence | Allowed wording | Avoid |
|---|---|---|---|
| Current product and attribution | `README.md`, `src/components/Wordmark.tsx`, `src/routes/__root.tsx`, `cloudflare.config.ts` | “EA-Corridor; current editor Edoardo Barca, from CORRIDOR Project; Worker/package `ea-corridor`” | Inferring teammate consent, deployment, or original sole authorship |
| Origin and coding role | User decisions recorded in the integrated package | “Original hackathon team origin; current-edition sole editor who directed/reviewed AI-assisted changes” | Claiming the editor wrote most lines or personally human-verified sources |
| 92 explicit signal IDs | `src/data/caseData.json`, `src/data/caseData.ts`, `src/data/backtest.ts` | “92 source-linked signals with explicit IDs `sig-000`–`sig-091`” | “Live feed,” “real-time,” or “all sources verified” |
| Dated provenance review | `02-provenance-log.md`, `02-verified-subset.json`, [`02-remaining-80-review.md`](02-remaining-80-review.md) | “AI-assisted reviews record an outcome for all 92 signals: 76 inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected; earlier 12-signal review: 11 inspected (8 as stated + 3 corrected), original `sig-079` URL blocked then corrected; latest 80 rows single-session, not independently replicated; of the 16 historical blocked, `sig-079`/`sig-083` have approved corrected URLs and 14 access-blocked remain unresolved” | Human/domain validation, independent replication, or claiming all 92 are verified or all sources support their titles |
| Core demo cut | `03-demo-script.md`, separate AI-assisted main-review pass, [`02-remaining-80-review.md`](02-remaining-80-review.md) | “Five core sources reopened in a separate AI-assisted pass; core five unchanged by the 80-signal review; flags still pending domain review: `sig-072`/`sig-091` tension, Kalando/Kalondo/Mulondo place names; `sig-083` has an approved corrected URL (URL-only; title unchanged; no verification upgrade)” | Human replication, including session-reported `sig-069`/`sig-073` as replicated, or claiming a verification upgrade for `sig-083` |
| Current title/URL corrections | `04/implementation-changelog.md`, current JSON and demo snapshot, APPROVAL ADDENDUM in `02-remaining-80-review.md` | “All 16 wording-correction outcomes applied (earlier 3 + new 13, including material `sig-015`/`026`/`035`/`065`); `sig-083` URL-only replacement applied with title unchanged and historical blocked outcome preserved; `sig-030` ellipsis preserved within existing sentence” | Saying corrections are still pending, that `sig-079` proves physical resumption, or that `sig-083` was verification-upgraded |
| Scenario state | Current `src/data/scenarios.ts`, `src/lib/allocationObservation.ts`, `src/lib/scenarioDetail.ts`, and tests | “All trigger readings/update dates null; all statuses dormant; `currentStage()` returns only an explicitly fired stage and the UI says Not evaluated; owner/lead/decide-by fields unset. The Q4-2025 allocation row is an explicitly illustrative expected = observed = 18,125 t example, returning `within_expected_base` with `reviewRequired: true`; expected is a user-confirmed assumption, observed is AI-assisted inspected evidence; no automatic actions” | The superseded hardcoded `approaching` or `currentValue` 100/18125 state, an inferred Baseline, presenting the illustration as a live/published threshold, or claiming automatic actions |
| Quota figures | IEA/Glencore/bankable.africa inspections recorded in `02-*` | “96,600 t = 2026 total (87,000 + 9,600); 2027 adjustable; 18,125 t = Q4-2025 allocation” | An unqualified fixed 2026–2027 cap |
| Threshold | Current scenario data, `src/lib/allocationObservation.ts`, ScenarioTree caveat, [`04/threshold-recalibration-proposal.md`](04/threshold-recalibration-proposal.md) as design history | “Allocation observation implemented with an illustrative Q4-2025 row (2025-10-16 to 2025-12-31; expected = observed = 18,125 t); expected is user-confirmed, observed is AI-assisted inspected; result is within expected base with analyst review required; strategic reserve/tolerance/owner/decide-by remain null; former 24,150 t is historical only. Below-80% payables are adverse for Tightening; at/above 80% is illustrative Stability” | Calling the design proposal-only, calling 24,150 t or the Q4 illustration a live threshold, treating lower payables as beneficial, or claiming automatic actions |
| Retrospective timeline | `src/data/backtest.ts`, `src/lib/backtestModel.ts`, Backtest honesty note and tests | “Five quoted points with interpolated `est.` segments; exploratory leakage-aware recall currently 2/6 with median 54 calendar days; breaking-point signals excluded; displayed windows use date/ID ordering and a cap of 20 with omitted counts” | Proxy trigger-fire timestamps, predictive backtest, proven accuracy, out-of-sample validation, or silently hiding capped events |
| Removed monthly index | `04/implementation-changelog.md` | “Unused monthly `prices` array/export removed; separate five-point series retained” | Claiming the monthly index feeds the chart |
| Scripted walkthrough | `src/presentation/PresentationShell.tsx`, `DemoWorldMap.tsx`, `MapPhase.tsx`, and tests | “Scripted playback uses local assets and makes no external requests during playback; after the finale the native dashboard may load its configured map tiles” | Claiming the entire post-finale dashboard is offline, or presenting playback as dashboard logic or AI analysis |
| Validation | `03-validation-note.md` | “Validation planned; no sessions or metrics” | Invented participants, quotes, adoption, or impact |
| Verification | `04/implementation-changelog.md` | Use only the exact final commands/results recorded there | Treating earlier typecheck/lint/build results as fresh final checks |

## Target-posting checklist

Verify every item against the exact posting before claiming eligibility:

| Item | What to check |
|---|---|
| Country | Eligible countries/offices and any citizenship restriction |
| Graduation | Accepted graduation dates and student/graduate status |
| Work authorization | Sponsorship, visa, and work-authorization wording |
| Clearance | Active-clearance versus eligibility-to-obtain requirements and country |
| Onsite | Onsite/hybrid/remote, metro, relocation, and travel expectations |
| Materials | CV, cover letter, portfolio, transcript, work samples, video, deadlines, and referral rules |

## Open questions for the user

1. May teammates be named in public materials, or should origin attribution remain “original hackathon team”?
2. Which AI coding/research tools were used, and which files can you defend under interview questioning?
3. Do you want a canonical public URL in future, or should social URL metadata remain removed?
4. Who performs human/domain replication of the AI-assisted outcomes (including `sig-069`/`sig-073`), and how are the 14 remaining access-blocked outcomes resolved?
5. Who resolves the `sig-072`/`sig-091` cross-source tension and the Kalando/Kalondo/Mulondo place-name inconsistency before any demo use?
6. Who supplies real period/source observations, materiality tolerance, and owner/decide-by for operational use, distinct from the explicitly illustrative Q4-2025 example?
7. Are you comfortable explaining the illustrative Q4 allocation example, its user-assumption/AI-inspection evidence split, the adverse below-80% payable rule, and the former 24,150 t figure retained only as historical documentation?
8. What are your country, graduation date, work authorization, clearance eligibility, and onsite flexibility for the exact posting?
9. When will real task-based feedback occur, and who will facilitate it?
10. Is the procurement-analyst persona still purely assumed, or have any real analysts since been interviewed?

## Integration notes

- Current implementation and exact verification results: [`04/implementation-changelog.md`](04/implementation-changelog.md). Final local checks: **25 test files / 128 tests**, typecheck, zero-warning lint, **0** high-severity audit findings, build, and **4/4** Playwright E2E tests; demo **386 words**, pitch **206 words**, brief **794 words / 51 lines**, and **110 local links / 0 missing**. These are internal checks, not human/domain or user validation.
- Completed 80-signal review: [`02-remaining-80-review.md`](02-remaining-80-review.md) — 65 inspections with narrowed claims (52 as stated + 13 wording-correction outcomes, all now applied per the APPROVAL ADDENDUM), 15 blocked, 0 rejected; every row single-session AI-assisted evidence with no independent replication.
- Threshold design: [`04/threshold-recalibration-proposal.md`](04/threshold-recalibration-proposal.md) — retained as design history; the period/metric/scope-aligned allocation-observation schema is implemented in `src/data/scenarios.ts` and `src/lib/allocationObservation.ts` with an explicitly illustrative Q4-2025 expected = observed = 18,125 t example returning `within_expected_base` and requiring analyst review.
- Verified one-page A4 artifact: [`03-decision-brief-print.pdf`](03-decision-brief-print.pdf); editable sources are the Markdown template and print HTML.
- Earlier `02-provenance-log.md`, `02-methodology.md`, and `02-verified-subset.json` are dated pre-implementation evidence; original `04/product-scope.md`, `copy-register.md`, and `integration-patch-plan.md` are pre-implementation proposals.
- This rewrite removes resolved attribution gates and superseded scenario/title states. It does not claim human source validation, user validation, deployment, or predictive performance.
