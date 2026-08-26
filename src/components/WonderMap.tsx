"use client";

import { useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";

const GEO_URL = "/data/countries-110m.json";
const DEFAULT_CENTER: [number, number] = [10, 20];
const INITIAL_ZOOM = 4;
const MIN_ZOOM = 1;
const MAX_ZOOM = 12;

type Props = {
  coordinates: [number, number] | null;
  label: string;
};

export default function WonderMap({ coordinates, label }: Props) {
  const [zoom, setZoom] = useState(coordinates ? INITIAL_ZOOM : MIN_ZOOM);

  return (
    <div className="overflow-hidden rounded border border-border-gold bg-parchment-panel">
      <div className="relative">
        <ComposableMap
          projection="geoEqualEarth"
          projectionConfig={{ scale: 140 }}
          style={{ width: "100%", height: "auto" }}
        >
          <ZoomableGroup
            center={coordinates ?? DEFAULT_CENTER}
            zoom={zoom}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            onMoveEnd={({ zoom: nextZoom }) => setZoom(nextZoom)}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="#e4d3aa"
                    stroke="#b08d57"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none" },
                      hover: { outline: "none", fill: "#d9bd86" },
                      pressed: { outline: "none" },
                    }}
                  />
                ))
              }
            </Geographies>
            {coordinates && (
              <Marker coordinates={coordinates}>
                <circle r={10 / zoom} fill="#b3261e" fillOpacity={0.2} />
                <circle
                  r={4.5 / zoom}
                  fill="#b3261e"
                  stroke="#fbf7ec"
                  strokeWidth={1.5 / zoom}
                />
              </Marker>
            )}
          </ZoomableGroup>
        </ComposableMap>

        <div className="absolute right-2 top-2 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 1))}
            className="flex h-7 w-7 items-center justify-center rounded border border-border-gold bg-white text-sm font-bold text-brown-soft shadow-sm transition-colors hover:bg-parchment-panel"
            aria-label="放大"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - 1))}
            className="flex h-7 w-7 items-center justify-center rounded border border-border-gold bg-white text-sm font-bold text-brown-soft shadow-sm transition-colors hover:bg-parchment-panel"
            aria-label="縮小"
          >
            −
          </button>
        </div>
      </div>
      <p className="border-t border-border-gold px-3 py-2 text-center text-xs text-brown-soft">
        {coordinates ? `📍 ${label}` : "地點資料尚未補齊"}
      </p>
    </div>
  );
}
