import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PresentationEntry } from "./PresentationEntry";

vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ searchStr: window.location.search }),
}));

vi.mock("./PresentationShell", () => ({
  PresentationShell: () => <div data-testid="presentation" />,
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("presentation entry selection", () => {
  it("renders the guided demo by default and for #demo", () => {
    for (const url of ["/", "/#demo", "/#unknown"]) {
      window.history.replaceState(null, "", url);
      render(
        <PresentationEntry>
          <div data-testid="dashboard" />
        </PresentationEntry>,
      );
      expect(screen.queryByTestId("presentation")).not.toBeNull();
      expect(screen.queryByTestId("dashboard")).toBeNull();
      cleanup();
    }
  });

  it("renders the dashboard directly for tab hashes and dashboard query params", () => {
    for (const url of [
      "/#overview",
      "/#dashboard",
      "/#signals",
      "/#scenarios",
      "/#backtest",
      "/?tab=backtest",
      "/?kpi=Quota",
      "/?node=Mine",
    ]) {
      window.history.replaceState(null, "", url);
      render(
        <PresentationEntry>
          <div data-testid="dashboard" />
        </PresentationEntry>,
      );
      expect(screen.queryByTestId("dashboard")).not.toBeNull();
      expect(screen.queryByTestId("presentation")).toBeNull();
      cleanup();
    }
  });

  it("switches both ways when the hash changes", () => {
    window.history.replaceState(null, "", "/#overview");
    render(
      <PresentationEntry>
        <div data-testid="dashboard" />
      </PresentationEntry>,
    );
    expect(screen.queryByTestId("dashboard")).not.toBeNull();
    act(() => {
      window.history.replaceState(null, "", "/#demo");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.queryByTestId("presentation")).not.toBeNull();
    expect(screen.queryByTestId("dashboard")).toBeNull();
    act(() => {
      window.history.replaceState(null, "", "/#signals");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.queryByTestId("dashboard")).not.toBeNull();
    expect(screen.queryByTestId("presentation")).toBeNull();
  });
});
