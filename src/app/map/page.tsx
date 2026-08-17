"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { Observation } from "@/types";
import { MapFilters } from "@/components/map-filters";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, getHealthColor, getHealthLabel } from "@/lib/utils";
import { Loader2 } from "lucide-react";

// Leaflet must never load on the server
const NatureMap = dynamic(
  () => import("@/components/nature-map").then((m) => m.NatureMap),
  { ssr: false }
);

export default function MapPage() {
  const [observations, setObservations] = useState<Observation[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d" | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [center, setCenter] = useState<[number, number]>([45.5152, -122.6784]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/observations?timeRange=${timeRange}`);
      const data = await res.json();
      setObservations(data.observations ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    // Try user location for map center
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCenter([pos.coords.latitude, pos.coords.longitude]),
        () => {},
        { timeout: 5000 }
      );
    }
  }, []);

  const selected = observations.find((o) => o.id === selectedId);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-emerald-50">Nature Health Map</h1>
        <p className="text-sm text-emerald-200/70">
          Aggregated moss & lichen observations across Oregon / PNW
        </p>
      </div>

      <MapFilters value={timeRange} onChange={setTimeRange} />

      {loading ? (
        <div className="flex h-[420px] items-center justify-center rounded-2xl border border-emerald-800/40 bg-emerald-950/30">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        </div>
      ) : (
        <NatureMap
          observations={observations}
          center={center}
          zoom={11}
          selectedId={selectedId}
          onSelect={setSelectedId}
          className="h-[420px] w-full rounded-2xl border border-emerald-800/40 overflow-hidden"
        />
      )}

      <p className="text-center text-xs text-emerald-400/60">
        {observations.length} observation{observations.length !== 1 ? "s" : ""}{" "}
        shown · color = health score
      </p>

      {selected && (
        <Card>
          <CardContent className="pt-5 space-y-2 text-sm">
            <p className="font-semibold text-emerald-50">
              {selected.species_common}
            </p>
            <p className="italic text-emerald-300/70">
              {selected.species_scientific}
            </p>
            <p className={getHealthColor(selected.health_score)}>
              Health {selected.health_score} ·{" "}
              {getHealthLabel(selected.health_score)}
            </p>
            <p className="text-emerald-200/80">{selected.explanation}</p>
            <p className="text-xs text-emerald-400/60">
              {formatDate(selected.timestamp)}
              {selected.nickname ? ` · ${selected.nickname}` : ""}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-3 text-xs text-emerald-300/70">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Thriving
          (75+)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-lime-500" /> Moderate
          (50–74)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Stressed
          (30–49)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Critical
          (&lt;30)
        </span>
      </div>
    </div>
  );
}
