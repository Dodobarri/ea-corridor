/** CSP for the application. Development retains HMR; production requires script nonces. */
export function contentSecurityPolicy(nonce: string, development = false): string {
  const script = development
    ? "script-src 'self' 'unsafe-inline'"
    : `script-src 'self' 'nonce-${nonce}'`;
  const connect = development
    ? "connect-src 'self' ws://127.0.0.1:* ws://localhost:*"
    : "connect-src 'self'";

  return [
    "default-src 'self'",
    script,
    // React and D3 use inline style attributes; a nonce does not authorize those.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    connect,
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** Strict standalone fallback used when the application itself cannot render. */
export const ERROR_CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'none'",
  "style-src 'unsafe-inline'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");
