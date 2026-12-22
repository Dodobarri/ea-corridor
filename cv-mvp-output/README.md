# EA-Corridor — CV MVP evidence package

**Status:** Frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.

**Review provenance:** All source/provenance reviews referenced here were performed by AI coding agents using web tools. No human or domain-expert validation has occurred. “Main-replicated” means a separate AI-assisted review pass, not human replication. The completion-pass 80 rows are single-session evidence and have not been independently replicated.

**Attribution:** Origin: the original hackathon team, unnamed pending teammate-name consent. Current edition: **Edoardo Barca, from CORRIDOR Project**, sole editor, who directed and reviewed AI-assisted coding changes. This does not claim sole authorship of the original project or that the editor personally wrote most lines.

**Current implementation:** The approved application and data patch has been applied locally. See [`04/implementation-changelog.md`](04/implementation-changelog.md) for exact changes and final verification. The earlier `02-provenance-log.md`, `02-methodology.md`, and `02-verified-subset.json` files and original product-audit documents are dated **pre-implementation snapshots**; [`02-remaining-80-review.md`](02-remaining-80-review.md) is the newer completion-pass evidence. Do not treat old scenario values, title status, coverage counts, or line citations as current.

## Start here

1. **Narrative:** [`01-cv-narrative.md`](01-cv-narrative.md) — current positioning, CV bullets, pitch, claims matrix, and posting checklist.
2. **Demo:** [`03-demo-script.md`](03-demo-script.md) — current human-led walkthrough with measured spoken-word counts.
3. **Brief:** [`03-decision-brief-print.pdf`](03-decision-brief-print.pdf) — **verified one A4 page**; editable sources: [`03-decision-brief-template.md`](03-decision-brief-template.md) and [`03-decision-brief-print.html`](03-decision-brief-print.html).
4. **Evidence:** [`02-remaining-80-review.md`](02-remaining-80-review.md) — current completion-pass review; [`02-provenance-log.md`](02-provenance-log.md), [`02-methodology.md`](02-methodology.md), and [`02-verified-subset.json`](02-verified-subset.json) — earlier dated evidence with historical counts.
5. **Feedback:** [`03-validation-plan.md`](03-validation-plan.md), [`03-feedback-form.md`](03-feedback-form.md), and [`03-validation-note.md`](03-validation-note.md). Validation is planned; no sessions, participants, quotes, or metrics exist.
6. **Interview/technical depth:** [`05-interview-prep.md`](05-interview-prep.md) and [`05-technical-appendix.md`](05-technical-appendix.md).
7. **Implementation:** [`04/implementation-changelog.md`](04/implementation-changelog.md). The older [`04/product-scope.md`](04/product-scope.md), [`04/copy-register.md`](04/copy-register.md), and [`04/integration-patch-plan.md`](04/integration-patch-plan.md) are retained only as pre-implementation proposals.

## Current implementation state

- Product: **EA-Corridor**. Worker and private npm package: **`ea-corridor`**. No deployment was performed.
- Public attribution: **Edoardo Barca, from CORRIDOR Project**. Canonical/social URL metadata was removed rather than inferred.
- The corpus has 92 signals with explicit IDs `sig-000`–`sig-091`.
- All scenario trigger `currentValue`/`lastUpdated` fields are null; all scenario statuses are dormant with null `statusSince`. Owner, lead-time, reversible, and decide-by fields remain null.
- The allocation trigger uses the implemented period/metric/scope-aware observation schema with an **explicitly illustrative Q4-2025 example**: 2025-10-16 through 2025-12-31, `announced_allocation` / `DRC_total`, expected = observed = **18,125 t**. Expected is a user-confirmed assumption, not an independently published expected base; observed is AI-assisted inspected Glencore evidence with supporting `sig-043`/`sig-050`/`sig-055`. Strategic reserve, materiality tolerance, owner, and decide-by remain null; trigger `currentValue`/`lastUpdated` remain null. Evaluation returns `within_expected_base`, zero shortfall, and `reviewRequired: true`; the readout is prefixed **Illustrative example** and ends **analyst review required**. Scenarios remain dormant and no action fires automatically. The former `24,150 t` value is historical documentation only. See the [design and implementation addendum](04/threshold-recalibration-proposal.md).
- Approved title corrections are applied to the earlier `sig-043`/`sig-055`/`sig-091`/`sig-079` records and all 13 completion-pass signals, including material `sig-015`/`sig-026`/`sig-035`/`sig-065`. The `sig-083` URL-only replacement is also applied with its title and historical corroboration caveat unchanged; coupled demo titles are synchronized.
- The unused monthly `prices` array and export were removed. The separate five-point retrospective `priceSeries` remains with interpolation and source-limit caveats. Displayed timeline windows use deterministic date/ID ordering and a cap of **20 events**, with omitted counts rendered; the full window shows 20 of 92 signals and reports 72 signals and 0 breaking points omitted.
- Optional, mutually exclusive `geo_node_ids`/`pool_keys` are validated for references, duplicates, exclusivity, and stage consistency. Direct IDs narrow to a node; pool keys require pool and stage. No real mappings are populated, so all current signals use case-insensitive stage fallback and map counts are stage-level, not precise geolocation.
- Below-80% hydroxide payable share is adverse for Tightening; at/above 80% is an illustrative Stability condition. The two-quarter and seven-day thresholds are unchanged.
- Production SSR uses a per-request nonce-based CSP with stricter standalone error policies; development alone has broader HMR allowances and inline styles remain allowed. See [`../SECURITY.md`](../SECURITY.md).

## Evidence summary — current AI-assisted coverage

- **All 92 signals now have a recorded AI-assisted outcome:** **76 inspections with narrowed claims supported** and **16 blocked/unverified**; zero rejected. This does not mean all 92 titles are verified or that every source supports its corpus wording.
- The 76 inspections comprise **60 supported as stated + 16 wording-correction outcomes**. All 16 corrections are now applied: the earlier three (`sig-043`, `sig-055`, `sig-091`) and all 13 completion-pass proposals, including material `sig-015`, `sig-026`, `sig-035`, and `sig-065`.
- The earlier 12-signal review contributes 11 inspections and one blocked original `sig-079` URL. The [completion-pass 80-signal review](02-remaining-80-review.md) contributes 65 inspections (52 as stated + 13 correction outcomes, now applied) and 15 blocked outcomes. Every new row is **single-session AI-assisted evidence with no independent replication**.
- The core demo cut remains **`sig-003`, `sig-043`, `sig-050`, `sig-055`, `sig-091`**, reopened in a separate AI-assisted review pass. `sig-069` and `sig-073` are optional session-reported appendix evidence because the main automated reader was blocked.
- `sig-079` has an applied corrected URL/title but remains outside the core five because resumption was announced with implementation uncertain. `sig-083` also has an approved corrected URL, with its title and historical blocked/partial-corroboration outcome unchanged. Of the 16 historical blocked outcomes, 14 remain access-limited. Domain review is still required for the `sig-072`/`sig-091` cross-source tension and the Kalando/Kalondo/Mulondo place-name inconsistency.
- AI-assisted KPI mappings, directions, confidence labels, statuses, and scenario thresholds remain unvalidated classifications or analyst-assigned illustrations. Source inspection is not human/domain validation.

### Quota facts that must stay attached

- `96,600 t` is the **2026 total**: `87,000 t` base plus `9,600 t` strategic reserve. The 2027 level is subject to quarterly adjustments.
- `18,125 t` is the source-backed Q4-2025 allocation (`3,625 + 7,250 + 7,250`), although hardcoded in the KPI string.
- The former `24,150 t` value (`96,600 / 4`) is retained only as historical documentation. The implemented rule requires matching period, metric, scope, values, sources, and evidence-review metadata. Its current Q4-2025 row is explicitly illustrative (2025-10-16 through 2025-12-31; expected = observed = 18,125 t), with a user-confirmed expected-side assumption and AI-assisted inspected observed-side evidence; it returns `within_expected_base` with analyst review required, not a live threshold or automatic fire. Partial Q4-2025, full-quarter base, strategic reserve, and allocation/export/compliance scopes cannot be mixed. See the [design and implementation addendum](04/threshold-recalibration-proposal.md).
- `sig-091` supports zero Q4 exports by KCC/Mutanda and guidance shown as `n/a` because of uncertainty; formal withdrawal of earlier guidance was not established.

## Verification

Earlier final-integration baseline on 2026-12-21 (retained as history): **16 test files / 84 tests**, `npx tsc --noEmit`, JSON/data deep-diff audits, and client/SSR production builds. Lint exited 0 with only the two pre-existing fast-refresh warnings; the build retained the existing Vite CSS sourcemap warning. The local app returned HTTP 200 with current metadata, and the local-link scan found **110 links / 0 missing targets** across 24 Markdown files plus the print HTML. The regenerated decision brief is **one A4 page**, 149,852 bytes, SHA256 `02d8676fe1609fc6b9ea8a1a9f65b24c204ace8aeff38b3ac08e51044b47338a`.

### Apply-pass addendum — 2026-12-21

The determinate product/code review fixes are implemented and the current narrative, demo, interview, and technical documents are synchronized. Latest checks passed: **19 test files / 104 tests**, `npx tsc --noEmit`, lint exit 0 with only the two known Fast Refresh warnings, and client/SSR production builds with only the known Vite CSS sourcemap warning. A fresh production preview returned HTTP 200 with baseline security headers and served the self-hosted font. Chromium verified persistent URL-backed filters, atomic clearing, Back/refresh agreement, Not-evaluated scenario copy, explicit scenario destinations/map pools, visible focus, non-overlapping mobile controls, exploratory **2/6 median-54-day** timeline wording, zero external origins during scripted playback, post-finale `#overview`, the documented native OSM tile request after the finale, and zero page errors. Document remeasurement: demo **387 words / 180 seconds**, pitch **196 words**, brief unchanged at **814 words / 51 lines**, and **110 local links / 0 missing**. The print HTML/PDF were not changed or regenerated in this pass. Authoritative commands, measurements, scope, and remaining limitations are recorded in [`04/implementation-changelog.md`](04/implementation-changelog.md).

### Gap-resolution addendum — 2026-12-21

The determinate gap-resolution fixes are implemented locally. Latest checks: **25 test files / 128 tests passed**, `npx tsc --noEmit` passed, `npm run lint` exited 0 with zero warnings, `npm audit --audit-level=high` reported **0 vulnerabilities**, `npm run build` passed with only the existing Vite CSS sourcemap warning, and `npm run test:e2e` passed **4/4** Playwright tests. The browser checks cover nonce rotation, CSP-safe KPI/scenario/timeline workflows, mobile controls, and scripted-demo network isolation. The current demo recomputes to **386 spoken words / 178.2 seconds at 130 wpm** across windows totaling **180 seconds**; the pitch is **206 words** (about **95.1 seconds at 130 wpm**). The brief is **794 words / 51 lines** and its regenerated PDF is **one A4 page**, **151,727 bytes**, SHA256 `9a476de12d247f30293f49fc4f138f62de0c76ea939b56c6356bdfc7b0e37d1a`; visual inspection found no clipping or wrapped signal IDs. The local-link scan found **110 links / 0 missing targets**. No remote CI, deployment, human/domain validation, independent source replication, or user session is claimed. Authoritative commands and scope are in [`04/implementation-changelog.md`](04/implementation-changelog.md).

## Decisions and work still open

- Teammate-name consent beyond the supplied editor attribution.
- Specific AI tools and files the editor can defend in an interview.
- Any future canonical public URL; current social URL metadata was removed.
- Exact target-posting eligibility: country, graduation, work authorization, clearance, and onsite requirements.
- Real task-based feedback from 3–5 participants and human/domain-expert validation; no sessions or expert review have occurred.
- Domain review of the `sig-072`/`sig-091` tension and Kalando/Kalondo/Mulondo inconsistency.
- Independent replication of the completion-pass 80 rows and session-reported `sig-069`/`sig-073`; 14 historical blocked outcomes remain access-limited after the approved `sig-079`/`sig-083` URL corrections.
- Actual period/source observations, materiality tolerance, owner/decide-by, and review dates for operational use of the [implemented allocation design](04/threshold-recalibration-proposal.md), distinct from the explicitly illustrative Q4 example; approved real geographic mappings before keyed map counts can be claimed.

## Package contents

| Path | Purpose / status |
|---|---|
| `01-cv-narrative.md` | Current CV, pitch, narrative, and claims evidence |
| `02-provenance-log.md` | Dated 12-row source review and data-quality register |
| `02-methodology.md` | Dated review method, rubric, limitations, and compatibility |
| `02-verified-subset.json` | Dated machine-readable claims plus implementation/completion-pass notes |
| `02-remaining-80-review.md` | Current completion-pass review: 65 inspections +15 blocked; single-session, not independently replicated |
| `03-demo-script.md` | Current three-minute human-led demo |
| `03-decision-brief-template.md` | Current concise decision-brief draft |
| `03-decision-brief-print.html` | Browser-readable print source |
| `03-decision-brief-print.pdf` | Verified one-page A4 decision brief |
| `03-validation-plan.md` | Current planned feedback protocol |
| `03-feedback-form.md` | Blank consent/task/trust instrument |
| `03-validation-note.md` | Empty results template marked validation planned |
| `04/implementation-changelog.md` | Approved changes and authoritative verification |
| `04/threshold-recalibration-proposal.md` | Design history plus implementation addenda; current Q4 allocation row is explicitly illustrative, while operational observations/tolerance/owner remain unset |
| `04/product-scope.md` | Pre-implementation scope audit |
| `04/copy-register.md` | Pre-implementation copy proposals |
| `04/integration-patch-plan.md` | Pre-implementation patch plan; do not reapply blindly |
| `05-technical-appendix.md` | Current architecture, data model, and verification appendix |
| `05-interview-prep.md` | Current rehearsal answers and open user questions |
