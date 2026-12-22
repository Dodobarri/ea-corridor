# Security

## Boundary

EA-Corridor is a public, read-only, static-case SSR application served via Cloudflare Workers. It has
no user accounts, database, write endpoints, custom server functions, or runtime API keys. Fonts
(`public/fonts`) and map geometry (`world-atlas`) are bundled locally, so runtime navigation makes
no third-party tile or font requests. `.env.local` and `.dev.vars` are gitignored.

## Controls

- **CSP:** Per-request unpredictable nonces for production scripts (`script-src 'self' 'nonce-...'`),
  strict `img-src 'self' data: blob:`, `font-src 'self' data:`, same-origin `connect-src`,
  `object-src 'none'`, `frame-src 'none'`, `base-uri 'none'`, `form-action 'none'`, and
  `frame-ancestors 'none'`. Inline styles remain permitted for React and D3 style attributes.
- **HTTP headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, restrictive `Permissions-Policy`, and
  `Strict-Transport-Security: max-age=31536000; includeSubDomains` on HTTPS responses.
- **Errors & logging:** Standalone error responses preserve a script-free CSP. Errors are captured
  per request via `AsyncLocalStorage`, application logs record pathnames only, and Worker
  observability redacts query strings.
- **Data & links:** Runtime schema validation verifies corpus and map references; publisher links
  require HTTPS and open with `rel="noopener noreferrer"`. CSRF middleware is pre-armed in
  `src/start.ts` for any future server functions.

## Out of scope & limits

- Authentication, authorization, rate limiting, and tenant isolation are omitted while the app
  remains public, static, and read-only.
- External publisher links are outside the app's trust boundary and may change over time.
- No formal third-party penetration test or security audit has been performed.

## Reporting

Report vulnerabilities through a private GitHub security advisory on `Dodobarri/ea-corridor`.
