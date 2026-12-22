import { describe, expect, it } from "vitest";
import { getRequestNonce, withRequestContext } from "./server-request-context";

describe("server request context", () => {
  it("keeps nonces unique and isolated across overlapping requests", async () => {
    const [first, second] = await Promise.all([
      withRequestContext(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        return getRequestNonce();
      }),
      withRequestContext(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        return getRequestNonce();
      }),
    ]);

    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect(first).not.toBe(second);
    expect(getRequestNonce()).toBeUndefined();
  });
});
