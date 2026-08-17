import { NextRequest, NextResponse } from "next/server";
import { fetchObservations, saveObservation } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const timeRange = (searchParams.get("timeRange") as "24h" | "7d" | "30d" | "all") || "all";

  try {
    const data = await fetchObservations({ timeRange });
    return NextResponse.json({ observations: data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch observations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const required = [
      "lat",
      "lng",
      "species_common",
      "species_scientific",
      "confidence",
      "stress_score",
    ];
    for (const key of required) {
      if (body[key] === undefined || body[key] === null) {
        return NextResponse.json({ error: `Missing field: ${key}` }, { status: 400 });
      }
    }

    const saved = await saveObservation({
      image_url: body.image_url ?? null,
      lat: Number(body.lat),
      lng: Number(body.lng),
      species_common: body.species_common,
      species_scientific: body.species_scientific,
      confidence: Number(body.confidence),
      stress_score: Number(body.stress_score),
      health_score: body.health_score ?? 100 - Number(body.stress_score),
      moisture_stress: Number(body.moisture_stress ?? 50),
      pollution_indicators: Number(body.pollution_indicators ?? 50),
      canopy_estimate: Number(body.canopy_estimate ?? 50),
      explanation: body.explanation ?? "",
      ecological_role: body.ecological_role ?? "",
      oregon_relevance: body.oregon_relevance ?? "",
      micro_actions: body.micro_actions ?? [],
      why_matters: body.why_matters ?? "",
      nickname: body.nickname ?? null,
      notes: body.notes ?? null,
    });

    return NextResponse.json({ observation: saved });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to save observation" }, { status: 500 });
  }
}
