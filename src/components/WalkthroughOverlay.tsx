import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWalkthrough } from "./WalkthroughProvider";

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PAD = 8;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

function clampRect(rect: DOMRect): TargetRect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const top = Math.max(0, rect.top - PAD);
  const left = Math.max(0, rect.left - PAD);
  const right = Math.min(vw, rect.right + PAD);
  const bottom = Math.min(vh, rect.bottom + PAD);
  return {
    top,
    left,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

export function WalkthroughOverlay() {
  const {
    isActive,
    stepIndex,
    currentStep,
    totalSteps,
    isCurrentCompleted,
    isCurrentUnlocked,
    exitTour,
    nextStep,
    prevStep,
    skipStep,
  } = useWalkthrough();
  const [mounted, setMounted] = useState(false);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const scrolledStepRef = useRef<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isActive || !currentStep) {
      setRect(null);
      scrolledStepRef.current = null;
      return undefined;
    }

    let rafId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let observedEl: HTMLElement | null = null;

    const measure = () => {
      const el = document.querySelector<HTMLElement>(currentStep.target);
      if (!el) {
        setRect(null);
        return;
      }
      if (scrolledStepRef.current !== currentStep.id) {
        scrolledStepRef.current = currentStep.id;
        if (!currentStep.skipScroll && typeof el.scrollIntoView === "function") {
          el.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "center",
          });
        }
      }
      if (observedEl !== el && typeof ResizeObserver !== "undefined") {
        resizeObserver?.disconnect();
        resizeObserver = new ResizeObserver(() => scheduleMeasure());
        resizeObserver.observe(el);
        observedEl = el;
      }
      setRect(clampRect(el.getBoundingClientRect()));
    };

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measure();
      });
    };

    measure();
    const mutationObserver = new MutationObserver(scheduleMeasure);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", scheduleMeasure, { capture: true, passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleMeasure, true);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [isActive, currentStep]);

  useEffect(() => {
    if (!isActive || !currentStep) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inField =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        Boolean(target?.isContentEditable);
      if (event.key === "Escape") {
        event.preventDefault();
        exitTour();
        return;
      }
      if (inField) return;
      if (event.key === "ArrowLeft" && stepIndex > 0) {
        event.preventDefault();
        prevStep();
      } else if (event.key === "ArrowRight" && isCurrentUnlocked) {
        event.preventDefault();
        nextStep();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isActive, currentStep, stepIndex, isCurrentUnlocked, exitTour, prevStep, nextStep]);

  if (!mounted || !isActive || !currentStep) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;
  const scrimStyle = { backgroundColor: "rgba(15, 11, 6, 0.74)" };
  const keepLeftForDrawer =
    currentStep.id === "signal-feed" || currentStep.id === "methodology-trigger";
  const dockRight =
    !keepLeftForDrawer &&
    rect !== null &&
    typeof window !== "undefined" &&
    rect.left < 420 &&
    rect.top + rect.height > window.innerHeight - 310;
  const dockClass = dockRight
    ? "md:inset-x-auto md:bottom-6 md:left-auto md:right-6 md:w-[376px] md:max-w-[calc(100vw-48px)]"
    : "md:inset-x-auto md:bottom-6 md:left-6 md:right-auto md:w-[376px] md:max-w-[calc(100vw-48px)]";

  const overlay = (
    <>
      {rect ? (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[46]">
          <div className="fixed left-0 right-0 top-0" style={{ ...scrimStyle, height: rect.top }} />
          <div
            className="fixed bottom-0 left-0 right-0"
            style={{ ...scrimStyle, top: rect.top + rect.height }}
          />
          <div
            className="fixed left-0"
            style={{ ...scrimStyle, top: rect.top, width: rect.left, height: rect.height }}
          />
          <div
            className="fixed right-0"
            style={{
              ...scrimStyle,
              top: rect.top,
              left: rect.left + rect.width,
              height: rect.height,
            }}
          />
          <div
            className="fixed z-[47] border-2 border-lift transition-[top,left,width,height] duration-150 ease-out"
            style={{
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
            }}
          >
            <span className="absolute -left-[2px] -top-[2px] h-2.5 w-2.5 border-l-2 border-t-2 border-paper" />
            <span className="absolute -right-[2px] -top-[2px] h-2.5 w-2.5 border-r-2 border-t-2 border-paper" />
            <span className="absolute -bottom-[2px] -left-[2px] h-2.5 w-2.5 border-b-2 border-l-2 border-paper" />
            <span className="absolute -bottom-[2px] -right-[2px] h-2.5 w-2.5 border-b-2 border-r-2 border-paper" />
          </div>
        </div>
      ) : null}

      <aside
        role="dialog"
        aria-modal="false"
        aria-labelledby="walkthrough-step-title"
        data-walkthrough-ui="true"
        className={`fixed inset-x-3 bottom-3 z-[55] border border-lift bg-card p-3.5 text-card-foreground ${dockClass}`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-xs text-lift">
            Walkthrough {String(stepIndex + 1).padStart(2, "0")}/
            {String(totalSteps).padStart(2, "0")}
          </p>
          <button
            type="button"
            onClick={exitTour}
            aria-label="Exit walkthrough"
            className="cursor-pointer p-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-1.5 grid grid-cols-7 gap-1" aria-hidden="true">
          {Array.from({ length: totalSteps }, (_, idx) => (
            <span
              key={idx}
              className={
                idx < stepIndex
                  ? "h-[3px] bg-lift"
                  : idx === stepIndex
                    ? "h-[3px] bg-paper"
                    : "h-[3px] bg-border"
              }
            />
          ))}
        </div>

        <h3
          id="walkthrough-step-title"
          className="mt-2.5 font-display text-base leading-snug text-foreground"
        >
          {currentStep.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{currentStep.summary}</p>

        <div className="mt-2.5 border-t border-border/70 pt-2">
          <p className="font-mono text-[11px] text-foreground">What you can do</p>
          <ul className="mt-1 space-y-1 text-xs leading-snug text-muted-foreground">
            {currentStep.whatYouCanDo.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-[5px] inline-block h-1.5 w-1.5 shrink-0 bg-lift"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {currentStep.mission && (
          <div
            role="status"
            className={
              isCurrentCompleted
                ? "mt-2.5 flex items-start gap-2 border border-lift bg-accent p-2 text-xs leading-snug text-foreground"
                : "mt-2.5 border-l-2 border-lift bg-muted/60 px-2.5 py-1.5 text-xs leading-snug text-foreground"
            }
          >
            {isCurrentCompleted ? (
              <>
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center bg-lift text-ink"
                >
                  <Check className="h-3 w-3" />
                </span>
                <div>
                  <span className="block font-mono text-[11px] text-lift">Mission complete</span>
                  <span className="mt-0.5 block">{currentStep.completedText}</span>
                </div>
              </>
            ) : (
              <div>
                <span className="block font-mono text-[11px] text-lift">Mission</span>
                <span className="mt-0.5 block">{currentStep.mission}</span>
              </div>
            )}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
          <div className="flex items-center gap-2">
            {!isFirst && (
              <Button type="button" variant="outline" size="sm" onClick={prevStep}>
                <ArrowLeft aria-hidden="true" />
                Back
              </Button>
            )}
            {currentStep.actionId !== null && !isCurrentCompleted && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={skipStep}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Skip step
              </Button>
            )}
          </div>
          <Button
            type="button"
            size="sm"
            disabled={!isCurrentUnlocked}
            onClick={nextStep}
            className="bg-lift text-ink hover:bg-lift/90 disabled:opacity-45"
          >
            {currentStep.nextLabel}
            {!isLast && <ArrowRight aria-hidden="true" />}
          </Button>
        </div>
      </aside>
    </>
  );

  return createPortal(overlay, document.body);
}
