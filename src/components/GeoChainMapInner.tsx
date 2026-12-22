import "leaflet/dist/leaflet.css";
import { Fragment, useEffect, useRef } from "react";
import type { CircleMarker as LCircleMarker, GeoJSON as LGeoJSON } from "leaflet";
import {
  MapContainer,
  GeoJSON,
  Pane,
  CircleMarker,
  Polyline,
  Popup,
  ZoomControl,
  useMap,
} from "react-leaflet";
import { geoMap, geoMatches, POOL_STYLES, MULTI_POOL_STYLE } from "@/data/geoMap";
import type { Signal } from "@/data/caseData";
import { signalTone } from "@/lib/overviewPresentation";
import { countryFeatureStyle, graticuleLines, worldCountriesGeoJson } from "@/lib/worldGeo";

const POPUP_PREVIEW_LIMIT = 5;
const nodesById = new Map(geoMap.nodes.map((n) => [n.id, n]));
const nodeBounds: [number, number][] = geoMap.nodes.map((n) => [n.lat, n.lon]);

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

function MapCameraController({
  selected,
  focus,
}: {
  selected: string | null;
  focus?: { id: string; n: number } | null | undefined;
}) {
  const map = useMap();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      map.fitBounds(nodeBounds, { padding: [28, 28], maxZoom: 2.2, animate: false });
      return;
    }
    if (focus) return;
    const poolNodes = selected
      ? geoMap.nodes.filter((n) => n.pools.includes(selected))
      : geoMap.nodes;
    const bounds = poolNodes.map((n) => [n.lat, n.lon] as [number, number]);
    if (bounds.length === 0) return;
    const reduced = prefersReducedMotion();
    map.flyToBounds(bounds, {
      padding: [44, 44],
      maxZoom: 3.4,
      duration: reduced ? 0 : 0.85,
      animate: !reduced,
    });
  }, [map, selected, focus]);

  useEffect(() => {
    if (!focus) return;
    const target = nodesById.get(focus.id);
    if (!target) return;
    const reduced = prefersReducedMotion();
    map.flyTo([target.lat, target.lon], Math.max(map.getZoom(), 3.2), {
      duration: reduced ? 0 : 0.7,
      animate: !reduced,
    });
  }, [map, focus]);

  return null;
}

export default function GeoChainMapInner({
  selected,
  focus,
  matchedSignals,
  onSelectNode,
}: {
  selected: string | null;
  focus?: { id: string; n: number } | null | undefined;
  matchedSignals: Signal[];
  onSelectNode?: ((stage: string) => void) | undefined;
}) {
  const refs = useRef(new Map<string, LCircleMarker>());
  const geoRef = useRef<LGeoJSON>(null);
  useEffect(() => {
    if (focus) refs.current.get(focus.id)?.openPopup();
  }, [focus]);
  useEffect(() => {
    geoRef.current?.setStyle((geoFeature) => countryFeatureStyle(geoFeature?.id, selected));
  }, [selected]);
  return (
    <MapContainer
      zoomControl={false}
      center={[15, 40]}
      zoom={2}
      minZoom={1.5}
      maxZoom={5}
      zoomSnap={0.25}
      scrollWheelZoom={false}
      dragging
      className="h-[480px] w-full"
    >
      <MapCameraController selected={selected} focus={focus} />
      <Pane name="geo-graticule" style={{ zIndex: 220 }}>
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
      <Pane name="geo-land" style={{ zIndex: 250 }}>
        <GeoJSON
          ref={geoRef}
          data={worldCountriesGeoJson}
          interactive={false}
          style={(geoFeature) => countryFeatureStyle(geoFeature?.id, selected)}
        />
      </Pane>
      <ZoomControl position="bottomright" />
      {geoMap.routes.flatMap((r) =>
        r.legs.map((leg, i) => {
          const a = nodesById.get(leg.from);
          const b = nodesById.get(leg.to);
          if (!a || !b) return null;
          const isActivePool = selected === null || selected === r.pool;
          const opacity = selected === null ? 0.65 : selected === r.pool ? 0.9 : 0.22;
          const style = POOL_STYLES[r.pool] ?? MULTI_POOL_STYLE;
          const positions: [number, number][] = [
            [a.lat, a.lon],
            [b.lat, b.lon],
          ];
          return (
            <Fragment key={`${r.pool}-${i}`}>
              <Polyline
                positions={positions}
                pathOptions={{
                  color: style.color,
                  weight: leg.mode === "sea" ? 1.5 : 2.5,
                  opacity,
                  dashArray: style.dashArray,
                }}
              />
              {isActivePool && (
                <Polyline
                  interactive={false}
                  positions={positions}
                  ref={(layer) => {
                    layer?.getElement()?.classList.add("corridor-flow-line");
                  }}
                  eventHandlers={{
                    add: (event) => {
                      event.target.getElement()?.classList.add("corridor-flow-line");
                    },
                  }}
                  pathOptions={{
                    color: style.color,
                    weight: leg.mode === "sea" ? 2 : 3,
                    opacity: 0.95,
                    dashArray: "6 14",
                    className: "corridor-flow-line",
                  }}
                />
              )}
            </Fragment>
          );
        }),
      )}
      {geoMap.nodes.map((n) => {
        const matches = geoMatches(n, matchedSignals);
        const risk = signalTone(matches) === "red";
        const isActivePool = selected === null || n.pools.includes(selected);
        const multi = n.pools.length > 1;
        const style = multi
          ? MULTI_POOL_STYLE
          : (POOL_STYLES[n.pools[0] ?? ""] ?? MULTI_POOL_STYLE);
        const sortedMatches = [...matches].sort((a, b) => b.date.localeCompare(a.date));
        const preview = sortedMatches.slice(0, POPUP_PREVIEW_LIMIT);
        const hasKeys = matches.some(
          (signal) => signal.geo_node_ids?.length || signal.pool_keys?.length,
        );
        return (
          <Fragment key={n.id}>
            {risk && isActivePool && (
              <CircleMarker
                interactive={false}
                center={[n.lat, n.lon]}
                radius={11}
                ref={(layer) => {
                  layer?.getElement()?.classList.add("corridor-risk-pulse");
                }}
                eventHandlers={{
                  add: (event) => {
                    event.target.getElement()?.classList.add("corridor-risk-pulse");
                  },
                }}
                pathOptions={{
                  color: style.color,
                  fillColor: style.color,
                  fillOpacity: 0.14,
                  weight: 1.5,
                  className: "corridor-risk-pulse",
                }}
              />
            )}
            <CircleMarker
              ref={(m) => {
                if (m) refs.current.set(n.id, m);
                else refs.current.delete(n.id);
              }}
              center={[n.lat, n.lon]}
              radius={6}
              pathOptions={{
                // Fill channel carries risk (lift fill = risk-up present); stroke carries pool.
                fillColor: risk ? "var(--status-yellow)" : "var(--brand-ink)",
                fillOpacity: isActivePool ? 1 : 0.45,
                color: style.color,
                weight: risk ? 2.5 : 2,
                opacity: isActivePool ? 1 : 0.45,
                dashArray: style.dashArray,
              }}
            >
              <Popup>
                <div className="text-foreground">
                  <div className="flex items-baseline justify-between gap-2 pr-4">
                    <strong className="text-sm font-semibold leading-snug text-foreground">
                      {n.label}
                    </strong>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                      {matches.length} signals
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                    {hasKeys
                      ? "Approved geographic keys narrow these matches; stage matching still applies."
                      : `Stage-level (${n.stage}) — not precise signal geolocation.`}
                  </p>
                  {matches.length === 0 ? (
                    <p className="mt-3 text-xs text-muted-foreground">
                      No signals match the selected filters.
                    </p>
                  ) : (
                    <ul className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1">
                      {preview.map((signal) => (
                        <li
                          key={signal.id}
                          className="border-t border-border/70 pt-2 first:border-t-0 first:pt-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <time className="font-mono text-[11px] tabular-nums text-muted-foreground">
                              {signal.date}
                            </time>
                            <span
                              className={
                                signal.direction === "Risk-up"
                                  ? "inline-flex items-center gap-1 font-mono text-[11px] text-lift"
                                  : "inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground"
                              }
                            >
                              <span aria-hidden="true">
                                {signal.direction === "Risk-up" ? "▲" : "▼"}
                              </span>
                              {signal.direction}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs font-medium leading-snug text-foreground">
                            {signal.title}
                          </div>
                          <a
                            href={signal.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open source for ${signal.title} (new tab)`}
                            className="mt-1 inline-block text-[11px] underline underline-offset-2"
                          >
                            Open source
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {matches.length > POPUP_PREVIEW_LIMIT
                        ? `Showing ${POPUP_PREVIEW_LIMIT} of ${matches.length}`
                        : `${matches.length} shown`}
                    </span>
                    {onSelectNode && matches.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onSelectNode(n.stage)}
                        className="cursor-pointer text-xs font-medium text-lift underline underline-offset-4 hover:text-foreground"
                      >
                        {matches.length > POPUP_PREVIEW_LIMIT
                          ? "Open all in Signal Feed"
                          : "Open in Signal Feed"}
                      </button>
                    )}
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          </Fragment>
        );
      })}
    </MapContainer>
  );
}
