import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ProductShell } from "./ProductShell";

beforeEach(() => {
  window.history.replaceState(null, "", "/#overview");
});

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset["walkthroughActive"];
  window.history.replaceState(null, "", "/");
});

describe("ProductShell", () => {
  it("renders the Meridian Chain wordmark and header actions with proper hierarchy", () => {
    render(
      <ProductShell>
        <div data-tour="analyst-brief">Brief content</div>
      </ProductShell>,
    );

    const wordmark = screen.getByRole("img", {
      name: "EA-Corridor — Edoardo Barca, from CORRIDOR Project",
    });
    expect(wordmark.querySelector("svg")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Walkthrough" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Guided Demo" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Ontology & Method" }).length).toBeGreaterThan(0);
  });

  it("launches the walkthrough at step 01/07 and lazy-loads Ontology & Method on click", async () => {
    render(
      <ProductShell>
        <div data-tour="analyst-brief">Brief content</div>
      </ProductShell>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Walkthrough" }));
    expect(screen.getByText(/Walkthrough 01\/07/)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Ontology & Method" })[0]!);
    expect(await screen.findByRole("heading", { name: "Ontology & Method" })).toBeInTheDocument();
  });
});
