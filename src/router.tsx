import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = async () => {
  // The server-only dynamic import keeps node:async_hooks out of the client bundle.
  // TanStack Start awaits this factory on both server and client.
  const nonce = import.meta.env.SSR
    ? (await import("./lib/server-request-context")).getRequestNonce()
    : undefined;

  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    ...(nonce ? { ssr: { nonce } } : {}),
  });

  return router;
};
