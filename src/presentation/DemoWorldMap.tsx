import "leaflet/dist/leaflet.css";
import { Fragment, useEffect } from "react";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Pane,
  Polyline,
  Tooltip,
  useMap,
} from "react-leaflet";
import { countryFeatureStyle, graticuleLines, worldCountriesGeoJson } from "@/lib/worldGeo";
import { chainStages, demoGeography, playbackAt } from "./mapPlayback";

const labelledNodes = ["kolwezi", "durban", "huayou", "eu_cam"];
const shortLabels: Record<string, string> = {
  kolwezi: "Kolwezi",
  durban: "Durban",
  huayou: "Huayou",
  eu_cam: "EU CAM",
};
/* Pools encoded by colour + dash pattern (brand duotone, never hue alone);
 * sea legs are thinner than land legs. Mirrors POOL_STYLES in src/data/geoMap.ts
 * without importing dashboard data (presentation stays presentation-local). */
const poolStyles: Record<string, { color: string; dashArray?: string }> = {
  "DRC hydroxide": { color: "var(--demo-pool-drc)" },
  "Indonesian MHP": { color: "var(--demo-pool-indonesian)", dashArray: "8 6" },
  "Recycled units": { color: "var(--demo-pool-recycled)", dashArray: "2 6" },
};

function MapFraming() {
  const map = useMap();
  useEffect(() => {
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(
        demoGeography.nodes.map((node) => [node.lat, node.lon] as [number, number]),
        { padding: [44, 52], maxZoom: 2.5, animate: false },
      );
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [map]);
  return null;
}

const nodesById = new Map(demoGeography.nodes.map((node) => [node.id, node]));

export default function DemoWorldMap({
  elapsed,
  onReady,
}: {
  elapsed: number;
  onReady: () => void;
}) {
  const state = playbackAt(elapsed);
  useEffect(() => {
    onReady();
  }, [onReady]);
  return (
    <MapContainer
      center={[15, 40]}
      zoom={2}
      zoomSnap={0.25}
      zoomControl={false}
      dragging={false}
      doubleClickZoom={false}
      scrollWheelZoom={false}
      className="demo-world-map demo-offline-map"
    >
      <MapFraming />
      <Pane name="demo-graticule" style={{ zIndex: 220 }}>
        {graticuleLines.map((line, index) => {
          const [start, end] = line;
          const isAxis =
            (start?.[0] === 0 && end?.[0] === 0) || (start?.[1] === 0 && end?.[1] === 0);
          return (
            <Polyline
              key={`graticule-${index}`}
              interactive={false}
              positions={line}
              pathOptions={{
                color: "var(--border)",
                weight: 0.75,
                opacity: isAxis ? 0.3 : 0.14,
                dashArray: "2 6",
              }}
            />
          );
        })}
      </Pane>
      <Pane name="demo-land" style={{ zIndex: 250 }}>
        <GeoJSON
          data={worldCountriesGeoJson}
          interactive={false}
          style={(geoFeature) => countryFeatureStyle(geoFeature?.id)}
        />
      </Pane>
      {demoGeography.routes.flatMap((route) =>
        route.legs.map((leg, index) => {
          const from = nodesById.get(leg.from);
          const to = nodesById.get(leg.to);
          if (!from || !to) return null;
          const progress =
            route.pool === "DRC hydroxide" ? Math.min(1, Math.max(0, state.drcLegs - index)) : 1;
          const opacity =
            route.pool === "DRC hydroxide"
              ? progress > 0
                ? 0.9
                : 0
              : route.pool === "Indonesian MHP"
                ? state.indonesianOpacity * 0.82
                : state.recycledOpacity * 0.82;
          if (opacity === 0) return null;
          const style = poolStyles[route.pool] ?? {
            color: "var(--demo-pool-shared)",
          };
          return (
            <Polyline
              key={`${route.pool}-${index}`}
              positions={[
                [from.lat, from.lon],
                [
                  from.lat + (to.lat - from.lat) * progress,
                  from.lon + (to.lon - from.lon) * progress,
                ],
              ]}
              pathOptions={{
                color: style.color,
                weight: leg.mode === "sea" ? 2 : 3,
                opacity,
                dashArray: style.dashArray,
              }}
            />
          );
        }),
      )}
      {state.pulseNodes.map((nodeId) => {
        const node = nodesById.get(nodeId);
        if (!node) return null;
        return (
          <Fragment key={`pulse-${state.signalIndex}-${nodeId}`}>
            <CircleMarker
              interactive={false}
              center={[node.lat, node.lon]}
              radius={18}
              ref={(layer) => {
                layer?.getElement()?.classList.add("demo-pulse");
              }}
              eventHandlers={{
                add: (event) => {
                  event.target.getElement()?.classList.add("demo-pulse");
                },
              }}
              pathOptions={{
                color: "var(--brand-lift)",
                weight: 1.5,
                fillColor: "var(--brand-lift)",
                fillOpacity: 0.08,
                className: "demo-pulse",
              }}
            />
            <CircleMarker
              interactive={false}
              center={[node.lat, node.lon]}
              radius={11}
              ref={(layer) => {
                layer?.getElement()?.classList.add("demo-pulse-core");
              }}
              eventHandlers={{
                add: (event) => {
                  event.target.getElement()?.classList.add("demo-pulse-core");
                },
              }}
              pathOptions={{
                color: "var(--brand-lift)",
                weight: 2,
                fillColor: "var(--brand-lift)",
                fillOpacity: 0.24,
                className: "demo-pulse-core",
              }}
            />
          </Fragment>
        );
      })}
      {demoGeography.nodes
        .filter((node) => chainStages.indexOf(node.stage) < state.stages)
        .map((node) => {
          const multi = node.pools.length > 1;
          const style = multi
            ? { color: "var(--demo-pool-shared)", dashArray: "3 3" }
            : (poolStyles[node.pools[0] ?? ""] ?? { color: "var(--demo-pool-shared)" });
          const isPermanent = labelledNodes.includes(node.id);
          const isPulsing = state.pulseNodes.includes(node.id);
          return (
            <CircleMarker
              key={node.id}
              center={[node.lat, node.lon]}
              radius={isPulsing ? 7 : 6}
              ref={(layer) => {
                layer?.getElement()?.classList.add("demo-node");
              }}
              eventHandlers={{
                add: (event) => {
                  event.target.getElement()?.classList.add("demo-node");
                },
              }}
              pathOptions={{
                fillColor: isPulsing ? "var(--brand-lift)" : "var(--brand-ink)",
                fillOpacity: 1,
                color: style.color,
                weight: 2,
                dashArray: style.dashArray,
                className: "demo-node",
              }}
            >
              <Tooltip
                className="demo-map-label"
                permanent={isPermanent}
                direction={node.id === "huayou" ? "left" : "right"}
                offset={node.id === "durban" ? [0, 18] : [0, 0]}
              >
                {isPermanent ? (shortLabels[node.id] ?? node.label) : node.label}
              </Tooltip>
            </CircleMarker>
          );
        })}
    </MapContainer>
  );
}
