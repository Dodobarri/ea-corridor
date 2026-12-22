<p align="left">
  <img src="public/brand/ea-corridor-mark-dark.svg" width="48" height="48" alt="EA-Corridor logo" />
</p>

# EA-Corridor

**Live:** [https://ea-corridor.barcaedoardo.workers.dev](https://ea-corridor.barcaedoardo.workers.dev)

Source-linked decision support for cobalt sourcing review under the DRC ARECOMS export quota regime
(96,600 t total for 2026: 87,000 t base plus 9,600 t strategic reserve; 92 public-source signals as
of 29 January 2026).

## What's inside

- **Guided Demo (`/`, `#demo`):** Cobalt analyst simulation, animated Meridian Chain loader, and
  offline vector world map progression that hands off into the dashboard walkthrough.
- **Case Overview (`#overview`):** Analyst Brief, offline Natural Earth 110m vector map with
  dynamic supply-pool highlights (`DRC hydroxide`, `Indonesian MHP`, `Recycled units`), stage-level
  pressure, and six analyst-assigned KPIs.
- **Signal Feed (`#signals`):** Family toggles, search, and KPI/Node/Direction/Confidence filters
  with a source-inspection drawer and unresolved evidence conflict flags (`sig-058`,
  `sig-072`/`sig-091`).
- **Scenario Tree (`#scenarios`):** Four-stage switching ladder (`Stability` → `Baseline` →
  `Tightening` → `Escalation`), decision-logic view (`Show logic`), illustrative Q4-2025 allocation
  comparison, and map/KPI handoffs.
- **Retrospective Timeline (`#backtest`):** Zoomable D3 chart over five quoted cobalt price points,
  six breaking points, a transparent 20-event display cap, and exploratory 60-day same-KPI
  lead-time associations.

The header **Walkthrough** button (or `?tour=1`) runs the 7-step mission-based guide across every
tab. Direct links (`#overview`, `#dashboard`, `#signals`, `#scenarios`, `#backtest`, `?tab=`,
`?kpi=`, `?node=`) skip the intro and open the dashboard immediately.

## Stack

- **App & hosting:** TanStack Start (SSR), React 19, TypeScript, Cloudflare Workers
- **UI:** Tailwind CSS v4, Radix UI, self-hosted IBM Plex Sans & Mono (`public/fonts`)
- **Maps & charts:** Leaflet / react-leaflet with local `world-atlas` + `topojson-client` Natural
  Earth 110m vector geometry (zero external tiles or fonts), D3 timeline
- **Testing:** Vitest, Testing Library, Playwright

## Development

Requires Node `24.22+` (or `^22.23.0 || ^24.22.0 || ^26.12.0` for the `cf` CLI).

```sh
npm install
npm run dev        # Vite dev server with workerd SSR
npm test           # Vitest unit & component suite
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript typecheck
npm run build      # Production build to .cloudflare/output
npm run preview    # Local production preview on port 4173
npm run test:e2e   # Playwright E2E suite against preview
```

## Deployment

Cloudflare Worker configuration lives in `cloudflare.config.ts` (Worker name: `ea-corridor`,
entrypoint: `src/server.ts`), deployed live to
[https://ea-corridor.barcaedoardo.workers.dev](https://ea-corridor.barcaedoardo.workers.dev).

- **Automated (production):** `.github/workflows/deploy.yml` deploys on `main` after `CI` succeeds
  (or manually via `workflow_dispatch`). Add repository secrets `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` in GitHub Settings → Secrets and variables → Actions.
- **Manual:** Build and deploy locally with `npm run deploy` (`npm run build && cf deploy --prebuilt`).
  Run `npm run cf-typegen` to regenerate Worker runtime types.

## Scope & limits

This repository ships a static, read-only snapshot as of 29 January 2026: there is no database,
live ingestion, login, or predictive model. The retrospective price series linearly interpolates
between five quoted points (marked `est.`), map counts use shared stage-level matching rather than
precise signal geolocations, and all scenarios remain dormant (`Not evaluated`) pending analyst
review. See [`SECURITY.md`](SECURITY.md) for the threat model.

## Team

- **Edoardo Barca** — Sciences Po Lille & Sapienza University of Rome (CORRIDOR Project)
- **Yury Koloskov** & **Aruna Rajeev** — Sciences Po PSIA (original hackathon team)
