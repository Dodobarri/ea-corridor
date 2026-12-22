import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { navigateToHash, searchForTab, tabFromLocationOrOverview } from "@/lib/tabHash";
import {
  isStepUnlocked,
  nextStepIndex,
  prevStepIndex,
  WALKTHROUGH_STEPS,
  type WalkthroughActionId,
  type WalkthroughStep,
} from "@/lib/walkthroughSteps";

export const START_TOUR_EVENT = "ea-corridor:start-tour";

export interface WalkthroughContextValue {
  isActive: boolean;
  stepIndex: number;
  currentStep: WalkthroughStep | null;
  totalSteps: number;
  completedActions: ReadonlySet<WalkthroughActionId>;
  isCurrentCompleted: boolean;
  isCurrentUnlocked: boolean;
  startTour: (fromIndex?: number) => void;
  exitTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  skipStep: () => void;
  completeAction: (actionId: WalkthroughActionId) => void;
}

const NOOP = () => {};
const EMPTY_ACTIONS: ReadonlySet<WalkthroughActionId> = new Set();

const DEFAULT_CONTEXT: WalkthroughContextValue = {
  isActive: false,
  stepIndex: 0,
  currentStep: null,
  totalSteps: WALKTHROUGH_STEPS.length,
  completedActions: EMPTY_ACTIONS,
  isCurrentCompleted: false,
  isCurrentUnlocked: true,
  startTour: NOOP,
  exitTour: NOOP,
  nextStep: NOOP,
  prevStep: NOOP,
  skipStep: NOOP,
  completeAction: NOOP,
};

const WalkthroughContext = createContext<WalkthroughContextValue>(DEFAULT_CONTEXT);

function syncTabForStep(step: WalkthroughStep | null): void {
  if (typeof window === "undefined" || !step || step.tab === null) return;
  const currentTab = tabFromLocationOrOverview(window.location.hash, window.location.search);
  if (currentTab === step.tab) return;
  const search = searchForTab(window.location.search, step.tab);
  navigateToHash(step.tab, { search });
}

export function WalkthroughProvider({ children }: { children: ReactNode }) {
  const [isActive, setIsActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [completedActions, setCompletedActions] = useState<ReadonlySet<WalkthroughActionId>>(
    () => new Set(),
  );
  const autoAdvanceRef = useRef<number | null>(null);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  }, []);

  const currentStep = isActive ? (WALKTHROUGH_STEPS[stepIndex] ?? null) : null;

  const startTour = useCallback(
    (fromIndex = 0) => {
      clearAutoAdvance();
      const clamped = Math.max(0, Math.min(WALKTHROUGH_STEPS.length - 1, fromIndex));
      const targetStep = WALKTHROUGH_STEPS[clamped] ?? null;
      setCompletedActions(new Set());
      setStepIndex(clamped);
      setIsActive(true);
      syncTabForStep(targetStep);
    },
    [clearAutoAdvance],
  );

  const exitTour = useCallback(() => {
    clearAutoAdvance();
    setIsActive(false);
  }, [clearAutoAdvance]);

  const goToIndex = useCallback(
    (targetIndex: number) => {
      clearAutoAdvance();
      const targetStep = WALKTHROUGH_STEPS[targetIndex] ?? null;
      if (!targetStep) {
        setIsActive(false);
        return;
      }
      setStepIndex(targetIndex);
      syncTabForStep(targetStep);
    },
    [clearAutoAdvance],
  );

  const nextStep = useCallback(() => {
    const next = nextStepIndex(stepIndex, WALKTHROUGH_STEPS.length);
    if (next === null) {
      exitTour();
      return;
    }
    goToIndex(next);
  }, [stepIndex, exitTour, goToIndex]);

  const prevStep = useCallback(() => {
    goToIndex(prevStepIndex(stepIndex));
  }, [stepIndex, goToIndex]);

  const skipStep = useCallback(() => {
    nextStep();
  }, [nextStep]);

  const completeAction = useCallback(
    (actionId: WalkthroughActionId) => {
      if (!isActive) return;
      const step = WALKTHROUGH_STEPS[stepIndex];
      if (!step || step.actionId !== actionId) return;
      setCompletedActions((prev) => {
        if (prev.has(actionId)) return prev;
        const next = new Set(prev);
        next.add(actionId);
        return next;
      });
      if (step.autoAdvanceOnComplete) {
        clearAutoAdvance();
        autoAdvanceRef.current = window.setTimeout(() => {
          autoAdvanceRef.current = null;
          const next = nextStepIndex(stepIndex, WALKTHROUGH_STEPS.length);
          if (next !== null) setStepIndex(next);
        }, 300);
      }
    },
    [isActive, stepIndex, clearAutoAdvance],
  );

  useEffect(() => {
    const onStartEvent = () => startTour(0);
    window.addEventListener(START_TOUR_EVENT, onStartEvent);
    if (new URLSearchParams(window.location.search).get("tour") === "1") {
      startTour(0);
    }
    return () => {
      window.removeEventListener(START_TOUR_EVENT, onStartEvent);
      clearAutoAdvance();
    };
  }, [startTour, clearAutoAdvance]);

  useEffect(() => {
    if (isActive) {
      document.documentElement.dataset["walkthroughActive"] = "true";
    } else {
      delete document.documentElement.dataset["walkthroughActive"];
    }
    return () => {
      delete document.documentElement.dataset["walkthroughActive"];
    };
  }, [isActive]);

  const isCurrentCompleted =
    currentStep !== null &&
    currentStep.actionId !== null &&
    completedActions.has(currentStep.actionId);

  const isCurrentUnlocked = currentStep === null || isStepUnlocked(currentStep, completedActions);

  const value = useMemo<WalkthroughContextValue>(
    () => ({
      isActive,
      stepIndex,
      currentStep,
      totalSteps: WALKTHROUGH_STEPS.length,
      completedActions,
      isCurrentCompleted,
      isCurrentUnlocked,
      startTour,
      exitTour,
      nextStep,
      prevStep,
      skipStep,
      completeAction,
    }),
    [
      isActive,
      stepIndex,
      currentStep,
      completedActions,
      isCurrentCompleted,
      isCurrentUnlocked,
      startTour,
      exitTour,
      nextStep,
      prevStep,
      skipStep,
      completeAction,
    ],
  );

  return <WalkthroughContext.Provider value={value}>{children}</WalkthroughContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWalkthrough(): WalkthroughContextValue {
  return useContext(WalkthroughContext);
}
