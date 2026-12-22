import { describe, expect, it } from "vitest";
import { isHighlightedCountry, worldCountriesGeoJson } from "./worldGeo";

describe("shared offline world GeoJSON", () => {
  it("builds a FeatureCollection excluding Antarctica", () => {
    expect(worldCountriesGeoJson.type).toBe("FeatureCollection");
    expect(worldCountriesGeoJson.features.length).toBeGreaterThan(150);
    const hasAntarctica = worldCountriesGeoJson.features.some(
      (item) => String(item.id).padStart(3, "0") === "010",
    );
    expect(hasAntarctica).toBe(false);
  });

  it("highlights key countries globally and dynamically per supply pool", () => {
    for (const id of ["180", "894", "710", "156", "360", "250", "246", "616", "276"]) {
      const exists = worldCountriesGeoJson.features.some(
        (item) => String(item.id).padStart(3, "0") === id,
      );
      expect(exists, `Expected ISO numeric id ${id} in worldCountriesGeoJson`).toBe(true);
      expect(isHighlightedCountry(id)).toBe(true);
      expect(isHighlightedCountry(id, null)).toBe(true);
    }

    expect(isHighlightedCountry("180", "DRC hydroxide")).toBe(true);
    expect(isHighlightedCountry("156", "DRC hydroxide")).toBe(true);
    expect(isHighlightedCountry("360", "DRC hydroxide")).toBe(false);

    expect(isHighlightedCountry("360", "Indonesian MHP")).toBe(true);
    expect(isHighlightedCountry("180", "Indonesian MHP")).toBe(false);

    expect(isHighlightedCountry("250", "Recycled units")).toBe(true);
    expect(isHighlightedCountry("246", "Recycled units")).toBe(true);
    expect(isHighlightedCountry("276", "Recycled units")).toBe(true);
    expect(isHighlightedCountry("180", "Recycled units")).toBe(false);

    expect(isHighlightedCountry(undefined)).toBe(false);
    expect(isHighlightedCountry("840")).toBe(false);
  });

  it("unwraps antimeridian-crossing rings so no segment jumps more than 180 degrees", () => {
    for (const country of worldCountriesGeoJson.features) {
      const polygons =
        country.geometry.type === "Polygon"
          ? [country.geometry.coordinates]
          : country.geometry.type === "MultiPolygon"
            ? country.geometry.coordinates
            : [];
      for (const polygon of polygons) {
        for (const ring of polygon) {
          for (let i = 1; i < ring.length; i += 1) {
            const prevLon = ring[i - 1]?.[0];
            const currLon = ring[i]?.[0];
            if (prevLon === undefined || currLon === undefined) continue;
            expect(
              Math.abs(currLon - prevLon),
              `Antimeridian jump in country id=${String(country.id)}`,
            ).toBeLessThanOrEqual(180);
          }
        }
      }
    }
  });
});
