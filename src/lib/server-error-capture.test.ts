import { describe, expect, it } from "vitest";
import { captureError, consumeCapturedError, withErrorCapture } from "./server-error-capture";

describe("server error capture", () => {
  it("keeps overlapping request errors isolated", async () => {
    const errorA = new Error("request-A");
    const errorB = new Error("request-B");

    const [capturedA, capturedB] = await Promise.all([
      withErrorCapture(async () => {
        captureError(errorA);
        await new Promise((resolve) => setTimeout(resolve, 20));
        return consumeCapturedError();
      }),
      withErrorCapture(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        captureError(errorB);
        await new Promise((resolve) => setTimeout(resolve, 5));
        return consumeCapturedError();
      }),
    ]);

    expect(capturedA).toBe(errorA);
    expect(capturedB).toBe(errorB);
  });

  it("does not leak a captured error outside a request context", () => {
    expect(consumeCapturedError()).toBeUndefined();
  });
});
