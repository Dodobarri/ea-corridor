import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ScenarioTree } from "./ScenarioTree";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("ScenarioTree allocation observation", () => {
  it("renders the illustrative Q4 example without a legacy progress bar or automatic fire", () => {
    render(<ScenarioTree />);

    expect(
      screen.getByText(
        /Illustrative example — Within expected base \(DRC_total, 2025-10-16 to 2025-12-31\)/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/analyst review required/)).toBeInTheDocument();
    expect(
      screen.getByText(
        /Allocation evaluation requires matching period, metric, scope, values, sources, and evidence-review metadata/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/user-confirmed assumption/)).toBeInTheDocument();
    expect(
      screen.getByText(
        /The former 24,150 t illustration is retained only in historical documentation/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("progressbar", {
        name: "Period- and scope-aligned announced quota allocation progress",
      }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText("Dormant").length).toBeGreaterThan(0);
    expect(
      screen.getByText(/Not evaluated: no scenario stage has been explicitly assessed/),
    ).toBeInTheDocument();
  });

  it("shows destination stages and explicit map pools in the logic view", () => {
    window.history.replaceState(null, "", "/#scenarios");
    render(<ScenarioTree />);

    fireEvent.click(screen.getByRole("button", { name: "Show logic" }));

    expect(screen.queryByRole("tree")).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Decision logic" })).toBeInTheDocument();
    expect(screen.queryByText(/Yes → Dormant/)).not.toBeInTheDocument();
    expect(screen.getAllByText(/Yes → (Stability|Tightening|Escalation)/).length).toBeGreaterThan(
      0,
    );
    expect(screen.getByRole("button", { name: "Show DRC hydroxide on map" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show Indonesian MHP on map" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show Recycled units on map" })).toBeInTheDocument();
  });
});
