import { describeError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { consumeCapturedError, withErrorCapture } from "./lib/server-error-capture";
import { getRequestNonce, withRequestContext } from "./lib/server-request-context";
import { contentSecurityPolicy, ERROR_CONTENT_SECURITY_POLICY } from "./lib/securityHeaders";

type ServerEntry = {
  fetch: (request: Request, env: Env, ctx: ExecutionContext) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry")
      .then((m) => (m.default ?? m) as ServerEntry)
      .catch((error: unknown) => {
        serverEntryPromise = undefined;
        throw error;
      });
  }
  return serverEntryPromise;
}

function safePathname(request: Request): string {
  try {
    return new URL(request.url).pathname;
  } catch {
    return "/";
  }
}

function logJson(level: "info" | "error", payload: Record<string, unknown>): void {
  const line = JSON.stringify({ level, ...payload });
  if (level === "error") console.error(line);
  else console.log(line);
}

export function withBaselineSecurityHeaders(
  response: Response,
  csp?: string,
  isHttps = false,
): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (isHttps) {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  // Preserve the stricter standalone policy on either error path.
  if (csp && !headers.has("content-security-policy")) {
    headers.set("content-security-policy", csp);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function errorResponse(isHttps = false): Response {
  return withBaselineSecurityHeaders(
    new Response(renderErrorPage(), {
      status: 500,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-security-policy": ERROR_CONTENT_SECURITY_POLICY,
      },
    }),
    undefined,
    isHttps,
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(
  response: Response,
  meta: { method: string; path: string; durationMs: number },
  isHttps = false,
): Promise<{ response: Response; normalized: boolean }> {
  if (response.status < 500) return { response, normalized: false };
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return { response, normalized: false };

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return { response, normalized: false };

  const captured = consumeCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`);
  logJson("error", {
    event: "ssr_swallowed_error",
    ...meta,
    status: 500,
    error: describeError(captured),
  });
  return {
    response: errorResponse(isHttps),
    normalized: true,
  };
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request, env, ctx) {
    return withRequestContext(() =>
      withErrorCapture(async () => {
        const startedAt = Date.now();
        const method = request.method;
        const path = safePathname(request);
        const isHttps = request.url.startsWith("https://");

        try {
          const handler = await getServerEntry();
          const rawResponse = await handler.fetch(request, env, ctx);
          const durationMs = Date.now() - startedAt;
          const { response, normalized } = await normalizeCatastrophicSsrResponse(
            rawResponse,
            {
              method,
              path,
              durationMs,
            },
            isHttps,
          );

          if (!normalized) {
            logJson(response.status >= 500 ? "error" : "info", {
              event: "ssr_request",
              method,
              path,
              status: response.status,
              durationMs,
            });
          }

          const nonce = getRequestNonce();
          if (!nonce) throw new Error("Missing request CSP nonce");
          return withBaselineSecurityHeaders(
            response,
            contentSecurityPolicy(nonce, import.meta.env.DEV),
            isHttps,
          );
        } catch (error) {
          logJson("error", {
            event: "ssr_unhandled_error",
            method,
            path,
            status: 500,
            durationMs: Date.now() - startedAt,
            error: describeError(error),
          });
          return errorResponse(isHttps);
        }
      }),
    );
  },
} satisfies ExportedHandler<Env>;
