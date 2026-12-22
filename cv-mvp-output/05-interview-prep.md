# EA-Corridor — interview preparation

**Status:** Frozen illustrative case · AI-assisted corpus and review · not operational, predictive, or validated.

## Read this first

- All provenance/source reviews were **AI-assisted agent reviews using web tools**. No human or domain-expert validation has occurred. A “main-review pass” was a separate AI-assisted agent pass, not human replication.
- AI-assisted reviews record an outcome for **all 92 signals**: 76 source inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected. The latest 80 rows ([`02-remaining-80-review.md`](02-remaining-80-review.md)) are single-session AI-assisted evidence with no independent replication. All 13 new wording corrections and the `sig-083` URL-only replacement are now applied per the APPROVAL ADDENDUM; `sig-083`'s title is unchanged and its historical blocked/partial-corroboration outcome is preserved (no verification upgrade). Of the 16 historical blocked outcomes, 14 access-blocked remain unresolved (`sig-079` and `sig-083` have approved corrected URLs; the historical count is unchanged). Source inspection is distinct from classification validation and from independent replication.
- The original hackathon team created the origin project. **Edoardo Barca, from CORRIDOR Project**, is the named editor of the current EA-Corridor edition; other teammates are unnamed pending consent.
- The defensible coding statement is: **“I directed and reviewed AI-assisted changes.”** Do not claim sole original authorship, that you wrote most lines, or that you can currently defend every line without preparation.
- The current application has null/dormant scenario trigger readings and decision fields. Earlier populated `currentValue`/`approaching` states were illustrative wiring and have been reverted. `currentStage()` returns only an explicitly fired stage, so the UI says **Not evaluated**, not Baseline. The allocation-observation schema contains an explicitly illustrative Q4-2025 example (2025-10-16 through 2025-12-31; expected = observed = 18,125 t): expected is a user-confirmed assumption, observed is AI-assisted inspected evidence, and evaluation returns `within_expected_base` with analyst review required. Strategic reserve/tolerance/owner/decide-by and trigger readings remain null; no action fires automatically.
- Corrections to `sig-043`, `sig-055`, `sig-079`, and `sig-091` are applied in the current corpus, along with all 13 new wording corrections from the 80-signal review. The monthly `prices` index was removed. Validation remains planned: no users, sessions, quotes, metrics, or outcomes exist.
- EA-Corridor is an independent project. Do not imply Palantir affiliation, endorsement, employment, access to classified data, or use of proprietary Palantir data.

## 60-second opening answer

“EA-Corridor is a frozen-case decision-support prototype I developed for my Security Studies work, building on an original hackathon team project. It looks at a cobalt export-quota case and asks how an analyst could move quickly from a decision question to linked evidence, competing explanations, and a one-page brief. I directed and reviewed AI-assisted changes to the current edition; I am not presenting it as a production engineering system or a forecasting tool. AI-assisted reviews record an outcome for all 92 signals: 76 source inspections supported narrowed claims—60 as stated and 16 with wording corrections, all now applied—16 sources were blocked, none rejected, and the latest 80 rows are single-session AI evidence with no independent replication. The main lesson for me was that the hardest part is not the dashboard—it is defining an honest ontology and making uncertainty visible.”

## Seven likely questions

### 1. Who is the user, and what decision does the product support?

**Answer:**

“The assumed user is a downstream cobalt procurement or supply-chain analyst preparing a pre-executive decision brief. The decision is not ‘press a button and trade’; it is whether to escalate a quota-compliance concern, seek alternative supply, or schedule another review. The prototype’s core path is: select Quota Compliance Risk, inspect the tagged signals, open the publisher link, compare scenario stages, identify contradicting evidence, and draft a brief with review triggers. The persona is assumed, not validated through user research.”

**Evidence:** `src/data/caseData.json`, `src/components/SignalFeed.tsx`, `src/components/ScenarioTree.tsx`, `cv-mvp-output/03-decision-brief-template.md`.

**Caveat:** Do not say analysts requested this workflow or that it improved a real decision. No operational users or measured outcomes exist.

**Likely follow-up:** “Who would own the decision?”

“In a real setting, a named procurement or risk owner would need to own it. In this prototype, owner, lead time, decide-by date, and next review are deliberately null or TBD.”

### 2. Walk me through one signal end to end.

**Answer using `sig-003`:**

“`sig-003` is dated 22 February 2025 and titled ‘DRC ARECOMS suspends all cobalt exports for four months.’ It has family Political, channel Policy/Quota, node corridor, KPI Quota Compliance Risk, direction Risk-up, confidence High, publisher International Energy Agency, and an IEA source URL. In the interface, the KPI selection and feed filters help an analyst find it; the drawer exposes the frozen fields and source link. The retrospective and scenario views can then place it beside other signals.”

“The source inspection and the classification are different evidence layers. An AI-assisted review inspected the IEA page and supported a narrowed source fact about the suspension. The Risk-up direction, High confidence, KPI mapping, and node assignment are AI-assisted/analyst classifications, not facts published by IEA, and they have not had human/domain validation.”

**Evidence:** `src/data/caseData.json` (`sig-003`), `src/components/SignalFeed.tsx`, `src/lib/filterSignals.ts`, `cv-mvp-output/02-provenance-log.md`.

**Likely follow-up:** “Was the source checked?”

“Yes, in an AI-assisted provenance review and a separate AI-assisted main-review pass. That is agent retrieval, not human or domain-expert validation. All 92 signals now have a recorded AI-assisted outcome, but source inspection is distinct from classification validation and from independent replication—the latest 80 rows were inspected in a single session with no replication.”

**Likely follow-up:** “Does High confidence mean the classification is correct?”

“No. It is a frozen label whose rubric and inter-rater reliability have not been validated.”

### 3. Why is the data model ontology-inspired?

**Answer:**

“I needed more than a chronological list of articles. The model separates signals from the decision objects they inform: each signal has a date, family, channel, node, KPI, direction, confidence, publisher, and URL. KPIs aggregate a decision concern; scenarios express conditional stages; chain-map rows support corridor-level discussion. That makes relationships explicit and testable in typed helpers.”

“The hardest part was defining the ontology of work: deciding what counted as a signal, a node, a KPI, a scenario trigger, and an action. A spreadsheet can represent links, but this prototype makes selected relationships explicit and easier to test. It is ontology-inspired, not a claim to have built a formal semantic-web ontology.”

**Evidence:** `src/data/caseData.ts`, `src/data/scenarios.ts`, `src/lib/overviewPresentation.ts`, `src/lib/scenarioDetail.ts`.

**Caveat:** Do not claim semantic interoperability, reasoning-engine inference, or a validated general ontology. This is one case-specific model.

### 4. Is this real data, and did engineers build it?

**Answer:**

“The case uses public/unclassified publisher links and a frozen corpus assembled with AI-assisted research. It is not a live feed. AI-assisted agents have recorded an outcome for all 92 signals. An earlier 12-signal quota-slice review inspected 11 cited sources with narrowed claims supported—8 as stated and 3 with wording corrections, since applied—and one original URL returned HTTP 404 (later corrected). A later 80-signal review inspected 65 sources with narrowed claims—52 as stated and 13 with wording-correction outcomes—with 15 blocked and 0 rejected. Combined: 76 inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked, 0 rejected; the latest 80 rows are single-session AI-assisted evidence with no independent replication.”

“The origin was a hackathon team project. I am the editor of the current edition and directed and reviewed AI-assisted changes. I am a Security Studies student, not a professional software engineer, so I would not present this as a production engineering build.”

**Current corrections:** all 16 wording-correction outcomes are applied — `sig-043` distinguishes the extension to 15 October from quotas starting 16 October; `sig-055` avoids overstating a pivot; `sig-091` says guidance uncertainty rather than established withdrawal; `sig-079` has a corrected URL/title and says resumption was announced with implementation uncertain; the 13 new corrections include material `sig-015`/`sig-026`/`sig-035`/`sig-065`; `sig-083` has an approved corrected URL (URL-only replacement, title unchanged, historical blocked/partial-corroboration outcome preserved — no verification upgrade); `sig-030`'s ellipsis was preserved within the existing sentence.

**Caveat:** Do not say all 92 sources were verified or that all sources support their titles—16 historical blocked outcomes stand (14 access-blocked remain unresolved; `sig-079`/`sig-083` have approved corrected URLs). Do not claim a verification upgrade for `sig-083`. Do not say company self-reports are independent confirmation, or that the current public deployment is live. No canonical public URL is established.

### 5. What failed, and what did you learn?

**Answer:**

“The first version made the interface sound more operational than the evidence allowed. It used early-warning/live-case language, presented scripted playback like analysis, and wired hardcoded scenario values so they looked like current readings. The retrospective timeline could also be read as proof of prediction.”

“The current edition reverts scenario trigger readings to null/dormant, reports Not evaluated instead of inferring a stage, labels the timeline retrospective, removes proxy trigger-fire rows and the unused monthly price index, applies all 16 wording-correction outcomes, narrows the copy, and records the AI-assisted review limits. Timeline recall is leakage-aware and exploratory: designated breaking-point signals cannot recall themselves, displayed windows are capped at 20 with omitted counts, and the current frozen-corpus result is 2/6 with median 54 calendar days—not validated performance. I also found that the `24,150 t` threshold—derived as `96,600 / 4`—is not decision-ready: it mixes reserve treatment, partial and full periods, metrics, and scopes. The period/metric/scope-aligned allocation-observation design ([`04/threshold-recalibration-proposal.md`](04/threshold-recalibration-proposal.md), retained as design history) is implemented with an explicitly illustrative Q4-2025 row: expected = observed = 18,125 t for 2025-10-16 through 2025-12-31. The expected side is my confirmed assumption, not an independently published base; the observed side is AI-assisted inspected evidence. It returns within expected base with analyst review required, and no action fires automatically. The former 24,150 t figure survives only in historical documentation.”

“My learning is that decision support fails trust before it fails visually. Provenance, empty fields, contradicting evidence, and clear labels are part of the product, not documentation cleanup.”

**Evidence:** `cv-mvp-output/04/implementation-changelog.md`, `src/data/scenarios.ts`, `src/lib/backtestModel.ts`.

**Likely follow-up:** “How do you know users trust it more?”

“I do not. That requires the planned task-based sessions and trust/comprehension measures; no validation results exist yet.”

### 6. Is this an independent project? Is it affiliated with Palantir?

**Answer:**

“Yes, it is an independent academic/hackathon-origin prototype. It is not affiliated with or endorsed by Palantir, and it does not use proprietary Palantir data or classified material. I am interested in roles such as Palantir Deployment Strategist because the job problem—helping an organization connect data, workflow, and decisions—matches the questions I explored, but the project is my own learning artifact.”

**Caveat:** Do not call it a Palantir product, a replica, a deployment, or evidence of operational experience. Describe it as a small decision-support prototype with a frozen public-source case.

### 7. What exactly did you personally contribute, and what did AI do?

**Answer template:**

“The original hackathon team created the origin project. For the current EA-Corridor edition, I am the named editor and my role was to direct and review AI-assisted changes. I defined the decision narrative and honesty requirements, reviewed the corpus and interface changes, ran the project’s checks, and prepared the demonstration and interview materials. AI assistance contributed to coding and research; the source reviews were also AI-assisted agent reviews, not human validation.”

Before the interview, replace general statements with specifics you can defend:

- Which files or features you requested, reviewed, changed, or can explain line by line.
- Which AI tools performed coding, research, source retrieval, and document drafting.
- Which decisions were yours, which were teammates’, and which were model proposals you accepted.
- How you checked AI output and what mistakes you caught.

Do not fill these with assumptions. If asked for detail you cannot support, say: “I can explain the decisions I reviewed, but I would not claim line-by-line authorship of AI-generated code.”

## Technical questions worth rehearsing

### Why are scenario readings null, and what does the Q4 example show?

Because the corpus does not contain a verified live feed or an operational derivation rule. Null/dormant trigger fields are more honest than hardcoded values rendered as current readings. `currentStage()` returns only an explicitly fired stage, so the UI displays **Not evaluated** rather than inferring Baseline. The allocation-observation schema is implemented ([`04/threshold-recalibration-proposal.md`](04/threshold-recalibration-proposal.md) retained as design history): legacy operator/threshold/unit/window are null, while an explicitly illustrative Q4-2025 observation covers 2025-10-16 through 2025-12-31 with expected = observed = 18,125 t and matching `announced_allocation` / `DRC_total` sides. Expected is a user-confirmed assumption; observed is AI-assisted source inspection with an excerpt and supporting signals. The evaluator returns `within_expected_base`, zero shortfall, and `reviewRequired: true`; the readout is prefixed **Illustrative example** and ends **analyst review required**. No progress bar renders, the scenario stays dormant, and no action fires automatically. Strategic reserve, materiality tolerance, owner, and decide-by remain null; real observations require separate domain decisions. The former `24,150 t` figure appears only as historical documentation. Below-80% payables are adverse for Tightening; at/above 80% is an illustrative Stability condition.

### What does the retrospective timeline actually test?

It applies deterministic event-selection logic to a frozen window with five quoted price points and six breaking points. `selectEventsInWindow()` combines eligibility, ascending date/ID ordering, and a cap of 20 per displayed window, with omitted counts rendered; the full window shows 20 of 92 signals and omits 72 signals and 0 breaking points. Proxy trigger-fire rows were removed. Exploratory recall uses the same eligible same-KPI High Risk-up signal for display and lead days, excludes designated breaking-point signals to prevent circular recall, and currently yields 2/6 with median 54 calendar days. It demonstrates interface and helper behavior; it cannot establish predictive performance or out-of-sample validity.

### How do filters stay consistent?

Map direction/confidence filters are applied once in the map parent and the resulting corpus is passed to popup matching and stage summaries. Optional `geo_node_ids`/`pool_keys` are validated and mutually exclusive; stage matching is always required, direct/pool keys only narrow approved matches, and all current unkeyed signals use case-insensitive stage fallback. Signal Feed family/dropdown filters intersect through a shared helper, and KPI selection is shared with overview navigation. These mechanics are covered by the existing test suite.

### What happens in the scripted demo?

Presentation-local state and timers play a predetermined walkthrough after viewport activation. It does not invoke live dashboard analysis. Scripted playback uses local vector geography and fonts and makes no external requests during playback; after the finale, the native dashboard may load its configured OSM/CARTO tiles. Demo snapshots and geography are presentation-local, native Leaflet loads dynamically after hydration, and the normal dashboard renders after the finale.

### What is the backend?

An SSR Worker serves the React application. Data is static and frozen; there is no database, live ingestion, or operational write-back. `cloudflare.config.ts` names the Worker `ea-corridor`, but configuration is not proof of deployment.

### What security controls exist?

The project uses public/unclassified material, source URLs, confidence labels, Worker redaction configuration, request-scoped AsyncLocalStorage error capture, baseline security headers, and a per-request nonce-based production CSP with a stricter standalone error-page CSP. Development alone has broader HMR allowances; inline styles remain allowed for React/D3. It has no authentication, authorization, classified-data handling, tenant isolation, or formal operational security certification. See `SECURITY.md`; do not present it as secure for sensitive data.

## Claim / evidence / caveat table

| Claim you may make | Evidence | Required caveat |
|---|---|---|
| Built a frozen-case decision-support prototype | Application routes/components and frozen corpus | Not operational or production-validated |
| Original project came from a hackathon team | Project history and attribution decision | Current editor is Edoardo Barca, from CORRIDOR Project; teammates unnamed pending consent |
| Directed and reviewed current AI-assisted changes | Current edition history and user-approved attribution | Do not claim sole authorship or unwarranted line-level credit |
| 92 signals with explicit IDs and source URLs | Fresh JSON audit | URL presence does not prove claim support |
| AI-assisted reviews cover all 92 signals | `02-provenance-log.md`, `02-verified-subset.json`, [`02-remaining-80-review.md`](02-remaining-80-review.md) | 76 inspections with narrowed claims (60 as stated + 16 wording-correction outcomes, all now applied); 16 blocked; 0 rejected; latest 80 rows single-session with no independent replication; 14 access-blocked remain unresolved (`sig-079`/`sig-083` have approved corrected URLs; historical 16-blocked count unchanged); no human validation |
| Core demo uses five signals | `sig-003`/`043`/`050`/`055`/`091` in corpus and demo script | `sig-069`/`073` session-reported appendix only; `sig-079` corrected but outside core; core five unchanged by the 80-signal review; flags pending domain review: `sig-072`/`sig-091` tension, Kalando/Kalondo/Mulondo place names; `sig-083` has approved corrected URL (URL-only; title unchanged; no verification upgrade) |
| Scenario readings are null; Q4 allocation row is illustrative | `scenarios.ts`, `src/lib/allocationObservation.ts`, `src/lib/scenarioDetail.ts`, and coupled tests | No fired stage means `currentStage()` is null and the UI says Not evaluated. Q4-2025 expected = observed = 18,125 t is explicitly illustrative: expected is user-confirmed, observed is AI-assisted inspected, result is within expected base with review required; reserve/tolerance/owner/decide-by remain null; no automatic actions |
| Retrospective timeline is deterministic and capped | `backtest.ts`, `backtestModel.ts`, tests | Exploratory recall currently 2/6, median 54 days; breaking-point signals excluded; date/ID ordering and cap 20 with omitted counts; not predictive or out-of-sample validation |
| Tests/typecheck/lint/audit/build/E2E pass | Final gap-resolution results in technical appendix/changelog | Internal checks only: 25 files/128 tests, typecheck, zero-warning lint, 0 high-severity audit findings, build with existing CSS sourcemap warning, and 4/4 Playwright tests; remote CI has not run |
| Validation is planned | `03-validation-plan.md`, `03-validation-note.md` | No sessions, participants, quotes, metrics, or outcomes |

## Questions to resolve before an actual interview

1. Which exact files/features can you explain and defend without AI assistance?
2. Which AI tools did coding, research, retrieval, and writing, and what did you personally verify?
3. Do teammates consent to being named, or should the original team remain unnamed?
4. Is there a canonical public URL you can demonstrate, or will the demo be local?
5. What are the exact target posting’s country, graduation, work-authorization, clearance, and onsite requirements?
6. Can you schedule 3–5 real task-based feedback sessions and record results honestly?
7. Who performs human/domain replication of the AI-assisted outcomes (including `sig-069`/`sig-073`), and how are the 14 remaining access-blocked outcomes resolved?
8. Can a domain reviewer resolve the `sig-072`/`sig-091` cross-source tension and the Kalando/Kalondo/Mulondo place-name inconsistency, supply approved real geographic mappings, and provide actual period/source observations, materiality tolerance, and owner/decide-by for operational use—distinct from the illustrative Q4 example?

## Final rule

If a claim is not supported by the current repository, a dated review artifact, or a real user result, do not say it. “I directed and reviewed AI-assisted changes, and here are the limits I found” is stronger and more credible than an operational claim the evidence cannot support.
