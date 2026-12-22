import { lazy, Suspense, useState, type ReactNode } from "react";
import { BookOpen, Compass, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Wordmark";
import { WalkthroughOverlay } from "@/components/WalkthroughOverlay";
import { WalkthroughProvider, useWalkthrough } from "@/components/WalkthroughProvider";

const MethodologySheet = lazy(() =>
  import("@/components/MethodologySheet").then((m) => ({ default: m.MethodologySheet })),
);

function ProductShellInner({ children }: { children: ReactNode }) {
  const [methodOpen, setMethodOpen] = useState(false);
  const [methodLoaded, setMethodLoaded] = useState(false);
  const { isActive, startTour, completeAction } = useWalkthrough();
  const openMethod = () => {
    setMethodLoaded(true);
    setMethodOpen(true);
    completeAction("methodology-open");
  };
  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-lift focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>
      <header className="border-b border-border bg-card/95 lg:sticky lg:top-0 lg:z-40 lg:backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-center gap-2.5 px-5 py-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-12 lg:py-3">
          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-5">
            <Wordmark className="shrink-0" />
            <span className="hidden max-w-[38ch] text-xs leading-relaxed text-muted-foreground sm:inline">
              Source-linked cobalt case for sourcing review
            </span>
          </div>
          <div className="flex w-fit max-w-full flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className={isActive ? "border-lift bg-accent text-foreground" : "hover:border-lift"}
              aria-pressed={isActive}
              onClick={() => startTour(0)}
            >
              <Compass aria-hidden="true" />
              Walkthrough
            </Button>
            <Button
              variant="ghost"
              size="sm"
              data-tour="methodology-trigger"
              className="text-muted-foreground hover:text-foreground"
              onClick={openMethod}
            >
              <BookOpen aria-hidden="true" />
              Ontology &amp; Method
            </Button>
            <Button variant="outline" size="sm" asChild className="hover:border-lift">
              <a href="#demo">
                <Play aria-hidden="true" />
                Guided Demo
              </a>
            </Button>
          </div>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-border">
        <div className="mx-auto max-w-[1200px] px-5 py-5 lg:px-12">
          <p className="max-w-[65ch] text-xs leading-relaxed text-muted-foreground">
            Every signal is source-linked. Method: signals → KPIs → scenarios → retrospective
            review. Data as of 29 January 2026.
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
            <span>Snapshot as of 29 January 2026</span>
            <span className="hidden h-3 w-px bg-border sm:inline-block" aria-hidden="true" />
            <span>
              Provenance, scope and limitations in{" "}
              <button
                type="button"
                onClick={openMethod}
                className="cursor-pointer text-lift underline underline-offset-4 hover:text-foreground"
              >
                Ontology &amp; Method
              </button>
            </span>
          </p>
        </div>
      </footer>
      {methodLoaded && (
        <Suspense fallback={null}>
          <MethodologySheet open={methodOpen} onOpenChange={setMethodOpen} modal={!isActive} />
        </Suspense>
      )}
      <WalkthroughOverlay />
    </div>
  );
}

export function ProductShell({ children }: { children: ReactNode }) {
  return (
    <WalkthroughProvider>
      <ProductShellInner>{children}</ProductShellInner>
    </WalkthroughProvider>
  );
}
