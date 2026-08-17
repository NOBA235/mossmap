import { NextRequest, NextResponse } from "next/server";
import { analyzeImage } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const image = form.get("image") as File | null;

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await image.arrayBuffer());
    const base64 = buffer.toString("base64");
    const mimeType = image.type || "image/jpeg";

    const lat = form.get("lat") ? parseFloat(String(form.get("lat"))) : null;
    const lng = form.get("lng") ? parseFloat(String(form.get("lng"))) : null;

    const analysis = await analyzeImage(base64, mimeType);

    return NextResponse.json({
      ...analysis,
      lat: lat && !Number.isNaN(lat) ? lat : 45.5152,
      lng: lng && !Number.isNaN(lng) ? lng : -122.6784,
      health_score: 100 - analysis.stress_score,
    });
  } catch (err) {
    console.error("Analyze API error:", err);
    return NextResponse.json(
      { error: "Failed to analyze image. Please try again." },
      { status: 500 }
    );
  }
}
