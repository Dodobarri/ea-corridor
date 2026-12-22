# EA-Corridor security and privacy threat model

**Status:** AI-assisted engineering review, updated 2026-12-23. This is not a penetration test,
formal security certification, human/domain review, or claim about a deployed service.

## System boundary

EA-Corridor is a **public, read-only, static-case prototype**. It serves static HTML/assets and a
public/unclassified cobalt corpus through an SSR Worker. It has no accounts, database, live
ingestion, operational write-back, custom server functions, classified-data handling, or tenant
model. Authentication is therefore not added to this MVP; adding user data, private cases, or write
operations requires a new threat-model review.

No runtime API keys or secrets are required (the app is 100% offline with zero external map tile or
font requests). `.env.local` and `.dev.vars` are gitignored; no secret values belong in the
repository.

## Entry points and trust boundaries

| Entry / flow | Intended exposure | Main threats | Controls and residual risk |
|---|---|---|---|
| `/` (`#demo`) and direct dashboard locations | Public SSR HTML, Guided Demo, 7-step interactive walkthrough, and client-side case navigation | Malicious corpus change, serializer/XSS bugs, malicious dependency | Runtime structure/reference validation, React text escaping, nonce-based production script CSP, tests and build review. Serializer escaping and the full dependency supply chain are not formally audited. |
| `/assets/*`, `/brand/*`, `/fonts/*`, favicon and robots files | Public static assets | Cache poisoning, unintended private files | Only intended public assets are included; generated output and `handouts/` are gitignored. Deployment permissions remain outside repository verification. |
| TanStack server-function pipeline | No application-defined server functions found | Future unvalidated input or cross-site invocation | CSRF middleware is pre-armed in `src/start.ts`. Any future server function needs input validation, authorization, and a new review. |
| Query strings and hash filters | Non-authoritative KPI/node/timeline/tour display state | Sensitive data in URLs/logs, state manipulation | No operational queries or writes use these values. Worker observability redacts query strings and application logs record pathname only. |
| External publisher links | User-initiated navigation to third-party sites | Tabnabbing, deceptive content, privacy leakage | Links use `rel="noopener noreferrer"` and `strict-origin-when-cross-origin`. Third-party content is outside the trust boundary. |
| Maps (offline vector basemap) | 100% local `world-atlas` / `topojson-client` Natural Earth 110m geometry | Dependency supply-chain compromise | No external tile providers are contacted at runtime; `img-src 'self' data: blob:` blocks third-party tile/image origins. |
| SSR errors and logs | Public standalone error page; operational logs | Stack/cause disclosure, cross-request error attribution, sensitive thrown values | Request-scoped `AsyncLocalStorage` capture, generic public error page, script-free error CSP, query redaction, and HTTPS HSTS. `describeError` retains stacks/causes up to 8,000 characters for operators. |

## Implemented controls

- Per-request unpredictable CSP nonces shared through request-local context and TanStack Router's
  `ssr.nonce`; production inline scripts require the matching nonce.
- Strict production CSP: `default-src 'self'`, nonce-gated `script-src`, `img-src 'self' data: blob:`
  (no external tile hosts), `font-src 'self' data:`, same-origin `connect-src`, `object-src 'none'`,
  `frame-src 'none'`, `base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'none'`. Inline
  **styles** remain allowed for React/D3 style attributes (documented residual XSS consideration).
- Baseline security headers on normal and standalone error responses: `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, restrictive
  `Permissions-Policy`, and `Strict-Transport-Security: max-age=31536000; includeSubDomains` when
  serving HTTPS (`request.url.startsWith("https://")`).
- Stricter script-free CSP on both standalone error paths, with regression tests preventing the app
  policy from overwriting it.
- Request-isolated error capture, rejected-import reset, runtime frozen-data/geography validation,
  HTTPS source-link validation, and external links with `noopener noreferrer`.
- 100% offline assets: self-hosted IBM Plex fonts and local Natural Earth 110m vector map.
- CI configuration for read-only token permissions, concurrency cancellation, explicit
  high-severity npm audit, generated-route-tree freshness, unit/type/lint/build checks, and
  Playwright browser tests.

## Verification performed locally (2026-12-23)

- **29 test files / 143 tests** passed via `npm test`.
- `npx tsc --noEmit` (0 errors), `npm run lint` (0 warnings), `npm audit --audit-level=high`
  (**0 vulnerabilities**), and `npm run build` (existing Vite CSS sourcemap warning only).
- **5/5 Playwright E2E tests** passed against the production preview, verifying CSP nonce rotation,
  KPI filtering/reload/clearing, mobile breaking-point separation, offline playback and post-finale
  vector map (**0 external requests**), and the full 7-step interactive walkthrough.

## Residual risks / not established

- No human security review, penetration test, formal threat-model approval, deployed-configuration
  review, incident-response exercise, or continuous production monitoring has occurred.
- Nonce-based script CSP does not make malicious static data or a compromised dependency safe.
  Inline styles remain allowed, and serializer escaping has not been formally proven.
- No rate limiting, bot protection, authentication, authorization, tenant isolation, backup/restore
  process, or operational alerting exists (unnecessary while public, static, and read-only).
- Third-party publisher links can change content, availability, and privacy behavior over time.
- The existing `cf` CLI declares Node `^22.23.0 || ^24.22.0 || ^26.12.0`; local development on Node
  24.19.0 emits an engine warning. Use Node 24.22+ for deployment work.
