import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnalystWindow } from "./PresentationShell";

vi.mock("./MapPhase", () => ({ MapPhase: () => <div role="status" /> }));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Cobalt analyst walkthrough", () => {
  it("renders the pre-populated Cobalt brief and enabled Run analysis button immediately without scripted labels", () => {
    render(<AnalystWindow />);
    const run = screen.getByRole("button", { name: "Run analysis" });
    expect(run).toBeEnabled();
    expect(screen.getByText(/We are a downstream buyer of cobalt chemicals\./)).toBeInTheDocument();
    expect(screen.queryByText(/scripted/i)).toBeNull();
    expect(screen.queryByText(/frozen/i)).toBeNull();
  });

  it("animates the Meridian mark across three streamlined steps at 750 milliseconds each", () => {
    render(<AnalystWindow />);
    fireEvent.click(screen.getByRole("button", { name: "Run analysis" }));
    expect(screen.getByRole("img", { name: "EA-Corridor Meridian mark" })).toBeInTheDocument();
    for (let step = 1; step <= 3; step += 1) {
      act(() => vi.advanceTimersByTime(749));
      expect(screen.queryAllByRole("listitem", { name: /: complete$/ })).toHaveLength(step - 1);
      act(() => vi.advanceTimersByTime(1));
      expect(screen.queryAllByRole("listitem", { name: /: complete$/ })).toHaveLength(step);
    }
    expect(screen.queryByRole("status")).not.toBeNull();
  });

  it("skips timed steps when reduced motion is requested", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));
    render(<AnalystWindow />);

    fireEvent.click(screen.getByRole("button", { name: "Run analysis" }));

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem", { name: /: complete$/ })).toHaveLength(3);
  });

  it("clicking the panel while running skips immediately to the map phase", () => {
    render(<AnalystWindow />);
    fireEvent.click(screen.getByRole("button", { name: "Run analysis" }));
    expect(screen.queryByRole("status")).toBeNull();
    fireEvent.click(screen.getByRole("group"));
    expect(screen.getAllByRole("listitem", { name: /: complete$/ })).toHaveLength(3);
    expect(screen.queryByRole("status")).not.toBeNull();
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getAllByRole("listitem", { name: /: complete$/ })).toHaveLength(3);
  });
});
