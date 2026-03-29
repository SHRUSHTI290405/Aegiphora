"use client";

import { Fragment } from "react";
import { Circle, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import type { GeoHeatPoint } from "@aegiphora/shared";

function colorForIntensity(intensity: number) {
  if (intensity >= 85) return "#fb7185";
  if (intensity >= 65) return "#f97316";
  if (intensity >= 45) return "#19B5C8";
  return "#4FD1E0";
}

export function WorldHeatmapClient({ points }: { points: GeoHeatPoint[] }) {
  return (
    <MapContainer center={[18, 20]} zoom={2} scrollWheelZoom={true} className="h-full w-full" worldCopyJump={true}>
      <TileLayer
        attribution='Tiles &copy; Esri'
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
      />
      {points.map((point) => {
        const color = colorForIntensity(point.intensity);
        const outerRadius = 250000 + point.intensity * 5000;
        const innerRadius = 85000 + point.intensity * 1800;

        return (
          <Fragment key={point.id}>
            <Circle center={[point.lat, point.lng]} radius={outerRadius} pathOptions={{ color, fillColor: color, fillOpacity: 0.12, weight: 0 }} />
            <Circle center={[point.lat, point.lng]} radius={innerRadius} pathOptions={{ color, fillColor: color, fillOpacity: 0.28, weight: 1 }}>
              <Tooltip direction="top" sticky>
                <div className="min-w-[220px]">
                  <p className="font-semibold">{point.label}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em]">Intensity {point.intensity}</p>
                  <p className="mt-2 text-sm">{point.detail}</p>
                </div>
              </Tooltip>
            </Circle>
          </Fragment>
        );
      })}
    </MapContainer>
  );
}
