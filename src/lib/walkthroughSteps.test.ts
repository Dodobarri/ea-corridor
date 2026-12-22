import { describe, expect, it } from "vitest";
import {
  isStepUnlocked,
  nextStepIndex,
  prevStepIndex,
  WALKTHROUGH_STEPS,
  type WalkthroughActionId,
} from "./walkthroughSteps";

const VALID_TABS = new Set(["overview", "signals", "scenarios", "backtest", null]);

describe("walkthroughSteps", () => {
  it("defines 7 unique pipeline steps with valid tabs, selectors, and copy", () => {
    expect(WALKTHROUGH_STEPS).toHaveLength(7);
    const ids = new Set(WALKTHROUGH_STEPS.map((step) => step.id));
    expect(ids.size).toBe(WALKTHROUGH_STEPS.length);

    for (const step of WALKTHROUGH_STEPS) {
      expect(VALID_TABS.has(step.tab)).toBe(true);
      expect(step.target).toMatch(/^\[data-tour=".+"\]$/);
      expect(step.title.length).toBeGreaterThan(0);
      expect(step.summary.length).toBeGreaterThan(0);
      expect(step.whatYouCanDo.length).toBeGreaterThanOrEqual(2);
      expect(step.nextLabel.length).toBeGreaterThan(0);
      if (step.actionId !== null) {
        expect(step.mission).toBeTruthy();
        expect(step.completedText).toBeTruthy();
      }
    }
  });

  it("unlocks orientation steps immediately and gates mission steps until completed", () => {
    const empty = new Set<WalkthroughActionId>();
    const first = WALKTHROUGH_STEPS[0]!;
    const second = WALKTHROUGH_STEPS[1]!;

    expect(isStepUnlocked(first, empty)).toBe(true);
    expect(isStepUnlocked(second, empty)).toBe(false);
    expect(isStepUnlocked(second, new Set(["map-explore"]))).toBe(true);
  });

  it("computes bounded next and previous step indices", () => {
    expect(nextStepIndex(0, 7)).toBe(1);
    expect(nextStepIndex(5, 7)).toBe(6);
    expect(nextStepIndex(6, 7)).toBeNull();
    expect(nextStepIndex(-1, 7)).toBeNull();
    expect(prevStepIndex(0)).toBe(0);
    expect(prevStepIndex(4)).toBe(3);
  });
});
