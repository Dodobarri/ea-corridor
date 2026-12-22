import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, ERROR_CONTENT_SECURITY_POLICY } from "./securityHeaders";

describe("content security policy", () => {
  it("requires a production script nonce and restricts connections and frames", () => {
    const policy = contentSecurityPolicy("test-nonce");

    expect(policy).toContain("script-src 'self' 'nonce-test-nonce'");
    expect(policy).not.toContain("script-src 'self' 'unsafe-inline'");
    expect(policy).toContain("style-src 'self' 'unsafe-inline'");
    expect(policy).toContain("connect-src 'self'");
    expect(policy).not.toContain("ws://");
    expect(policy).toContain("img-src 'self' data: blob:");
    expect(policy).not.toContain("tile.openstreetmap.org");
    expect(policy).not.toContain("cartocdn.com");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("form-action 'none'");
  });

  it("allows only the documented development HMR exceptions", () => {
    const policy = contentSecurityPolicy("dev-nonce", true);

    expect(policy).toContain("script-src 'self' 'unsafe-inline'");
    expect(policy).toContain("ws://127.0.0.1:*");
    expect(policy).toContain("ws://localhost:*");
    expect(policy).not.toContain("nonce-dev-nonce");
  });

  it("keeps the standalone error page script-free", () => {
    expect(ERROR_CONTENT_SECURITY_POLICY).toContain("default-src 'none'");
    expect(ERROR_CONTENT_SECURITY_POLICY).toContain("script-src 'none'");
    expect(ERROR_CONTENT_SECURITY_POLICY).toContain("style-src 'unsafe-inline'");
  });
});
