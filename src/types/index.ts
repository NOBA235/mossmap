export interface Observation {
  id: string;
  image_url: string | null;
  lat: number;
  lng: number;
  species_common: string;
  species_scientific: string;
  confidence: number;
  stress_score: number; // 0-100, higher = more stress (we invert for health)
  health_score: number; // 100 - stress_score
  moisture_stress: number;
  pollution_indicators: number;
  canopy_estimate: number;
  explanation: string;
  ecological_role: string;
  oregon_relevance: string;
  micro_actions: string[];
  why_matters: string;
  timestamp: string;
  nickname?: string | null;
  notes?: string | null;
}

export interface AnalysisResult {
  species_common: string;
  species_scientific: string;
  confidence: number;
  stress_score: number;
  moisture_stress: number;
  pollution_indicators: number;
  canopy_estimate: number;
  explanation: string;
  ecological_role: string;
  oregon_relevance: string;
  micro_actions: string[];
  why_matters: string;
  habitat: string;
}

export interface MapFilter {
  timeRange: "24h" | "7d" | "30d" | "all";
}
