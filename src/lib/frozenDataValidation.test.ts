import { describe, expect, it } from "vitest";
import caseData from "@/data/caseData.json";
import geoMap from "@/data/geoMap.json";
import demoSignals from "@/presentation/demoSignals.json";
import {
  validateCaseData,
  validateDemoSignals,
  validateGeoMap,
  validateSignalGeography,
} from "./frozenDataValidation";

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

describe("frozen data validation", () => {
  it("accepts the current corpus, geography, and demo snapshots", () => {
    expect(() => validateCaseData(caseData)).not.toThrow();
    expect(() => validateGeoMap(geoMap)).not.toThrow();
    expect(() => validateDemoSignals(demoSignals)).not.toThrow();
  });

  it("rejects impossible dates and duplicate signal IDs", () => {
    const invalidDate = clone(caseData) as unknown as { signals: { date: string }[] };
    invalidDate.signals[0]!.date = "2025-02-30";
    expect(() => validateCaseData(invalidDate)).toThrow(/real calendar date/);

    const duplicate = clone(caseData) as unknown as { signals: { id: string }[] };
    duplicate.signals[1]!.id = duplicate.signals[0]!.id;
    expect(() => validateCaseData(duplicate)).toThrow(/duplicate signal/);
  });

  it("rejects unknown KPI references and non-HTTPS sources", () => {
    const invalidKpi = clone(caseData) as unknown as { signals: { kpi_impacted: string }[] };
    invalidKpi.signals[0]!.kpi_impacted = "Not a KPI";
    expect(() => validateCaseData(invalidKpi)).toThrow(/unknown KPI reference/);

    const invalidUrl = clone(caseData) as unknown as { signals: { source_url: string }[] };
    invalidUrl.signals[0]!.source_url = "http://example.com/evidence";
    expect(() => validateCaseData(invalidUrl)).toThrow(/HTTPS URL/);
  });

  it("rejects broken geography references", () => {
    const invalid = clone(geoMap) as unknown as {
      routes: { legs: { from: string }[] }[];
    };
    invalid.routes[0]!.legs[0]!.from = "missing-node";
    expect(() => validateGeoMap(invalid)).toThrow(/unknown node/);
  });

  it("accepts approved direct-node and pool keys with valid references", () => {
    const base = { ...caseData.signals[0]!, node: "Mine" };
    expect(() =>
      validateSignalGeography([{ ...base, geo_node_ids: ["kolwezi"] }], geoMap),
    ).not.toThrow();
    expect(() =>
      validateSignalGeography([{ ...base, pool_keys: ["DRC hydroxide"] }], geoMap),
    ).not.toThrow();
  });

  it("rejects unknown, conflicting, simultaneous, and empty geographic keys", () => {
    const base = { ...caseData.signals[0]!, node: "Mine" };
    expect(() =>
      validateSignalGeography([{ ...base, geo_node_ids: ["missing-node"] }], geoMap),
    ).toThrow(/unknown geographic node/);
    expect(() => validateSignalGeography([{ ...base, geo_node_ids: ["obi"] }], geoMap)).toThrow(
      /stage Refiner conflicts with Mine/,
    );
    expect(() =>
      validateSignalGeography([{ ...base, pool_keys: ["Missing pool"] }], geoMap),
    ).toThrow(/unknown pool/);
    expect(() =>
      validateSignalGeography(
        [{ ...base, geo_node_ids: ["kolwezi"], pool_keys: ["DRC hydroxide"] }],
        geoMap,
      ),
    ).toThrow(/mutually exclusive/);

    const invalid = clone(caseData) as unknown as {
      signals: { geo_node_ids?: string[] }[];
    };
    invalid.signals[0]!.geo_node_ids = [];
    expect(() => validateCaseData(invalid)).toThrow(/at least one key/);
  });
});
