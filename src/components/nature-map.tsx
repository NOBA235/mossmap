"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Observation } from "@/types";
import { formatDate, getHealthColor } from "@/lib/utils";

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
}

interface NatureMapProps {
  observations: Observation[];
  center?: [number, number];
  zoom?: number;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
  interactive?: boolean;
}

export function NatureMap({
  observations,
  center = [45.5152, -122.6784], // Portland default
  zoom = 11,
  selectedId,
  onSelect,
  className = "h-[420px] w-full rounded-2xl",
  interactive = true,
}: NatureMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Fix Leaflet default marker icons only in the browser
    void import("leaflet").then((L) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
    });
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={`${className} animate-pulse bg-emerald-950/50 border border-emerald-800/40`}
        aria-hidden
      />
    );
  }

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={interactive}
        dragging={interactive}
        className="h-full w-full rounded-2xl z-0"
        style={{ background: "#0a1f14" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> · <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <Recenter lat={center[0]} lng={center[1]} />

        {observations.map((obs) => {
          const health = obs.health_score ?? 100 - obs.stress_score;
          const color =
            health >= 75
              ? "#10b981"
              : health >= 50
                ? "#84cc16"
                : health >= 30
                  ? "#f59e0b"
                  : "#f43f5e";
          const isSelected = selectedId === obs.id;

          return (
            <CircleMarker
              key={obs.id}
              center={[obs.lat, obs.lng]}
              radius={isSelected ? 12 : 8}
              pathOptions={{
                color: isSelected ? "#fff" : color,
                fillColor: color,
                fillOpacity: 0.75,
                weight: isSelected ? 3 : 1.5,
              }}
              eventHandlers={{
                click: () => onSelect?.(obs.id),
              }}
            >
              <Popup>
                <div className="min-w-[180px] space-y-1 text-sm">
                  <p className="font-semibold text-gray-900">
                    {obs.species_common}
                  </p>
                  <p className="text-xs italic text-gray-600">
                    {obs.species_scientific}
                  </p>
                  <p className={`font-medium ${getHealthColor(health)}`}>
                    Health {health} · Stress {obs.stress_score}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDate(obs.timestamp)}
                  </p>
                  {obs.nickname && (
                    <p className="text-xs text-gray-500">by {obs.nickname}</p>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
