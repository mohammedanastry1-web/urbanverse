"use client";

import { useMemo, useState } from "react";
import Map, { Marker, Source, Layer, NavigationControl } from "react-map-gl";
import type { HeatmapLayer } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { City, Zone } from "@/types";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

interface CityMapProps {
  city: City;
  zoneHeatmap: { zone: Zone; snapshot: { aqi?: number; population?: number } | null }[];
}

const heatmapLayerStyle: HeatmapLayer = {
  id: "zone-heat",
  type: "heatmap",
  source: "zones",
  paint: {
    "heatmap-weight": ["interpolate", ["linear"], ["get", "intensity"], 0, 0, 1, 1],
    "heatmap-intensity": 1.2,
    "heatmap-radius": 60,
    "heatmap-opacity": 0.65,
    "heatmap-color": [
      "interpolate",
      ["linear"],
      ["heatmap-density"],
      0,
      "rgba(53,196,201,0)",
      0.3,
      "#1D6B6E",
      0.6,
      "#F2A93B",
      1,
      "#E8564F",
    ],
  },
};

export function CityMap({ city, zoneHeatmap }: CityMapProps) {
  const [showHeatmap, setShowHeatmap] = useState(true);

  const geojson = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: zoneHeatmap.map(({ zone, snapshot }) => ({
        type: "Feature" as const,
        properties: { intensity: (snapshot?.aqi ?? 50) / 300 },
        geometry: { type: "Point" as const, coordinates: [zone.longitude, zone.latitude] },
      })),
    }),
    [zoneHeatmap]
  );

  if (!MAPBOX_TOKEN) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-ink-muted">
        Set NEXT_PUBLIC_MAPBOX_TOKEN to enable the live map.
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      <Map
        mapboxAccessToken={MAPBOX_TOKEN}
        initialViewState={{ longitude: city.longitude, latitude: city.latitude, zoom: 11 }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="top-right" />
        {showHeatmap && (
          <Source id="zones" type="geojson" data={geojson}>
            <Layer {...heatmapLayerStyle} />
          </Source>
        )}
        {zoneHeatmap.map(({ zone }) => (
          <Marker key={zone.id} longitude={zone.longitude} latitude={zone.latitude}>
            <div className="h-2 w-2 rounded-full bg-signal ring-4 ring-signal/20" title={zone.name} />
          </Marker>
        ))}
      </Map>
      <button
        onClick={() => setShowHeatmap((v) => !v)}
        className="absolute bottom-3 left-3 rounded-md bg-void-panel/90 border border-void-border px-3 py-1.5 text-xs text-ink-muted hover:text-ink"
      >
        {showHeatmap ? "Hide heatmap" : "Show heatmap"}
      </button>
    </div>
  );
}
