import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { PresentationShell } from "./PresentationShell";
import { isDashboardLocation } from "@/lib/tabHash";

// The guided demo is the default at / and #demo; explicit dashboard hashes/queries open the dashboard directly.
export function PresentationEntry({ children }: { children: ReactNode }) {
  const location = useLocation();
  // searchStr matches SSR and client; hash is applied after hydration to avoid SSR mismatch.
  const [showDashboard, setShowDashboard] = useState(() =>
    isDashboardLocation("", location.searchStr),
  );

  useEffect(() => {
    const syncLocation = () =>
      setShowDashboard(isDashboardLocation(window.location.hash, window.location.search));
    syncLocation();
    window.addEventListener("hashchange", syncLocation);
    window.addEventListener("popstate", syncLocation);
    return () => {
      window.removeEventListener("hashchange", syncLocation);
      window.removeEventListener("popstate", syncLocation);
    };
  }, []);

  return showDashboard ? children : <PresentationShell dashboard={children} />;
}
