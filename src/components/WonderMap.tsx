"use client";

import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";

const GEO_URL = "/data/countries-110m.json";

type Props = {
  coordinates: [number, number] | null;
  label: string;
};

export default function WonderMap({ coordinates, label }: Props) {
  return (
    <div className="overflow-hidden rounded border border-border-gold bg-parchment-panel">
      <ComposableMap
        projection="geoEqualEarth"
        projectionConfig={{ scale: 140 }}
        style={{ width: "100%", height: "auto" }}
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
            <circle r={10} fill="#8b6635" fillOpacity={0.25} />
            <circle r={4.5} fill="#8b6635" stroke="#fbf7ec" strokeWidth={1.5} />
          </Marker>
        )}
      </ComposableMap>
      <p className="border-t border-border-gold px-3 py-2 text-center text-xs text-brown-soft">
        {coordinates ? `📍 ${label}` : "地點資料尚未補齊"}
      </p>
    </div>
  );
}
