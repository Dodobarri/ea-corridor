import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { START_TOUR_EVENT, WalkthroughProvider, useWalkthrough } from "./WalkthroughProvider";
import { WalkthroughOverlay } from "./WalkthroughOverlay";

function TestHarness() {
  const { startTour, completeAction } = useWalkthrough();
  return (
    <div>
      <button type="button" onClick={() => startTour()}>
        Launch
      </button>
      <button type="button" onClick={() => completeAction("map-explore")}>
        Complete map
      </button>
      <button type="button" onClick={() => completeAction("kpi-drilldown")}>
        Complete kpi
      </button>
      <div data-tour="analyst-brief">Brief</div>
      <div data-tour="geo-map">Map</div>
      <div data-tour="kpis-section">KPIs</div>
      <div data-tour="signal-feed">Feed</div>
      <WalkthroughOverlay />
    </div>
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  window.history.replaceState(null, "", "/#overview");
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  delete document.documentElement.dataset["walkthroughActive"];
  window.history.replaceState(null, "", "/");
});

describe("WalkthroughProvider + WalkthroughOverlay", () => {
  it("starts via custom event, enforces mission gating, allows skip/back, and exits on Escape", () => {
    render(
      <WalkthroughProvider>
        <TestHarness />
      </WalkthroughProvider>,
    );

    expect(screen.queryByRole("dialog")).toBeNull();

    act(() => {
      window.dispatchEvent(new CustomEvent(START_TOUR_EVENT));
    });

    expect(document.documentElement.dataset["walkthroughActive"]).toBe("true");
    expect(screen.getByText(/Walkthrough 01\/07/i)).toBeInTheDocument();

    // Orientation step is unlocked immediately.
    fireEvent.click(screen.getByRole("button", { name: /Start chain audit/i }));
    expect(screen.getByText(/Walkthrough 02\/07/i)).toBeInTheDocument();
    const nextButton = screen.getByRole("button", { name: /Next step/i });
    expect(nextButton).toBeDisabled();

    // Completing the mission unlocks Next step.
    fireEvent.click(screen.getByRole("button", { name: "Complete map" }));
    expect(screen.getByText("Mission complete")).toBeInTheDocument();
    expect(nextButton).toBeEnabled();

    // Back moves to step 01.
    fireEvent.click(screen.getByRole("button", { name: /Back/i }));
    expect(screen.getByText(/Walkthrough 01\/07/i)).toBeInTheDocument();

    // Advance to step 02 and use Skip step to move to step 03.
    fireEvent.click(screen.getByRole("button", { name: /Start chain audit/i }));
    fireEvent.click(screen.getByRole("button", { name: /Next step/i }));
    expect(screen.getByText(/Walkthrough 03\/07/i)).toBeInTheDocument();

    // Escape closes the walkthrough cleanly.
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.documentElement.dataset["walkthroughActive"]).toBeUndefined();
  });

  it("auto-advances from Step 3 (kpi-drilldown) to Step 4 after completion", () => {
    render(
      <WalkthroughProvider>
        <TestHarness />
      </WalkthroughProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Launch" }));
    fireEvent.click(screen.getByRole("button", { name: /Start chain audit/i }));
    fireEvent.click(screen.getByRole("button", { name: /Skip step/i }));
    expect(screen.getByText(/Walkthrough 03\/07/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Complete kpi" }));
    expect(screen.getByText("Mission complete")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.getByText(/Walkthrough 04\/07/i)).toBeInTheDocument();
  });
});
