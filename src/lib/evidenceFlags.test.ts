import { describe, expect, it } from "vitest";
import { evidenceFlagsFor } from "./evidenceFlags";

describe("known evidence flags", () => {
  it("keeps place-name and cross-source conflicts visible and unresolved", () => {
    expect(evidenceFlagsFor("sig-058")[0]).toContain("Domain review is unresolved");
    expect(evidenceFlagsFor("sig-072")[0]).toContain("sig-091");
    expect(evidenceFlagsFor("sig-091")[0]).toContain("sig-072");
  });

  it("returns no flag for an unregistered signal", () => {
    expect(evidenceFlagsFor("sig-000")).toEqual([]);
  });
});
