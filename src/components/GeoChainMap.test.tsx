import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GeoChainMap } from "./GeoChainMap";

vi.mock("./GeoChainMapInner", () => ({ default: () => <div>Map</div> }));

afterEach(cleanup);

describe("GeoChainMap evidence precision", () => {
  it("discloses stage-level matching instead of implying signal geolocation", async () => {
    render(<GeoChainMap />);

    expect(await screen.findByText("Map")).toBeInTheDocument();
    expect(screen.getByText(/markers are not signal geolocations/)).toBeInTheDocument();
    expect(screen.getByText(/shared stage-level matching/)).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Map legend" })).toBeInTheDocument();
    const mineFocus = screen.getByRole("button", { name: /^Mine\s*\d+$/ });
    expect(mineFocus).not.toHaveClass("chip-risk");
    expect(mineFocus.querySelector(".font-mono")).toHaveClass("text-muted-foreground");
  });
});
