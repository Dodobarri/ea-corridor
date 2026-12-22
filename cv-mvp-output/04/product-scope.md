# Product scope

> **PRE-IMPLEMENTATION PROPOSAL — do not reapply blindly.** The current product is **EA-Corridor**. This document preserves a dated 2026-12-21 audit/plan for the predecessor Case Signal Compass working tree. Every file:line citation, “current main” description, and proposal-only statement below is historical. The approved implementation is recorded in the [implementation changelog](implementation-changelog.md): corrections for `sig-043`/`sig-055`/`sig-079`/`sig-091` are applied, scenarios are null/dormant, and monthly `prices` is removed; `sig-079` remains outside the core five. Use the changelog and current source—not these old line numbers—for any further work. All reviews were AI-assisted; no human/domain-expert or user validation has occurred.
> **COMPLETION-PASS ADDENDUM:** [`02-remaining-80-review.md`](../02-remaining-80-review.md) subsequently reviewed the other 80 signals. Current combined coverage is 92 recorded AI-assisted outcomes: 76 inspections (60 as stated +16 correction outcomes) and 16 blocked. The new rows are single-session/not independently replicated; 13 new wording corrections remain proposals. Coverage counts and proposals below are historical to this snapshot.
> **APPROVAL / IMPLEMENTATION ADDENDUM (2026-12-21):** All 13 new title corrections and the `sig-083` URL-only replacement are now applied; all 16 wording-correction outcomes are applied. `sig-083` retains its title and historical blocked/partial-corroboration caveat; 14 of the 16 historical blocked outcomes remain access-limited. The allocation observation schema is implemented with null active evidence, a `not_evaluated` readout, dormant scenarios, no legacy allocation progress bar, and no automatic actions; the former `24,150 t` value is historical documentation only. The new 80 rows remain single-session with no independent replication; `sig-072`/`sig-091` and place-name flags remain open for domain review.

Scope-and-copy audit of Case Signal Compass for the CV MVP, **a pre-implementation snapshot re-based on the then-current main
working tree** (`/home/dodo/Projects/case-signal-compass`, uncommitted changes included) by
read-only inspection on 2026-12-21. All file:line citations below refer to that review-time main
tree unless marked "baseline". Target narrative: an independent, ontology-inspired
decision-support prototype for an assumed downstream cobalt procurement analyst, built on one
frozen, AI-assisted, public-source case file. It is **not operational, predictive, or
validated**. No Palantir branding, affiliation, endorsement, or proprietary assets.

Checks actually run for this revision: `npm test` (vitest run) in the main checkout —
**71/71 tests passed across 14 files** (verified by this session at revision time, not a
historical claim); read-only greps/reads of the files cited; JSON inspection of
`src/data/caseData.json` (92 signals, sequential IDs sig-000…sig-091 verified).

> **Review-provenance caveat.** Every provenance/source review referenced in this audit — the
> provenance session's 12-signal quota-slice review, the main reviewer's reopening of
> sig-003/sig-043/sig-050/sig-055/sig-091, and the MINING.COM reader-blockage reports — was an
> **AI-assisted agent review using web tools. No human or domain-expert validation has
> occurred.** "Main review" / "main-replicated" means a separate AI-assisted main-review pass,
> not human replication. The core five signals are therefore an **agent-reviewed subset, not a
> human-verified one**, and no wording in this document should imply otherwise.
>
> **Historical proposal-only caveat.** At review time, every application change mentioned in this document was a proposal requiring approval and had not yet been applied. Approved changes are now recorded in the [implementation changelog](implementation-changelog.md); do not reapply this audit. Labels such as "illustrative" or "agent-reviewed" describe how the review documents referred to values, not necessarily the application labels at that time. Frozen-title/value statements below describe the review-time state; current approved corrections are in the changelog. Teammate names and any future public URL still require consent; the current editor attribution was separately supplied and applied.

Recommended umbrella status label (use verbatim where a label is needed):

> Frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.

## Core MVP path

One assumed user, one decision, in this order. Every step maps to existing screens — no new
feature required, only copy/label changes and talking points:

1. **Assumed user / decision** — "You are a downstream buyer of cobalt chemicals; the decision
   is where to buy under the DRC ARECOMS quota regime." The scripted prompt
   (`src/presentation/PresentationShell.tsx:19-20`) already roleplays this; keep the roleplay
   but label the window as a **scripted walkthrough**, not an analysis engine (Must-fix #4).
   Quota framing must be precise: **96,600 t is the 2026 total (87,000 t base + 9,600 t
   strategic); 2027 is subject to quarterly adjustments** — the current "cap for 2026-2027"
   phrasing overclaims 2027 (see Must-fix #6).
2. **Quota Compliance Risk** — first KPI card on Overview (`src/routes/index.tsx`, `kpis[0]`,
   `src/data/caseData.json:1203`). Clicking it opens the filtered Signal Feed
   (`openKpi` → `#signals`). Single entry point for the demo.
3. **Filtered signals — the agent-reviewed demo cut.** Present only the subset reviewed by
   AI-assisted agent web-tool inspection: **sig-003, sig-043, sig-050, sig-055, sig-091** (all
   Quota Compliance Risk). Review status (all AI-assisted agent reviews, not human validation):
   12 quota-slice signals reviewed, 11 cited sources inspected with narrowed claims supported,
   **80 of 92 signals unreviewed**; **sig-079 is excluded** (cited URL 404/blocked at
   agent check); **sig-069/sig-073 (MINING.COM) blocked the automated reader and are
   session-reported only**. URL presence is not claim verification, and some original
   AI-assisted titles need wording correction (notably sig-091, Must-fix #7). Say explicitly:
   "these five are the agent-reviewed subset (AI-assisted web tools — not human-verified); the
   rest is AI-assisted classification over public sources, 80 of 92 not yet reviewed."
4. **Source / provenance** — each row's "Open" source link and detail sheet
   (`src/components/SignalFeed.tsx`). One agent-reviewed example is enough (AI-assisted
   web-tool review — not human verification).
5. **Scenario comparison** — Scenario Tree (`src/components/ScenarioTree.tsx`): compare
   Stability / Baseline / Tightening / Escalation triggers and chain moves. Present statuses
   and trigger readouts as **analyst-assigned illustrative labels** (Must-fix #5), including
   the miscalibration caveat on the 24,150 t threshold.
6. **Recommendation options** — the Actions table in the scenario detail (no-regret "Do now"
   vs "On trigger"). Owner/lead-time/decide-by fields are null in the data; the UI currently
   renders them as "Buyer-configured" (`ScenarioTree.tsx:47,213`) — say out loud that they are
   **not set in this prototype** rather than letting the label imply a configuration UI.
7. **One-page brief / review** — produced outside the app (handout 03 owns the template); the
   app is evidence, not the brief generator. End the demo here, not on the backtest chart.

## Must fix before sharing

Honesty fixes, cited against current main. Full wording and replacements in `copy-register.md`.
All items below are **proposals only** — no application change has been made.

1. **"Early-warning" positioning** — `README.md:3`; `src/components/ProductShell.tsx:22`
   (header tagline); `src/routes/index.tsx:37,43,56` (meta/og/twitter descriptions);
   `src/routes/__root.tsx:84-85,89-92` (root description/og:description);
   `src/presentation/PresentationShell.tsx:231-232` (hero H1 "an early-warning layer").
   Claims a predictive monitoring capability the static prototype does not have.
2. **"Live case" / "live" language** — `src/presentation/PresentationShell.tsx:328` (badge
   "Live case"), `:26` (scripted step "Opening the live case dashboard"). The corpus is frozen
   as of 29 Jan 2026. (The case-library sentence at `:343-344` was already softened in main to
   "reference case is populated" — keep that direction.)
3. **Predictive "backtest" framing** — tab label `src/lib/tabHash.ts:5`, H2
   `src/components/Backtest.tsx:415`, and above all `leadSummary`
   `src/lib/backtestModel.ts:198-199`: *"…the platform had a high-confidence warning, a median
   of N days ahead."* "The platform" implies an operational system that ran; nothing ran —
   first-Risk-up-signal lookups over frozen data plus 5 interpolated price points
   (`src/data/backtest.ts:12-18`). Main has already improved the on-chart honesty callout
   (`Backtest.tsx:419-433`, now says "retrospective recall … rather than out-of-sample
   precision") — keep it and extend the same framing to the tab name, H2, legend
   (`Backtest.tsx:806`), "The warning signs" (`:908`) and "No early warning" (`:985`).
4. **Scripted "Run analysis" presented as computation** — `PresentationShell.tsx:136` (button),
   `:21-27` (`analysisSteps` with spinner/checklist: "Ranking chain nodes by risk
   concentration", "Weighing the three scenario triggers", "Opening the live case dashboard"),
   `:142` (checklist aria-label "Analysis progress"). It is a timed script over static JSON;
   AGENTS.md forbids describing playback as dashboard logic or external analysis. Relabel
   "Play scripted walkthrough", caption the checklist "Scripted steps (timed playback over the
   frozen corpus — no live analysis)", and mark the topbar (`:96,112`) "scripted analyst
   walkthrough".
5. **Hardcoded scenario values and status presented as current** — current main
   `src/data/scenarios.ts` carries `currentValue: 100` (`:95`, lastUpdated 2025-12-15) and
   `currentValue: 18125` (`:154`, lastUpdated 2025-10-13), threshold `24150` (`:139`), and
   Tightening `status: "approaching"` / `statusSince: "2026-01-29"` (`:157-158`). These render
   as live-looking readouts ("18125 of 24150 t" + progress bar via `triggerReadout`,
   `src/lib/scenarioDetail.ts`; "Approaching · since 2026-01-29" pill,
   `ScenarioTree.tsx:31`) and main's `scenarios.test.ts:53-56` now asserts them. Facts to
   label: **18,125 t is a source-backed Q4-2025 allocation but hardcoded in the KPI text**
   (`caseData.json:1203`); **24,150 t is analyst-derived (96,600/4), not published, and the
   actual Q4 value 18,125 is already below it — the trigger is miscalibrated/illustrative**;
   "approaching" is an analyst-assigned illustrative status. All decideBy/owner/lead-time
   fields remain null (`:107,123,168,209`; action helper `:67-68`). **Keep-and-label vs revert
   remains a user decision** (Open questions); any labeling would be a proposed application
   change, not something already done.
6. **Quota-period overclaim** — "96,600 t/year cap for 2026-2027" appears at
   `src/data/caseData.json:1203`, `src/components/MethodologySheet.tsx:51`,
   `src/presentation/PresentationShell.tsx:20` and `README.md:5`. 96,600 t is the **2026**
   total (87,000 base + 9,600 strategic); **2027 is subject to quarterly adjustments**. Proposed
   rewording: "96,600 t 2026 total (87,000 base + 9,600 strategic); 2027 subject to quarterly
   adjustments".
7. **Signal-title wording vs sources (provenance)** — `src/data/caseData.json:1189` sig-091
   title *"Glencore reports zero Q4 DRC cobalt exports and pulls 2026 guidance"* overclaims:
   per the AI-assisted main-review pass the guidance change is n/a due to uncertainty and
   formal withdrawal is not established. Some original AI-assisted titles need wording
   correction; coordinate with the provenance session (also AI-assisted agent review) before
   any data edit. **Any title change is a proposal only — frozen corpus titles remain
   unchanged unless separately approved.** Demo cut excludes sig-079 (`:1033`, URL 404/blocked
   at agent check) and treats sig-069/sig-073 (`:903,955`, MINING.COM) as session-reported only.
8. **Live-sounding KPI status lights** — hand-set statuses in `src/data/caseData.json` (`kpis`)
   rendered as Normal/Elevated/Critical (`STATUS_LABEL`, `src/lib/tabHash.ts:30`; legend
   `src/routes/index.tsx:154-161`). Main already added the honest sentence *"V1 KPI lights
   reflect analyst-curated thresholds over source-linked events…"* (`index.tsx:205-206`) —
   keep it, and propose adding the missing label at the legend itself: "Illustrative statuses,
   analyst-assigned as of 29 Jan 2026 — not live feeds."
9. **Personal-name brand and attribution** — new `src/components/Wordmark.tsx` renders
   **"Edoardo Barca" / "ECONOMIC INTELLIGENCE & DEFENCE"** (`:14,17`; aria-label `:11`;
   header comment "edoardo-barca-brand v0.1.0" `:2`) on every screen (`ProductShell.tsx:20`,
   `PresentationShell.tsx:219`), and `src/routes/__root.tsx:87` sets author meta
   "Edoardo Barca". Per the attribution decision: origin credit goes to the **original
   hackathon team** (default unnamed until naming consent is confirmed); the **user is sole
   editor of the current/post-hackathon edition** and directed/reviewed the AI-assisted coding
   changes. Do not infer identity, claim original sole authorship, or erase teammates.
   **These are privacy, consent, and publication decisions for the user — not automatic
   replacements; this audit does not publish, replace, or infer consent for any personal name,
   teammate name, or public URL.** The personal wordmark and "Defence" role line also overclaim
   positioning for a non-operational prototype; `README.md:14-18` and
   `MethodologySheet.tsx:62-73` still list individual names/roles and need the same
   consent-gated treatment.
10. **Production-sounding methodology** — `src/components/MethodologySheet.tsx:43`
    ("how it would run in production"), `:104` ("Ingestion & auditability architecture"),
    `:110` ("The production trade-off ladder"), `:121` ("Schema-constrained extraction").
    Reframe as "How this frozen case file was built (V1)" and "Possible future ingestion ladder
    (not implemented)"; `roadmap.md` already marks these V2/not-in-V1.
11. **Five-point interpolated price series** — honestly called out at `Backtest.tsx:419-433`
    and `README.md:64-69`; keep both, and mirror "5 quoted points, interpolated (est.), not a
    licensed series" in any CV/handout mention. Never present the 90-day change column as
    measured performance.
12. **Unused monthly `prices` index** — `src/data/caseData.json` (`prices`, 13 months) still
    exported at `src/data/caseData.ts:38` and imported nowhere (grep-verified in current main).
    Intent remains an open user decision: delete or label "unused legacy index"; never present
    it as the chart's source.

## Appendix only

Keep the code; demote from the demo narrative. Nothing below is deleted.

- **Maps** — `GeoChainMap`/`GeoChainMapInner` and `NodeChain` (Overview) and the `#demo`
  finale map (`MapPhase`/`DemoWorldMap`). Appendix material; the "stylized routes, indicative
  positions" caption direction already exists.
- **Filters** — map direction/confidence, feed family/direction/confidence/**node** (node
  filter added in main, `SignalFeed.tsx:71,190-202`), backtest signal filters. Demo one filter
  (KPI) only.
- **Full dashboard tabs** — all four tabs remain reachable; guided path is Overview → Signals
  (KPI-filtered) → Scenarios → brief.
- **Retrospective timeline / Backtest tab** — appendix "technical depth"; lead with the
  data-honesty callout, not the chart.
- **Tests/build/architecture** — vitest suites (71/71 across 14 files at revision time),
  Cloudflare Workers deploy (`cloudflare.config.ts`, `README.md` dev/deploy sections),
  TanStack Start stack. Appendix for technical interviews (handout 05).
- **Methodology sheet** — keep reachable from the header (`ProductShell.tsx:33`) but reframe
  per Must-fix #10; appendix material, not a core-demo stop.

## Deferred

Explicitly out of scope for the CV MVP (do not build, do not imply):

- Live ingestion, NLP/NER/embedding pipelines, schema-constrained extraction (roadmap V2).
- Licensed weekly price series replacing the 5-point interpolation (roadmap V2).
- Populating `currentValue`/`decideBy`/owner/lead-time from real feeds (roadmap V2).
- More case files (lithium, rare earths, nickel) — the "Schema-ready" cards
  (`PresentationShell.tsx:336`) stay as labels only ("Coming soon"); no new minerals.
- Predictive scoring, weighted signal scoring, pool-level signal keys (marked "planned for V2"
  at `index.tsx:205-206` — keep them clearly marked planned).
- Operational write-back, alerting, or any "platform" behavior.
- Any Palantir affiliation, endorsement, branding, or proprietary asset.
- Redesign of AGENTS.md-protected mechanics: shared presentation helpers
  (`src/lib/overviewPresentation.ts` — note main's `NodeChain.tsx:3,27` now correctly uses the
  shared `stageSummary`), case-insensitive node matching, map-parent filter application,
  browser-safe backtest selection (`src/lib/backtestModel.ts`), synchronized KPI/feed/node
  selection, ProductShell header/footer, playback isolation (`src/presentation/`), dynamic
  Leaflet loading (`ClientOnly` + `lazy`).

## Open questions

- **Unused monthly `prices` index** (`caseData.json` / `caseData.ts:38`): delete or label
  legacy? User decision.
- **Keep-and-label vs revert** for the hardcoded scenario values in current main
  `scenarios.ts` (`currentValue` 100/18125 with lastUpdated dates; Tightening
  `status: "approaching"` / `statusSince: "2026-01-29"`). If kept, label illustrative wherever
  rendered (a proposed application change); if reverted, restore nulls/dormant and revert
  `scenarios.test.ts:53-56`.
- **Product/Worker naming** *(privacy/consent/publication decision for the user; nothing
  published or inferred by this audit)*: personal Wordmark brand (`Wordmark.tsx`) vs "Case
  Signal Compass"; Worker name still `corridor-sciences-po-ai-hackathon`
  (`cloudflare.config.ts:7`) — rename has deploy-tooling impact; deploy is out of scope here.
- **Public URL** *(privacy/consent/publication decision for the user; no URL is published or
  consented by this audit)*: `src/routes/index.tsx:28` sets `SITE_URL` to
  `https://corridor-sciences-po-ai-hackathon.barcaedoardo.workers.dev`, used in
  `og:url:47`, `og:image:48`, `twitter:image:58` — exposes the old Worker name and a personal
  name in link previews. User decision on the canonical public URL.
- **Teammate naming consent** *(privacy/consent decision; no names published or inferred)*:
  default to "original hackathon team" without names until consent is confirmed; then finalize
  `README.md:14-18` and `MethodologySheet.tsx:62-73`.

Resolved since the previous revision: the **signal-ID interaction** question is closed — main
`caseData.json` carries explicit sequential IDs sig-000…sig-091 (verified: 92 signals, IDs
sequential), `src/data/backtest.ts` now uses `signalId = (s) => s.id` with explicit-ID
`signalById` lookup, and the AI-assisted main-review comparison found all 92 signals identical
to baseline 1932e6f after excluding the added id field.

## Integration notes

- This revision re-based every citation on the **current main working tree** (read-only,
  2026-12-21). Main still carries uncommitted changes: ~30 modified files plus untracked
  `handouts/`, `src/components/SignalFeed.test.tsx`, `src/components/Wordmark.tsx` and deleted
  `public/corridor-logo.svg`. Items already fixed in main (do not re-do, verify only):
  NodeChain H2/caption and shared `stageSummary` usage; demo greeting; tab titles
  ("| Case Signal Compass"); Backtest honesty callout "retrospective recall"; case-library
  "reference case is populated" sentence; Overview "analyst-curated thresholds" sentence;
  scenarios tests updated for the hardcoded values. Items **introduced** in main that this
  audit flags: "Schema-ready" badges, "Live case" badge, hardcoded `currentValue`s +
  "approaching" status, personal-name Wordmark with "ECONOMIC INTELLIGENCE & DEFENCE", author
  meta, and the workers.dev `SITE_URL` in social meta.
- Test couplings in current main: `AnalystWindow.test.tsx:37,48,55` (button name + full prompt
  string); `scenarios.test.ts:53-56` (18125/100/approaching); `backtestModel.test.ts:164`
  ("N of 6" substring in `leadSummary`); `tabHash.test.ts:27` (tab title);
  `overviewPresentation.test.ts:7` (exact KPI value string); `SignalFeed.test.tsx:14,20,23`
  (sheet copy). Copy changes must update the paired test in the same change.
- **Everything in this document and its siblings is proposal-only** (see caveats at the top):
  no application change has been made or approved by this audit, and personal-name/public-URL
  items are user privacy/consent/publication decisions.
- Naming discrepancy: handout `04-product-ui-scope.md` asks for flat files
  `cv-mvp-output/04-product-scope.md` etc.; this session was instructed to use
  `cv-mvp-output/04/` as a directory. These files use the directory form; rename at
  integration if the flat form is preferred.
- Baseline reference: commit `1932e6f` (previous revision of this audit cited it; superseded
  by current-main citations above).
