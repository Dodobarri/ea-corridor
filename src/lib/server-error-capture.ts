import { AsyncLocalStorage } from "node:async_hooks";
import { describeError } from "./error-capture";

type CaptureContext = { errors: unknown[] };

const storage = new AsyncLocalStorage<CaptureContext>();
let installed = false;

/** Record an error only in the active request's async context. */
export function captureError(error: unknown): void {
  storage.getStore()?.errors.push(error);
}

function isErrorLike(value: unknown): value is Error {
  return value instanceof Error;
}

function installServerCapture(): void {
  if (installed) return;
  installed = true;

  // h3 can log the original error before returning its generic swallowed 500.
  // Keep that diagnostic, but associate it with the active request only.
  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const expanded = args.map((arg) => {
      if (!isErrorLike(arg)) return arg;
      captureError(arg);
      return describeError(arg);
    });
    originalConsoleError(...expanded);
  };

  if (typeof globalThis.addEventListener === "function") {
    globalThis.addEventListener("error", (event: Event) =>
      captureError((event as ErrorEvent).error ?? event),
    );
    globalThis.addEventListener("unhandledrejection", (event: Event) =>
      captureError((event as PromiseRejectionEvent).reason),
    );
  }
}

installServerCapture();

export function withErrorCapture<T>(operation: () => Promise<T>): Promise<T> {
  return storage.run({ errors: [] }, operation);
}

/** Consume the first captured error in the current request, if one exists. */
export function consumeCapturedError(): unknown {
  return storage.getStore()?.errors.shift();
}
