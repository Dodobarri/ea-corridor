import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SignalFeed } from "./SignalFeed";

afterEach(cleanup);

describe("SignalFeed accessibility and filtering", () => {
  it("opens the classification drawer from a real title button", () => {
    render(<SignalFeed onKpiChange={vi.fn()} />);

    const firstButton = screen.getAllByRole("button", { name: /^Inspect signal:/ })[0]!;
    expect(firstButton).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.getAllByRole("row")[1]).not.toHaveAttribute("tabindex");
    fireEvent.click(firstButton);

    expect(screen.getByText("Frozen classification fields")).toBeInTheDocument();
    expect(
      screen.getByText(/independent classifications, not a causal transmission path/),
    ).toBeInTheDocument();
  });

  it("filters signals by search query and node", () => {
    render(<SignalFeed node="Mine" onKpiChange={vi.fn()} onNodeChange={vi.fn()} />);

    expect(screen.getByText(/Chain node:/)).toBeInTheDocument();
    const search = screen.getByLabelText("Search signals");
    fireEvent.change(search, { target: { value: "nonexistent-xyz-term" } });
    expect(screen.getByRole("status")).toHaveTextContent("0 signals shown");
  });

  it("shows known evidence conflicts without resolving them", () => {
    render(<SignalFeed onKpiChange={vi.fn()} />);

    const button = screen.getByRole("button", {
      name: /Inspect signal: Bridge collapse at Mulondo/,
    });
    fireEvent.click(button);
    expect(screen.getByText("Unresolved evidence flags")).toBeInTheDocument();
    expect(screen.getByText(/Place-name conflict/)).toBeInTheDocument();
    expect(screen.getByText(/Domain review is unresolved/)).toBeInTheDocument();
  });

  it("uses one atomic callback when clearing all filters", () => {
    const onClearFilters = vi.fn();
    const onKpiChange = vi.fn();
    const onNodeChange = vi.fn();
    render(
      <SignalFeed
        kpi="Quota Compliance Risk"
        node="Mine"
        onClearFilters={onClearFilters}
        onKpiChange={onKpiChange}
        onNodeChange={onNodeChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
    expect(onKpiChange).not.toHaveBeenCalled();
    expect(onNodeChange).not.toHaveBeenCalled();
  });
});
