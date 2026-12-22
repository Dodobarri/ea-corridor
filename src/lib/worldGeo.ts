import type { FeatureCollection, Geometry, Position } from "geojson";
import type { PathOptions } from "leaflet";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import countriesAtlas from "world-atlas/countries-110m.json";

const topology = countriesAtlas as unknown as Topology<{ countries: GeometryCollection }>;
const countriesObject = topology.objects["countries"];

if (!countriesObject) {
  throw new Error("Expected countries geometry collection in world-atlas/countries-110m.json");
}

function unwrapRing(ring: Position[]): Position[] {
  const first = ring[0];
  if (!first || first[0] === undefined) return ring;
  const result: Position[] = [first];
  let prevLon = first[0];
  for (let i = 1; i < ring.length; i += 1) {
    const point = ring[i];
    if (!point || point[0] === undefined || point[1] === undefined) continue;
    let lon = point[0];
    while (lon - prevLon > 180) lon -= 360;
    while (lon - prevLon < -180) lon += 360;
    result.push([lon, point[1]]);
    prevLon = lon;
  }
  return result;
}

function unwrapGeometry(geometry: Geometry): Geometry {
  if (geometry.type === "Polygon") {
    return { type: "Polygon", coordinates: geometry.coordinates.map(unwrapRing) };
  }
  if (geometry.type === "MultiPolygon") {
    return {
      type: "MultiPolygon",
      coordinates: geometry.coordinates.map((polygon) => polygon.map(unwrapRing)),
    };
  }
  return geometry;
}

const rawCountries = feature(topology, countriesObject) as FeatureCollection<Geometry>;

export const worldCountriesGeoJson: FeatureCollection<Geometry> = {
  type: "FeatureCollection",
  features: rawCountries.features
    .filter((item) => String(item.id).padStart(3, "0") !== "010")
    .map((item) => ({ ...item, geometry: unwrapGeometry(item.geometry) })),
};

/** ISO 3166-1 numeric codes grouped by supply pool (no dashboard-data imports). */
export const POOL_COUNTRY_IDS: Record<string, ReadonlySet<string>> = {
  "DRC hydroxide": new Set([
    "180", // DRC
    "894", // Zambia
    "710", // South Africa
    "156", // China
    "616", // Poland
  ]),
  "Indonesian MHP": new Set([
    "360", // Indonesia
    "458", // Malaysia
    "702", // Singapore
    "616", // Poland
  ]),
  "Recycled units": new Set([
    "250", // France
    "246", // Finland
    "276", // Germany
    "616", // Poland
  ]),
};

export const ALL_CASE_COUNTRY_IDS: ReadonlySet<string> = new Set(
  Object.values(POOL_COUNTRY_IDS).flatMap((set) => [...set]),
);

export function isHighlightedCountry(
  id: string | number | undefined,
  pool?: string | null,
): boolean {
  if (id === undefined) return false;
  const normalized = String(id).padStart(3, "0");
  const targetSet = pool && POOL_COUNTRY_IDS[pool] ? POOL_COUNTRY_IDS[pool] : ALL_CASE_COUNTRY_IDS;
  return targetSet.has(normalized);
}

export function countryFeatureStyle(
  id: string | number | undefined,
  pool?: string | null,
): PathOptions {
  return isHighlightedCountry(id, pool)
    ? {
        fillColor: "var(--map-land-active)",
        fillOpacity: 0.96,
        color: "var(--map-land-active-border)",
        weight: 1,
        opacity: 0.9,
      }
    : {
        fillColor: "var(--map-land)",
        fillOpacity: 0.95,
        color: "var(--map-land-border)",
        weight: 0.7,
        opacity: 0.85,
      };
}

const latitudes = [-60, -30, 0, 30, 60];
const longitudes = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180];

export const graticuleLines: [number, number][][] = [
  ...latitudes.map((lat): [number, number][] => [
    [lat, -180],
    [lat, 180],
  ]),
  ...longitudes.map((lon): [number, number][] => [
    [-85, lon],
    [85, lon],
  ]),
];
