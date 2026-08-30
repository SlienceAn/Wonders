"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";

const GEO_URL = "/data/countries-110m.json";
const DEFAULT_CENTER: [number, number] = [10, 20];
const ZOOM = 9;

type Props = {
  coordinates: [number, number] | null;
};

export default function WonderMap({ coordinates }: Props) {
  return (
    <div className="overflow-hidden rounded border border-border-gold" style={{ background: "#b7d1d8" }}>
      <div className="relative aspect-[4/3]">
        <ComposableMap
          projection="geoEqualEarth"
          projectionConfig={{ scale: 140 }}
          style={{ width: "100%", height: "100%" }}
        >
          <ZoomableGroup
            center={coordinates ?? DEFAULT_CENTER}
            zoom={coordinates ? ZOOM : 1}
            filterZoomEvent={() => false}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="#a3b686"
                    stroke="#7c8f5f"
                    strokeWidth={0.5}
                    style={{
                      default: { outline: "none" },
                      hover: { outline: "none", fill: "#b6c896" },
                      pressed: { outline: "none" },
                    }}
                  />
                ))
              }
            </Geographies>
            {coordinates && (
              <Marker coordinates={coordinates}>
                <circle r={24 / ZOOM} fill="#b3261e" fillOpacity={0.2} />
                <circle
                  r={11 / ZOOM}
                  fill="#b3261e"
                  stroke="#fbf7ec"
                  strokeWidth={2.5 / ZOOM}
                />
              </Marker>
            )}
          </ZoomableGroup>
        </ComposableMap>
      </div>
    </div>
  );
}
