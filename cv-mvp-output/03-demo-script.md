# EA-Corridor — human-led MVP walkthrough (3:00)

**Status:** Frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.

**Review caveat:** All source/provenance reviews were AI-assisted agent reviews using web tools; no human or domain-expert validation has occurred. “Main-review pass” means a separate AI-assisted pass, not human replication. The newer 80-signal review rows are single-session AI-assisted evidence with no independent replication.

**Current implementation:** See [`04/implementation-changelog.md`](04/implementation-changelog.md). All 16 approved wording corrections are applied (the earlier 3 plus the 13 newer ones), and the `sig-083` URL-only replacement is applied with its historical caveat preserved. Scenario trigger readings are null and statuses dormant; `currentStage()` returns only an explicitly fired stage, so the UI says **Not evaluated**. The allocation trigger contains an explicitly illustrative Q4-2025 example (2025-10-16 through 2025-12-31; expected = observed = 18,125 t): expected is a user-confirmed assumption, observed is AI-assisted inspected evidence, and the helper returns `within_expected_base` with analyst review required—never an automatic fire. Below-80% payable share is adverse for Tightening. Timeline windows use date/ID ordering and a cap of 20 with omitted counts. Optional geographic keys are validated but unpopulated; unkeyed signals retain stage fallback. The unused monthly prices index is removed. Retrospective proxy trigger-fire rows are removed; exploratory leakage-aware recall currently reports 2/6 with median 54 calendar days, not validated performance. The earlier `02-*` review files are dated pre-implementation evidence; the completed 80-signal review is [`02-remaining-80-review.md`](02-remaining-80-review.md).

- **Review status (combined, all AI-assisted):** all 92 signals have a recorded outcome — 76 cited sources inspected with narrowed claims supported (**60 as stated + 16 with wording-correction outcomes, all now applied**), 16 blocked at review time, 0 rejected. Earlier 12-signal review: 11 inspected (8 as stated + 3 corrections, applied) and 1 blocked (original `sig-079` URL, HTTP 404), with a separate main-agent pass. Newer 80-signal review: 65 inspected (52 as stated + 13 wording-correction outcomes, now applied) and 15 blocked; every new row is single-session with no independent replication. Classifications unvalidated. Details: [`02-remaining-80-review.md`](02-remaining-80-review.md).
- **Current corrections:** all 16 wording-correction outcomes are applied — the earlier three (`sig-043`, `sig-055`, `sig-091`) plus the 13 newer ones, including the 4 material ones (`sig-015`, `sig-026`, `sig-035`, `sig-065`); no title correction remains pending. `sig-079` and `sig-083` have approved corrected URLs; `sig-083`'s replacement is URL-only, its title is unchanged, and its historical blocked/partial-corroboration outcome is preserved with no verification upgrade. `sig-079` remains outside the core cut because resumption was announced with implementation uncertain.
- **Core demo cut:** `sig-003`, `sig-043`, `sig-050`, `sig-055`, `sig-091`, reopened in a separate AI-assisted review pass; the completed 80-signal review recommends keeping this cut unchanged.
- **New review flags:** `sig-072` vs `sig-091` cross-source tension (test cargo vs zero Q4 exports) awaits domain review; the Kalando/Kalondo/Mulondo place-name inconsistency is unresolved. Of the 16 historical blocked outcomes, `sig-079` and `sig-083` now have approved corrected URLs; 14 access-blocked outcomes remain unresolved — the historical count stays 16.
- **Optional session-reported appendix only:** `sig-069`, `sig-073` (MINING.COM), not independently replicated by the main automated reader.
- **Format:** Human-led walkthrough of `/` (`#overview`, `#signals`, `#scenarios`). The scripted `/#demo` playback is not analysis; it uses local assets and makes no external requests during playback. After the finale, the native dashboard may load its configured OSM/CARTO map tiles.
- **Assumed user:** a downstream cobalt procurement analyst preparing a pre-executive sourcing review; persona assumed, not interviewed.
- **Decision:** what sourcing posture to recommend and what evidence would change it.
- **Workflow:** Frame → Monitor → Verify → Assess → Act → Brief/Review.

## Evidence-status legend

| Label | Meaning |
|---|---|
| Source fact (AI-assisted inspection) | What the inspected source actually says; not human/domain validation |
| Current corpus field | Current title/publisher/date/URL in `caseData.json`; all approved corrections are applied, but fields can still be analyst paraphrases |
| AI-assisted classification | family/channel/node/KPI/direction/confidence — unvalidated and not source fact |
| Analyst inference | The presenter’s interpretation, labeled as such |
| Illustrative input | KPI statuses and the Q4-2025 allocation row (2025-10-16 through 2025-12-31; expected = observed = 18,125 t) are illustrations, not live computations or approved decision rules; the former analyst-derived 24,150 t threshold is historical documentation only |
| Implemented allocation schema | Active quarterly-allocation trigger: legacy operator/threshold/unit/window null; illustrative expected/observed sides (`announced_allocation`, `DRC_total`) cover 2025-10-16 through 2025-12-31 at 18,125 t. Expected records a user-confirmed assumption; observed records AI-assisted source inspection with an excerpt and supporting signals. Helper returns `within_expected_base`, zero shortfall, and `reviewRequired: true`; readout begins “Illustrative example — Within expected base” and ends “analyst review required”; no legacy progress bar or automatic action |
| Current scenario state | All trigger readings/update dates null; all statuses dormant; owner/lead/decide-by unset; `currentStage()` returns only an explicitly fired stage and the UI says Not evaluated; incomplete/invalid observation evidence returns `not_evaluated` with review required |
| Timeline display cap | `selectEventsInWindow()` applies inclusive window eligibility, ascending date/ID ordering, and cap 20; the full window displays 20 of 92 signals and reports 72 signals and 0 breaking points omitted |
| Geographic matching | Optional mutually exclusive `geo_node_ids`/`pool_keys` are reference/stage validated; stage matching is always required. No real mappings are populated, so all current signals use case-insensitive stage fallback and counts are stage-level, not precise geolocation |
| Session-reported appendix | `sig-069`/`sig-073`; optional only, not independently replicated |
| Single-session evidence | The newer 80 review rows; AI-assisted, no independent replication |
| Blocked/unverified | Cited URL inaccessible to AI-assisted retrieval at review time (16 of 92, historical count); `sig-079`/`sig-083` now have approved corrected URLs, 14 access-blocked outcomes remain unresolved; no claim made about content |
| Wording-correction outcome (applied) | All 16 correction outcomes applied (earlier 3 + 13 newer; 4 material: `sig-015`/`sig-026`/`sig-035`/`sig-065`); none pending |
| Outside core | `sig-079`; corrected current title/URL, but implementation remains uncertain |
| Decision option | Recommendation only, not an executed action |

## Do-not-say list

- Do not present “Run analysis,” the old button label, or `/#demo` playback as live analysis.
- Do not make blanket “all verified” / “none verified” claims or imply human/domain validation; all 92 signals have a recorded AI-assisted outcome, but 16 were blocked at review time (14 remain access-blocked) — never claim all sources support their titles.
- Do not present the newer 80 review rows as independently replicated; they are single-session AI-assisted inspections and remain appendix-tier evidence.
- Do not present the applied corrections as human- or domain-validated; they are approved wording corrections from AI-assisted inspection.
- Do not present `sig-072` and `sig-091` as reconciled, and do not resolve the Kalando/Kalondo/Mulondo place-name inconsistency; both await domain review.
- Do not cite `sig-083` as verified: its corrected URL is applied as a URL-only replacement, but the historical blocked/partial-corroboration outcome is preserved — no verification upgrade.
- Do not rewrite the historical blocked count: 16 blocked at review time; `sig-079` and `sig-083` have since received corrected URLs, and 14 access-blocked outcomes remain unresolved.
- Do not say `sig-043` simply “replaced the ban”: suspension was extended to 15 Oct 2025 and quotas began 16 Oct.
- Do not present 96,600 t as a fixed unqualified 2026–2027 cap: it is the 2026 total (87,000 base + 9,600 strategic); 2027 is subject to quarterly adjustments.
- Do not say `sig-091` formally pulled guidance: guidance is `n/a` due to uncertainty; withdrawal was not established.
- Do not say `sig-055` proves a copper pivot: prioritisation is conditional (“where it makes sense”).
- Do not cite `sig-079` as proof of physical resumption at scale; its current title/URL says announced resumption with implementation uncertain, and it stays outside the core five.
- Do not present the former 24,150 t trigger or the Q4-2025 expected = observed = 18,125 t row as current, published, live, or decision-ready: the former is historical documentation only; the latter is an explicitly illustrative example returning `within_expected_base` with analyst review required, and no scenario fires automatically.
- Do not use the superseded `currentValue` 100/18125 or `approaching` state as current; trigger readings are now null and statuses dormant. Do not describe below-80% payable share as beneficial: it is adverse for Tightening, while at/above 80% is an illustrative Stability condition.
- Do not use the retrospective timeline to claim earlier prediction or validated performance, and do not describe its removed proxy rows as observed trigger-fire timestamps. Exploratory recall currently reports 2/6 with median 54 calendar days and excludes designated breaking-point signals from recall evidence.
- Do not present options as executed actions or cite validation results; validation is planned. Do not hide timeline events silently: displayed windows cap at 20 and render omitted counts. Do not claim precise signal geolocation: real geographic keys are unpopulated and current matching is stage-level fallback.

---

## 0:00–0:20 — Frame: user, decision, case and review status (Say: 46 words)

- **Screen/action:** Land on `/`. Point to the EA-Corridor header and frozen-case label.
- **Say:** Frozen illustrative case, public sources only: 92 signals frozen 29 January 2026, AI-classified, all with a recorded AI-assisted review outcome; no human or domain validation has occurred. Assumed user: a downstream cobalt procurement analyst. Decision: what sourcing posture to recommend, and what evidence would change it.
- **Evidence status (non-spoken):** Persona/decision = analyst inference; review counts = combined AI-assisted status (76 inspected / 16 blocked of 92); newest 80 rows single-session.
- **Caveat (on screen):** “Frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.”

## 0:20–0:50 — Monitor: Quota Compliance Risk KPI → filtered signals (Say: 68 words)

- **Screen/action:** Open `#overview`, select **Quota Compliance Risk**, then open the filtered `#signals` feed (15 signals).
- **Say:** The card shows 18,125 tonnes for Q4-2025 and 96,600 tonnes for 2026: 87,000 base plus 9,600 strategic; 2027 is adjustable. Yellow status is an analyst illustration. Scenario readings are null and statuses dormant. The allocation row is illustrative: expected equals observed at 18,125 tonnes, within expected base, with analyst review required; it never fires automatically. The former 24,150-tonne figure is historical only. Clicking the card filters fifteen signals.
- **Evidence status (non-spoken):** Quota figures = source fact from AI-assisted inspection though hardcoded in the KPI string; status = illustrative input; allocation expected side = user-confirmed assumption, observed side = AI-assisted inspected evidence; result = illustrative `within_expected_base` with review required; mappings/direction/confidence = AI-assisted classification.
- **Caveat (non-spoken):** No live feed: trigger current readings, owners, lead times and decide-by fields are unset; the Q4 row is illustrative, strategic reserve and tolerance are null, and no automatic action fires. Below-80% payable share is adverse for Tightening.

## 0:50–1:30 — Verify: five sources, fact vs corpus field vs classification (Say: 86 words)

- **Screen/action:** Open `sig-003`, `sig-043`, `sig-050`, `sig-055`, and `sig-091` from the filtered feed.
- **Say:** Five core sources: a separate AI-assisted pass reopened them; no human or domain validation occurred. Source fact is what the inspected page says; headlines are paraphrases. Across 92 signals, 76 sources were inspected with narrowed claims (60 as stated, 16 with wording corrections) and 16 blocked; none rejected. All 16 corrections are applied, including the 13 newer ones; sig-083's corrected URL is applied with its historical blocked outcome preserved. The new 80 rows remain single-session. Sig-079 stays outside the core; sig-069 and sig-073 are appendix only.
- **Evidence status (non-spoken):** Inspected page text = source fact from AI-assisted inspection; current corpus titles = corrected but still analyst fields; classifications = unvalidated AI assistance; newest 80 rows = single-session evidence.
- **Applied corrections (non-spoken):** `sig-043`: suspension extended to 15 Oct, quotas from 16 Oct. `sig-055`: copper prioritised only “where it makes sense.” `sig-091`: guidance `n/a` due to uncertainty, not established withdrawal. `sig-079`: announced resumption with implementation uncertain; corrected URL applied. All 13 newer wording corrections are applied, including material `sig-015`/`sig-026`/`sig-035`/`sig-065`; `sig-030` keeps its registered ellipsis within the existing sentence (“…hydroxide offers above $12/lb”). `sig-083`: URL-only replacement applied; title unchanged; historical blocked/partial-corroboration outcome preserved. See [`04/implementation-changelog.md`](04/implementation-changelog.md) and [`02-remaining-80-review.md`](02-remaining-80-review.md).
- **Caveat (non-spoken):** Retrieval-dated 2026-12-21; living pages may change; company reports are self-reports; all inspection was AI-assisted; the newest 80 rows have no independent replication.

## 1:30–2:10 — Assess: quota tightening vs the alternative (Say: 84 words)

- **Screen/action:** Open `#scenarios`. Compare **Quota tightening** with **Quota stability, Indonesian recovery** and note the dormant/null state.
- **Say:** Tightening uses inspected facts: suspension (sig-003), quota decision (sig-043), Q4 allocations (sig-050), and KCC/Mutanda zero Q4 exports with guidance 'n/a' (sig-091). Contradicting: sig-055 reports sufficient inventories, export intent, and conditional copper priority; unused quotas remain usable to 31 March 2026. Sig-072 tensions with sig-091; domain review is pending. My inference: market management with implementation friction. A sourced like-for-like shortfall, revocations, carry-over, or new guidance would change the assessment. The Q4 illustration is within expected base, requires analyst review, and does not fire a scenario.
- **Evidence status (non-spoken):** Supporting/contradicting points = AI-inspected source fact plus unvalidated classification; alternative = analyst inference; allocation trigger = illustrative `within_expected_base`, review required, no automatic firing; below-80% payable share = adverse condition, not a benefit.
- **Caveat (non-spoken):** All trigger readings are null and statuses dormant; no trigger is presented as fired. `currentStage()` returns only an explicitly fired stage and the scenario UI displays **Not evaluated**, not Baseline. The Q4 example is illustrative and cannot establish an operational trigger.

## 2:10–2:40 — Act: recommendation options, not executed (Say: 58 words)

- **Screen/action:** Show the Quota tightening scenario detail action list.
- **Say:** These are decision options, not executed actions: pre-qualify Indonesian MHP and recycled suppliers, hold a three-month inventory buffer, renegotiate payables quarterly, lock quota-backed volumes contractually. Owner, lead time and decide-by are all unset. Nothing has been done, no operational impact is claimed, and each option is presented alongside inspected evidence and the review trigger that would justify it.
- **Evidence status (non-spoken):** Decision options only; owner, lead time and decide-by unset. Payable renegotiation is a response option, not a claim that lower payables are beneficial; below 80% is adverse for Tightening.
- **Caveat (non-spoken):** No action has been taken and none is presented as final.

## 2:40–3:00 — Brief/Review: brief, validation, next iteration (Say: 44 words)

- **Screen/action:** Show [`03-decision-brief-print.pdf`](03-decision-brief-print.pdf).
- **Say:** The brief links the five core sources with provenance labels, supporting and contradicting evidence, corrected assumptions, the alternative explanation, and review triggers. Validation is planned, not done: three to five informal sessions measuring completion, time, errors, confidence and trust; results drive the next iteration.
- **Evidence status (non-spoken):** Brief = verified one-page A4 PDF with concise source links; validation = planned, no results.
- **Caveat (on screen):** “Frozen illustrative case · AI-assisted corpus · not operational, predictive, or validated.” No validation results exist.

---

## Timing and spoken-word check

Word counts are whitespace-delimited tokens inside each `**Say:**` block; pace assumption 130 wpm. Counts are filled from the saved file and independently rechecked during integration.

| Segment | Window | Seconds | Say words | Say seconds @130wpm |
|---|---|---|---|---|
| Frame | 0:00–0:20 | 20 | 46 | 21.2 |
| Monitor | 0:20–0:50 | 30 | 68 | 31.4 |
| Verify | 0:50–1:30 | 40 | 86 | 39.7 |
| Assess | 1:30–2:10 | 40 | 84 | 38.8 |
| Act | 2:10–2:40 | 30 | 58 | 26.8 |
| Brief/Review | 2:40–3:00 | 20 | 44 | 20.3 |
| **Total** | **0:00–3:00** | **180** | **386** | **178.2** |

## Core evidence reference

| Signal | Source / current status | URL |
|---|---|---|
| sig-003 | IEA Policies Database — Decision 001/ARECOMS/2025 | https://www.iea.org/policies/28969-temporary-suspension-of-cobalt-export-from-the-democratic-republic-of-congo |
| sig-043 | IEA Policies Database — Decision 004/ARECOMS/2025; corrected current title | https://www.iea.org/policies/29138-drc-arecoms-decision-no-0042025-cobalt-quota-system |
| sig-050 | bankable.africa, 13 Oct 2025 (updated 16 Oct); secondary outlet | https://bankable.africa/en/mining/1310-1826-in-drc-cobalt-quota-shake-up-cmoc-wins-the-largest-share-and-a-major-headache |
| sig-055 | Glencore Q3 2025 report; corrected conditional title; company self-report | https://www.glencore.com/media-and-insights/news/third-quarter-2025-production-report |
| sig-091 | Glencore FY2025 report; guidance uncertainty, not established withdrawal; company self-report | https://www.glencore.com/media-and-insights/news/full-year-2025-production-report |
| sig-069 (appendix only) | MINING.COM — session-reported; main automated reader blocked | https://www.mining.com/web/congo-sets-new-export-conditions-to-keep-tight-grip-on-cobalt/ |
| sig-073 (appendix only) | MINING.COM — session-reported; main automated reader blocked | https://www.mining.com/web/congo-to-let-cobalt-miners-keep-2025-quotas-after-exports-delay/ |
| sig-079 (outside core) | Agence Ecofin — corrected current title/URL; announced resumption, implementation uncertain | https://www.agenceecofin.com/actualites/2412-134528-rdc-reprise-annoncee-des-exportations-de-cobalt-sur-fond-d-incertitudes-et-de-questions |
| sig-083 (outside core) | Radio Okapi — corrected URL applied (URL-only replacement); historical blocked/partial-corroboration outcome preserved, no verification upgrade | https://www.radiookapi.net/2026/01/08/actualite/societe/attaques-contre-les-transporteurs-zambiens-kinshasa-rassure-lusaka |

Full 92-signal AI-assisted review outcomes — 76 inspected (60 as stated + 16 wording-correction outcomes, all now applied), 16 blocked at review time (`sig-079`/`sig-083` corrected URLs since applied; 14 access-blocked outcomes remain unresolved), 0 rejected; the newest 80 rows are single-session: [`02-remaining-80-review.md`](02-remaining-80-review.md).
