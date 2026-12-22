import { describe, expect, it } from "vitest";
import { errorResponse, withBaselineSecurityHeaders } from "@/server";
import { contentSecurityPolicy, ERROR_CONTENT_SECURITY_POLICY } from "@/lib/securityHeaders";

describe("server security responses", () => {
  it("adds the app CSP and baseline headers to a normal response", () => {
    const policy = contentSecurityPolicy("test-nonce");
    const response = withBaselineSecurityHeaders(new Response("ok"), policy);

    expect(response.headers.get("content-security-policy")).toBe(policy);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
    expect(response.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(response.headers.get("permissions-policy")).toBe(
      "camera=(), microphone=(), geolocation=()",
    );
  });

  it("preserves the stricter standalone error CSP on both error paths", () => {
    const response = errorResponse();
    expect(response.status).toBe(500);
    expect(response.headers.get("content-security-policy")).toBe(ERROR_CONTENT_SECURITY_POLICY);
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");

    const middlewareError = withBaselineSecurityHeaders(
      new Response("error", {
        status: 500,
        headers: { "content-security-policy": ERROR_CONTENT_SECURITY_POLICY },
      }),
      contentSecurityPolicy("app-nonce"),
    );
    expect(middlewareError.headers.get("content-security-policy")).toBe(
      ERROR_CONTENT_SECURITY_POLICY,
    );
  });

  it("sets HSTS only when the request uses HTTPS", () => {
    const httpResponse = withBaselineSecurityHeaders(new Response("ok"), undefined, false);
    expect(httpResponse.headers.get("strict-transport-security")).toBeNull();

    const httpsResponse = withBaselineSecurityHeaders(new Response("ok"), undefined, true);
    expect(httpsResponse.headers.get("strict-transport-security")).toBe(
      "max-age=31536000; includeSubDomains",
    );

    const httpsError = errorResponse(true);
    expect(httpsError.headers.get("strict-transport-security")).toBe(
      "max-age=31536000; includeSubDomains",
    );
  });
});
