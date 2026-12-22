import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Backtest } from "./Backtest";

beforeEach(() => {
  // Keep the SVG layout at width zero in jsdom. The native controls and lead table
  // still render, which lets these tests exercise their semantics without SVG mocks.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("Backtest native controls", () => {
  it("uses real event buttons instead of focusable rows with invalid selection state", () => {
    render(<Backtest />);

    const eventButtons = screen.getAllByRole("button", { name: /^Show \d+\. / });
    expect(eventButtons).toHaveLength(6);
    for (const row of screen.getAllByRole("row")) {
      expect(row).not.toHaveAttribute("tabindex");
      expect(row).not.toHaveAttribute("aria-selected");
    }

    fireEvent.click(eventButtons[0]!);
    expect(eventButtons[0]).toHaveAttribute("aria-pressed", "true");
  });

  it("reports events omitted by the displayed-window cap", () => {
    render(<Backtest />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Display cap 20: 72 signals and 0 breaking points",
    );
  });

  it("suppresses repeated live announcements while the tour is playing", () => {
    const { container } = render(<Backtest />);
    const readouts = container.querySelector("[aria-live]");
    expect(readouts).toHaveAttribute("aria-live", "polite");

    fireEvent.click(screen.getByRole("button", { name: "Play tour" }));
    expect(readouts).toHaveAttribute("aria-live", "off");

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(readouts).toHaveAttribute("aria-live", "polite");
  });

  it("exposes descriptive aria-labels on source links", () => {
    render(<Backtest />);
    const sourceLinks = screen.getAllByRole("link", { name: /^Open source for .+ \(new tab\)$/ });
    expect(sourceLinks.length).toBeGreaterThan(0);
  });
});
