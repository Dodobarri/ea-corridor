import { describe, expect, it } from "vitest";
import cloudflareConfig from "../../cloudflare.config";

describe("Cloudflare configuration", () => {
  it("configures the Worker name, preview URL, and observability", () => {
    const worker = cloudflareConfig.worker;

    expect(worker?.name).toBe("ea-corridor");
    expect(worker?.entrypoint).toBe("./src/server.ts");
    expect(worker?.workersDev).toBe(true);
    expect(worker?.compatibilityFlags).toContain("nodejs_compat");
    expect(worker?.observability?.enabled).toBe(true);
    expect(worker?.observability?.redactQueryString).toBe(true);
    expect(worker?.observability?.logs?.enabled).toBe(true);
    expect(worker?.observability?.logs?.headSamplingRate).toBe(1);
    expect(worker?.observability?.traces?.enabled).toBe(true);
    expect(worker?.observability?.traces?.headSamplingRate).toBe(0.1);
  });
});
