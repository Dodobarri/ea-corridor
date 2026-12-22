<p align="left">
  <img src="public/brand/ea-corridor-mark-dark.svg" width="48" height="48" alt="EA-Corridor logo" />
</p>

# EA-Corridor

Source-linked decision support for cobalt sourcing review. An independent hackathon-origin
prototype exploring how a procurement analyst turns public-source signals into a structured,
auditable sourcing brief under DRC quota uncertainty.

**Status:** Static illustrative case · AI-assisted corpus · not operational, predictive, or
validated. Source reviews are AI-assisted; no human or domain-expert validation has occurred.

One cobalt value-chain case file under the DRC ARECOMS quota regime: the 2026 total is 96,600 t
(87,000 t base plus 9,600 t strategic reserve), with 2027 subject to quarterly adjustments. It
contains 92 signals as of 29 January 2026, six analyst-assigned KPIs, a four-stage scenario ladder,
and a retrospective timeline over five quoted price points with interpolated segments marked `est.`
(not a validated backtest). Scenario trigger readings remain null and every scenario is dormant, so
the scenario view reports **Not evaluated** rather than inferring a current stage. The allocation
trigger contains an explicitly illustrative Q4-2025 example (2025-10-16 through 2025-12-31;
expected = observed = 18,125 t): it evaluates as **within expected base**, requires analyst review,
and never fires automatically. Timeline recall is exploratory and leakage-aware: it currently pairs
2 of 6 breaking points with a median of 54 calendar days, excluding the breaking-point signals
themselves from recall evidence. Displayed timeline windows use deterministic date/ID ordering and
a cap of 20 events, with omitted counts shown.

## User flow & offline architecture

- **Guided Demo (`/`, `#demo`):** opens directly on the Cobalt analyst simulation (`Run analysis` →
  3-step Meridian Chain loader → 100% offline Natural Earth 110m vector map animation with 4
  chronological stage milestones and a live stage signal counter HUD), then seamlessly launches
  the interactive dashboard walkthrough on `#overview`.
- **7-step Interactive Pipeline Walkthrough:** mission-based spotlight guide (`WalkthroughProvider`
  / `WalkthroughOverlay`) covering Analyst Brief → Value-Chain Map & Supply Pools → Stage Pressure
  & KPIs → Signal Feed & Source Provenance → Scenario Tree & Logic → Retrospective Timeline &
  Lead-Time Audit → Ontology & Method. Restartable anytime from the header `Walkthrough` button or
  `?tour=1`.
- **Direct dashboard links:** `#overview`, `#dashboard`, `#signals`, `#scenarios`, `#backtest`,
  `?tab=`, `?kpi=`, and `?node=` open the native dashboard immediately.
- **100% offline-first:** both the animated demo map and the interactive dashboard map share the
  local Natural Earth 110m vector basemap (`src/lib/worldGeo.ts` using `world-atlas` +
  `topojson-client`) with dynamic per-pool country highlighting and zero external tile requests.
  IBM Plex fonts are self-hosted in `public/fonts` (SIL OFL).
- **Brand identity:** **Meridian Chain** sub-brand mark (`public/brand/ea-corridor-mark-*.svg` and
  `public/favicon.svg`), bronze A3 duotone tokens (`:root` dark default + `:root.light` support),
  square geometry, zero shadows.

## Team & current edition

- **Edoardo Barca**, Sciences Po Lille & Sapienza University of Rome — CORRIDOR Project; sole editor
  of the current edition (directed and reviewed AI-assisted coding changes).
- **Yury Koloskov** & **Aruna Rajeev**, Sciences Po PSIA — original hackathon team.
- **Evidence review:** AI-assisted agent reviews only; no human or domain-expert validation has
  occurred. Combined across the 92 signals: 76 inspections with narrowed claims (60 as stated + 16
  wording-correction outcomes, all applied), 16 historical blocked outcomes, and 0 rejected. Of the
  16 historical blocked outcomes, `sig-079` and `sig-083` have approved corrected URLs; 14
  access-blocked outcomes remain unresolved. See
  [`cv-mvp-output/README.md`](cv-mvp-output/README.md) for evidence, demo, and validation logs.
- **Threshold status:** the active `quarterly-allocation` trigger in `src/data/scenarios.ts` carries
  an explicitly illustrative `allocationObservation` (2025-10-16 through 2025-12-31, `DRC_total`,
  18,125 t). Strategic reserve and materiality tolerance remain null. Incomplete or invalid
  observation evidence returns `not_evaluated` and sets `reviewRequired`; nothing fires
  automatically. See
  [`threshold-recalibration-proposal.md`](cv-mvp-output/04/threshold-recalibration-proposal.md).

## Stack

- TanStack Start (file-based routing, SSR) + React 19 + TypeScript, hosted on Cloudflare Workers
- Tailwind CSS v4, shadcn-style UI components (Radix primitives)
- Leaflet / react-leaflet + offline `world-atlas` / `topojson-client` vector geography
- D3 for the retrospective zoom/brush price timeline
- Self-hosted IBM Plex Sans & Mono fonts in `public/fonts`
- Vitest + Testing Library for unit/component tests; Playwright for production-preview E2E tests

## Development

Use npm and a Node version supported by the `cf` CLI: `^22.23.0 || ^24.22.0 || ^26.12.0`
(Node 24.22+ is recommended; older Node 24 releases emit an engine warning). `package-lock.json`
is committed.

```sh
npm install
npm run dev        # vite dev server (SSR runs in workerd via @cloudflare/vite-plugin)
npm test           # vitest run
npm run lint       # eslint
npx tsc --noEmit   # typecheck
npm run build      # production build into .cloudflare/output (Workers build output spec)
npm run preview    # serve the production build locally in workerd
npm run test:e2e   # Playwright; starts/reuses the production preview on port 4173
```

## Local verification (2026-12-23)

Local checks completed **29 test files / 143 tests**, `npx tsc --noEmit` (0 errors), `npm run lint`
(0 warnings), `npm audit --audit-level=high` (**0 vulnerabilities**), `npm run build`, and
**5/5 Playwright E2E tests** against the production preview (including the 7-step interactive
walkthrough and zero external network requests during and after playback). All four Meridian Chain
SVG masters scored **100/100** on the geometry audit. The build retains the existing Vite CSS
sourcemap warning. These are local checks, not remote CI, deployment, human review, or user
validation.

## Cloudflare deployment

Config lives in `cloudflare.config.ts` (`entrypoint` is `src/server.ts`, the SSR error wrapper
with structured JSON logging and HTTPS HSTS). The Worker name is `ea-corridor`. Workers Logs and
Traces observability with query-string redaction are enabled.

```sh
npm run build              # emits the Worker bundle + assets to .cloudflare/output/v1
npx cf deploy --prebuilt   # deploy the built output to Cloudflare
# or in one step:
npm run deploy
# regenerate Worker binding/runtime types into .cloudflare/types/:
npm run cf-typegen
```

`npm run preview` runs the built Worker locally in `workerd`, matching production behavior.

## Data and interaction honesty

All content is static in `src/data/caseData.json` (signals, KPIs, scenarios, and chain map) and
`src/data/geoMap.json`. An SSR Worker serves the app; there is no database, live ingestion, login,
or operational write-back. The retrospective price series uses five quoted reference points with
linear interpolation between quotes (marked `est.`); two points lack source references. Replace
`priceSeries` in `src/data/backtest.ts` with a licensed weekly series before quantitative reliance.

Signals may optionally declare mutually exclusive `geo_node_ids` or `pool_keys`. Runtime
validation checks references, duplicates, exclusivity, and stage consistency. No real signal
mappings are populated yet, so all current signals use shared case-insensitive stage matching and
map counts are stage-level — not precise geolocations.

The production SSR response uses a per-request nonce-based Content Security Policy with
`img-src 'self' data: blob:` (no external tile hosts) and HSTS on HTTPS requests. See
[`SECURITY.md`](SECURITY.md) for the public read-only threat model and residual risks.
