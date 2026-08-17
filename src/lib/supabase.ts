import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Observation } from "@/types";
import { SAMPLE_OBSERVATIONS } from "@/data/sample-observations";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let supabase: SupabaseClient | null = null;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

export function getSupabase() {
  return supabase;
}

export function isSupabaseConfigured() {
  return Boolean(supabase);
}

// In-memory store for demo when Supabase is not configured
const memoryStore: Observation[] = [...SAMPLE_OBSERVATIONS];

export async function fetchObservations(filter: {
  timeRange?: "24h" | "7d" | "30d" | "all";
} = {}): Promise<Observation[]> {
  if (supabase) {
    let query = supabase
      .from("observations")
      .select("*")
      .order("timestamp", { ascending: false });

    if (filter.timeRange && filter.timeRange !== "all") {
      const now = Date.now();
      const ms =
        filter.timeRange === "24h"
          ? 24 * 60 * 60 * 1000
          : filter.timeRange === "7d"
            ? 7 * 24 * 60 * 60 * 1000
            : 30 * 24 * 60 * 60 * 1000;
      const cutoff = new Date(now - ms).toISOString();
      query = query.gte("timestamp", cutoff);
    }

    const { data, error } = await query;
    if (error) {
      console.error("Supabase fetch error:", error);
      return filterMemory(filter);
    }
    return (data as Observation[]) ?? [];
  }

  return filterMemory(filter);
}

function filterMemory(filter: { timeRange?: "24h" | "7d" | "30d" | "all" }) {
  if (!filter.timeRange || filter.timeRange === "all") return [...memoryStore];
  const now = Date.now();
  const ms =
    filter.timeRange === "24h"
      ? 24 * 60 * 60 * 1000
      : filter.timeRange === "7d"
        ? 7 * 24 * 60 * 60 * 1000
        : 30 * 24 * 60 * 60 * 1000;
  const cutoff = now - ms;
  return memoryStore.filter((o) => new Date(o.timestamp).getTime() >= cutoff);
}

export async function saveObservation(
  obs: Omit<Observation, "id" | "timestamp"> & { id?: string; timestamp?: string }
): Promise<Observation> {
  const full: Observation = {
    id: obs.id ?? crypto.randomUUID(),
    timestamp: obs.timestamp ?? new Date().toISOString(),
    image_url: obs.image_url ?? null,
    lat: obs.lat,
    lng: obs.lng,
    species_common: obs.species_common,
    species_scientific: obs.species_scientific,
    confidence: obs.confidence,
    stress_score: obs.stress_score,
    health_score: obs.health_score ?? 100 - obs.stress_score,
    moisture_stress: obs.moisture_stress,
    pollution_indicators: obs.pollution_indicators,
    canopy_estimate: obs.canopy_estimate,
    explanation: obs.explanation,
    ecological_role: obs.ecological_role,
    oregon_relevance: obs.oregon_relevance,
    micro_actions: obs.micro_actions,
    why_matters: obs.why_matters,
    nickname: obs.nickname ?? null,
    notes: obs.notes ?? null,
  };

  if (supabase) {
    const { data, error } = await supabase
      .from("observations")
      .insert(full)
      .select()
      .single();
    if (error) {
      console.error("Supabase insert error:", error);
      // fall through to memory
    } else if (data) {
      return data as Observation;
    }
  }

  memoryStore.unshift(full);
  return full;
}
