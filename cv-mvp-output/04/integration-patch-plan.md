# Implementation sequence

> **PRE-IMPLEMENTATION PROPOSAL — do not reapply blindly.** The current product is **EA-Corridor**. This document preserves a dated 2026-12-21 audit/plan for the predecessor Case Signal Compass working tree. Every file:line citation, “current main” description, and proposal-only statement below is historical. The approved implementation is recorded in the [implementation changelog](implementation-changelog.md): corrections for `sig-043`/`sig-055`/`sig-079`/`sig-091` are applied, scenarios are null/dormant, and monthly `prices` is removed; `sig-079` remains outside the core five. Use the changelog and current source—not these old line numbers—for any further work. All reviews were AI-assisted; no human/domain-expert or user validation has occurred.
> **COMPLETION-PASS ADDENDUM:** [`02-remaining-80-review.md`](../02-remaining-80-review.md) subsequently reviewed the other 80 signals. Current combined coverage is 92 recorded AI-assisted outcomes: 76 inspections (60 as stated +16 correction outcomes) and 16 blocked. The new rows are single-session/not independently replicated; 13 new wording corrections remain proposals. Coverage counts and proposals below are historical to this snapshot.
> **APPROVAL / IMPLEMENTATION ADDENDUM (2026-12-21):** All 13 new title corrections and the `sig-083` URL-only replacement are now applied; all 16 wording-correction outcomes are applied. `sig-083` retains its title and historical blocked/partial-corroboration caveat; 14 of the 16 historical blocked outcomes remain access-limited. The allocation observation schema is implemented with null active evidence, a `not_evaluated` readout, dormant scenarios, no legacy allocation progress bar, and no automatic actions; the former `24,150 t` value is historical documentation only. The new 80 rows remain single-session with no independent replication; `sig-072`/`sig-091` and place-name flags remain open for domain review.

Ordered, file-by-file plan for the main session, **a pre-implementation snapshot re-based on the then-current main working tree**
(read-only inspection 2026-12-21). Line numbers refer to that review-time main tree. Preserve all
AGENTS.md-protected mechanics and unrelated uncommitted user work; this plan does not broaden
into protected mechanics or new features.

> **Review-provenance caveat.** Provenance/source reviews referenced in this plan (the
> 12-signal quota-slice review, the main-review reopening of sig-003/043/050/055/091, the
> MINING.COM blockage, the sig-079 URL check) were **AI-assisted agent reviews using web tools
> — no human or domain-expert validation has occurred**. "Main review" means a separate
> AI-assisted main-review pass, not human replication; the core five signals are
> agent-reviewed, not human-verified.
>
> **Historical proposal-only caveat.** Every step below was a proposal requiring approval at review time; none had yet been applied. The approved implementation is recorded in the [implementation changelog](implementation-changelog.md), not by re-running this plan. Document-level labels and frozen-title/value statements below are historical. Teammate names and any future public URL remain privacy/consent/publication decisions; the current editor attribution was separately supplied and applied.

0. **Baseline check (already run by this session):** `npm test` in main — 71/71 passed across
   14 files at revision time. Re-run after each approved step below.
1. **Attribution decision first (blocks steps 2, 8, 9).** Confirm naming consent with the user —
   this is a **privacy/consent/publication decision for the user; do not publish or infer
   consent** for personal or teammate names. Default until then: "original hackathon team"
   (unnamed) for origin; user as sole editor of the current/post-hackathon edition who
   directed/reviewed AI-assisted coding changes. Do not infer identity, claim original sole
   authorship, or erase teammates.
2. **`src/components/Wordmark.tsx` + `src/routes/__root.tsx:87`** — user privacy/consent
   decision first, **not an automatic replacement**. If approved: replace the personal-name
   wordmark ("Edoardo Barca" / "ECONOMIC INTELLIGENCE & DEFENCE", `Wordmark.tsx:11,14,17`)
   with a neutral "Case Signal Compass" wordmark pending consent; set author meta to the
   consented attribution string. Usages: `ProductShell.tsx:20`, `PresentationShell.tsx:219` —
   component swap only, no layout change.
3. **`src/lib/backtestModel.ts:194-199`** — rewrite `leadSummary` to drop "the platform" and
   add the retrospective/not-validated qualifier, keeping the "N of 6" substring asserted at
   `src/lib/backtestModel.test.ts:164` (or update that test in the same approved change).
4. **`src/lib/tabHash.ts:5` + `src/components/Backtest.tsx`** — change only the tab `label`
   (keep `value: "backtest"` for hash/URL-state compat) to "Timeline (retrospective)"; H2
   `:415` → "Retrospective case timeline"; legend `:806` → proxy wording; "The warning signs"
   `:908` → "Prior risk-up signals (30 days before)"; "No early warning" `:985` → "No prior
   high-confidence signal"; add "5 quoted points" to the price-source caption `:817`. Keep the
   honesty callout `:419-433` verbatim (already improved in main). Update `tabHash.test.ts:27`
   only if other tab labels/titles change.
5. **`src/components/ProductShell.tsx`** — tagline `:22`; footer method line `:64-65`; remove
   or replace the "Brand system v0.1.0 (draft)" footer line `:68-69`. Text-only; keep the
   header/footer structure around the Outlet exactly as is (AGENTS.md).
6. **`src/routes/index.tsx`** — meta/og/twitter descriptions `:37,43,56`; root-level sites in
   `__root.tsx:84-85,89-92`; status-legend label at `:154-161` ("Illustrative statuses,
   analyst-assigned as of 29 Jan 2026 — not live feeds"); soften "ontology schema" `:202`.
   Keep the already-honest `:205-206` sentence. `SITE_URL` `:28` (og:url `:47`, og:image `:48`,
   twitter:image `:58`) is a **user privacy/consent/publication decision — do not publish or
   infer a public URL**; act only on the user's canonical-URL decision.
7. **`src/presentation/PresentationShell.tsx`** — hero H1 `:231-232`; "Live case" badge `:328`
   → "Reference case — frozen"; "Schema-ready" badges `:336` → "Coming soon"; case-library
   sentence `:343-344` (soften "ontology schema"); scripted-step list + caption `:21-27,142`;
   step "Opening the live case dashboard" `:26`; "Run analysis" `:136` → "Play scripted
   walkthrough"; analystPrompt `:19-20` ("drifting toward" ending + 96,600/2026-2027 phrasing)
   + assumed-user caption; topbar `:96,112` → "scripted analyst walkthrough"; "Run the demo"
   `:242` → "Play the scripted demo". **Update `src/presentation/AnalystWindow.test.tsx:37,48,55`
   in the same approved change** (hardcoded prompt string + button name).
8. **`README.md:3,5,6,14-18` + `src/components/MethodologySheet.tsx:43,51,62-73,104,110,121`** —
   positioning line; 96,600/2026-2027 rewording (2026 total 87,000 base + 9,600 strategic;
   2027 quarterly adjustments); "backtest" → retrospective; team attribution per step 1
   (default unnamed original hackathon team + current-edition sole-editor line — user
   consent decision); methodology description and pipeline section reframed as
   not-implemented. Keep README Data honesty `:64-69` verbatim.
9. **`src/data/caseData.json:1203` + `src/data/scenarios.ts:95,139,154,157-158`** — KPI value
   rewording proposal (18,125 source-backed but hardcoded; 96,600 2026-only) — updating this
   string requires updating `src/lib/overviewPresentation.test.ts:7-8` in the same approved
   change. Scenario values: **user decides keep-and-label vs revert** (open question). If
   kept: propose labeling currentValue readouts "(illustrative, hardcoded)" at render
   (`ScenarioTree.tsx:120-122` / `triggerReadout` in `src/lib/scenarioDetail.ts`), label the
   24,150 threshold "analyst-derived (96,600/4), illustrative — actual Q4-2025 18,125 t
   already below it", pill "Approaching (illustrative)" + detail line "statuses are
   analyst-assigned…"; keep `scenarios.test.ts:53-56` green. If reverted: restore nulls/dormant
   and revert `scenarios.test.ts:53-56` to null assertions. Either way, propose changing the
   "Buyer-configured" null label (`ScenarioTree.tsx:47,213`) to "Not set in this prototype".
10. **Signal-title/provenance copy (coordinate with the provenance session — itself an
    AI-assisted agent review — before any data edit)** — sig-091 title (`caseData.json:1189`)
    wording correction proposal per source re-inspection (do not assert guidance withdrawal,
    which the AI-assisted main-review pass found not established); sig-079 (`:1033`) excluded
    from the demo cut with a provenance note; sig-069/sig-073 (`:903,955`) marked
    session-reported only. Demo cut: sig-003 (`:45`), sig-043 (`:565`), sig-050 (`:656`),
    sig-055 (`:721`), sig-091 (`:1189`) — an **agent-reviewed subset, not human-verified**.
    State the review counts (12 reviewed / 11 sources inspected / 80 of 92 unreviewed — all
    AI-assisted agent reviews) in demo and CV materials without implying human verification.
    **All title/wording changes were proposals only at review time; approved corrections are recorded in the implementation changelog; frozen corpus titles were then unchanged
    unless separately approved.**
11. **`src/components/NodeChain.tsx:17`** — aria-label "Optimized node-to-node chain" →
    "Stage-level signal counts" (H2/caption/shared-helper already fixed in main — verify only).
12. **`src/components/SignalFeed.tsx:392` + `src/components/ScenarioTree.tsx:370,410`** —
    "lands on…moves…" → "tagged to…linked to…"; subtitle → "Where this frozen case sits…";
    "You are here" → "Current stage in this frozen file". Check `SignalFeed.test.tsx:14,20,23`
    assertions still match.
13. **`src/data/caseData.ts:38` + `caseData.json` (`prices`)** — only after the user decides
    intent (open question): delete export + key, or label "unused legacy index — not charted".
14. **Naming/Worker/public URL (user privacy/consent/publication decisions; deploy out of
    scope)** — Worker name `cloudflare.config.ts:7` ("corridor-sciences-po-ai-hackathon")
    rename at next deploy only after the user's naming decision; keep
    `cloudflare-config.test.ts` green. Do not publish or infer consent for names or URLs.

## Regression checks

Run in the main checkout after implementing approved steps (this session ran only the
pre-change baseline):

1. `npm test` — full vitest suite (baseline at revision time: 71/71 across 14 files, actually
   run by this session). Watch:
   - `src/presentation/AnalystWindow.test.tsx:37,48,55` — button name + full prompt string + timing
   - `src/data/scenarios.test.ts:53-56` — 18125/100/"approaching" assertions (keep-or-revert decision)
   - `src/lib/backtestModel.test.ts:164` — "N of 6" substring in `leadSummary`
   - `src/lib/tabHash.test.ts` — hash routing (`:13-24`), tab title (`:27`), `STATUS_LABEL` (`:30`)
   - `src/lib/overviewPresentation.test.ts:7-8` — exact KPI value string
   - `src/components/SignalFeed.test.tsx:14,20,23` — sheet copy assertions
   - `src/test/cloudflare-config.test.ts` — if the Worker name changes (user decision)
2. `npx tsc --noEmit` and `npm run lint` — clean.
3. `npm run build` — production build succeeds (Workers output).
4. Manual walkthrough at `/` and `/#demo`:
   - Dashboard default at `/`; tab hashes still switch; `#demo` opens the presentation; finale
     still portals the map then renders the native dashboard (no iframes).
   - KPI card click still opens the Signal Feed with synchronized KPI filter; node chips
     (NodeChain) still open the node-filtered feed.
   - Map direction/confidence filters still apply once in the map parent and drive popup
     matching and stage summaries consistently.
   - Backtest URL view state (`?tab=&from=&to=&bp=`) still restores/saves; Prev/Play/Next tour
     works; browser-safe selection helper untouched.
   - Scenario ladder keyboard navigation and `#scenarios-logic` toggle still work.
   - Dynamic Leaflet loading unchanged (maps only after hydration; no SSR errors).
5. Grep audit: `grep -rni 'early-warning\|live case\|the platform\|Run analysis\|schema-ready\|2026-2027' src README.md`
   returns only intentionally retained hits (roadmap V2 notes clearly marked not-in-V1).
6. Attribution/consent audit: `grep -rn 'Edoardo\|Koloskov\|Rajeev\|DEFENCE' src README.md`
   returns only locations the user has explicitly consented to publish — nothing is published
   or inferred by this plan.
7. Link-preview check: og/twitter description, og:url and author meta show only
   user-consented wording/URL (page source or share debugger).

## Open questions

- **Unused monthly `prices` index** (`caseData.json` / `caseData.ts:38`): delete or label
  legacy? User decision.
- **Keep-and-label vs revert** for hardcoded scenario values in current main `scenarios.ts`
  (`currentValue` 100/18125 with lastUpdated dates; Tightening "approaching"/2026-01-29).
- **Product/Worker naming** *(user privacy/consent/publication decision; nothing published or
  inferred here)*: neutral product wordmark vs personal brand (`Wordmark.tsx`); Worker name
  `corridor-sciences-po-ai-hackathon` (`cloudflare.config.ts:7`).
- **Public URL** *(user privacy/consent/publication decision; no URL published or consented
  here)*: `SITE_URL` (`src/routes/index.tsx:28`) currently
  `corridor-sciences-po-ai-hackathon.barcaedoardo.workers.dev` in og:url/og:image/twitter:image.
- **Teammate naming consent** *(user privacy/consent decision; no names published or
  inferred)*: default unnamed "original hackathon team" until confirmed.

Resolved since the previous revision: **signal-ID interaction** — main `caseData.json` has
explicit sequential IDs sig-000…sig-091 (verified: 92 signals, sequential), `backtest.ts` uses
`signalId = (s) => s.id` with explicit-ID lookup, and the AI-assisted main-review comparison
found all 92 signals identical to baseline 1932e6f excluding the added id field. No further
action.

## Integration notes

- All citations re-verified against the **current main working tree** (read-only, 2026-12-21);
  main still has ~30 modified files plus untracked `handouts/`, `SignalFeed.test.tsx`,
  `Wordmark.tsx` and deleted `public/corridor-logo.svg`. Preserve all of it; this plan proposes
  copy/label changes only.
- Already in main (verify, don't duplicate): Backtest "retrospective recall" callout
  (`Backtest.tsx:419-433`); Overview "analyst-curated thresholds" sentence (`index.tsx:205-206`);
  NodeChain H2 "Stage-level signal pressure" + caption + shared `stageSummary`
  (`NodeChain.tsx:3,18,27,40-41`); demo greeting (`PresentationShell.tsx:116`); tab titles
  ("| Case Signal Compass", `tabHash.ts:26-28`); case-library "reference case is populated"
  (`PresentationShell.tsx:343-344`); scenarios tests for hardcoded values
  (`scenarios.test.ts:53-56`).
- Introduced in main and flagged by this audit: "Schema-ready" badges, "Live case" badge,
  hardcoded currentValues + "approaching" status, personal-name Wordmark with "ECONOMIC
  INTELLIGENCE & DEFENCE", author meta "Edoardo Barca" (`__root.tsx:87`), workers.dev SITE_URL
  with old brand + personal name in social meta (`index.tsx:28,47,48,58`), footer "Brand system
  v0.1.0 (draft)" (`ProductShell.tsx:68-69`), "Buyer-configured" null label
  (`ScenarioTree.tsx:47,213`). The personal-name and public-URL items are **user
  privacy/consent/publication decisions, not automatic replacements**.
- AGENTS.md mechanics are out of scope for edits: shared presentation helpers and
  case-insensitive node matching (`src/lib/overviewPresentation.ts`), map-parent filter
  application (`GeoChainMap.tsx`), browser-safe backtest selection (`src/lib/backtestModel.ts`),
  synchronized KPI/feed/node selection (`src/routes/index.tsx` + `SignalFeed.tsx` +
  `NodeChain.tsx`), ProductShell header/footer, playback isolation and dynamic Leaflet loading
  (`src/presentation/`). All proposed changes are copy/label-only within those constraints; no
  new features.
- Test baseline verified by this session in main at revision time: 71/71 across 14 files
  (`npm test`, vitest v4.1.12). No source files were edited, no commits made; the only files
  changed in this worktree are the three documents under `cv-mvp-output/04/`.
- **All steps above are proposals requiring user approval.** Reviews referenced are AI-assisted
  agent reviews using web tools, not human/domain-expert validation; personal-name and
  public-URL items are privacy/consent/publication decisions — nothing is published or
  consented by this document.
- Naming discrepancy: handout `04-product-ui-scope.md` expects flat `cv-mvp-output/04-*.md`
  files; this session was instructed to use the `cv-mvp-output/04/` directory. Pick one at
  integration.
