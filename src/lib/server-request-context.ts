import { AsyncLocalStorage } from "node:async_hooks";

type RequestContext = { nonce: string };

const storage = new AsyncLocalStorage<RequestContext>();

/** Run one operation with an unpredictable nonce isolated to this request. */
export function withRequestContext<T>(operation: () => Promise<T>): Promise<T> {
  return storage.run({ nonce: crypto.randomUUID() }, operation);
}

/** Return the active request nonce, or undefined outside a request context. */
export function getRequestNonce(): string | undefined {
  return storage.getStore()?.nonce;
}
