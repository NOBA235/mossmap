import { GoogleGenerativeAI } from "@google/generative-ai";
import { AnalysisResult } from "@/types";

const SYSTEM_PROMPT = `You are an expert bryologist and lichenologist specializing in Pacific Northwest (Oregon, Washington, British Columbia) mosses, liverworts, and lichens, plus common understory plants.

When given a photo of a plant, moss, or lichen:

1. Identify the most likely species (common + scientific name). Prefer PNW-relevant taxa.
2. Provide a confidence score between 0 and 1.
3. Estimate environmental stress indicators visible in the image:
   - Moisture stress (0-100): dryness, browning, shriveling
   - Pollution indicators (0-100): bleaching, unusual colors, damage patterns, soot
   - Canopy / light estimate (0-100): how open or closed the canopy appears from context
4. Compute an overall stress_score (0-100) as a weighted average emphasizing moisture and pollution.
5. Give a short ecological role, Oregon/PNW relevance, habitat note, and 2-4 micro-actions a citizen can take.
6. Explain "why this matters" for biodiversity / air quality / climate resilience in 1-2 sentences.

Respond ONLY with valid JSON matching this exact schema (no markdown, no extra text):

{
  "species_common": "string",
  "species_scientific": "string",
  "confidence": number,
  "stress_score": number,
  "moisture_stress": number,
  "pollution_indicators": number,
  "canopy_estimate": number,
  "explanation": "string",
  "ecological_role": "string",
  "oregon_relevance": "string",
  "habitat": "string",
  "micro_actions": ["string"],
  "why_matters": "string"
}

If the image is clearly not a moss/lichen/understory plant, still try a best-effort identification of any plant present and note low confidence. Always return the JSON.`;

// Fallback analysis for demo when no API key is present
function getMockAnalysis(): AnalysisResult {
  const mocks: AnalysisResult[] = [
    {
      species_common: "Oregon Beaked Moss",
      species_scientific: "Kindbergia oregana",
      confidence: 0.89,
      stress_score: 24,
      moisture_stress: 18,
      pollution_indicators: 22,
      canopy_estimate: 72,
      explanation:
        "Dense, vibrant green mats with little browning suggest healthy moisture levels and relatively clean air.",
      ecological_role:
        "Forms extensive ground cover that retains soil moisture, prevents erosion, and shelters microfauna.",
      oregon_relevance:
        "One of the most common mosses in western Oregon forests, parks, and even urban tree bases.",
      habitat: "Moist forest floors, rotting logs, and shaded urban greenspaces across the Willamette Valley and Coast Range.",
      micro_actions: [
        "Leave the moss patch undisturbed",
        "Avoid herbicides and heavy foot traffic nearby",
        "Share this observation with local nature groups",
      ],
      why_matters:
        "Mosses like Kindbergia act as living sponges and bioindicators—healthy populations signal good local humidity and lower air pollution.",
    },
    {
      species_common: "Lungwort Lichen",
      species_scientific: "Lobaria pulmonaria",
      confidence: 0.84,
      stress_score: 48,
      moisture_stress: 42,
      pollution_indicators: 58,
      canopy_estimate: 38,
      explanation:
        "Lobes show some bleaching and reduced size, consistent with moderate nitrogen enrichment and drier microclimate.",
      ecological_role:
        "Nitrogen-fixing cyanolichen that is highly sensitive to air pollution; indicator of old-growth conditions.",
      oregon_relevance:
        "Once widespread in Oregon's older forests; now more restricted due to air quality and habitat loss.",
      habitat: "Bark of mature deciduous and coniferous trees in humid, clean-air forests.",
      micro_actions: [
        "Report this rare lichen to iNaturalist or local rangers",
        "Advocate for reduced emissions and mature tree protection",
        "Do not collect specimens",
      ],
      why_matters:
        "The presence (or absence) of Lobaria is one of the best quick indicators of forest air quality and ecological integrity in the PNW.",
    },
  ];
  return mocks[Math.floor(Math.random() * mocks.length)];
}

export async function analyzeImage(
  imageBase64: string,
  mimeType: string = "image/jpeg"
): Promise<AnalysisResult> {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;

  if (!apiKey) {
    console.warn("No GOOGLE_GEMINI_API_KEY set – returning mock analysis for demo.");
    // Simulate network latency
    await new Promise((r) => setTimeout(r, 1800));
    return getMockAnalysis();
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
      },
    });

    const result = await model.generateContent([
      { text: SYSTEM_PROMPT },
      {
        inlineData: {
          mimeType,
          data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
        },
      },
    ]);

    const text = result.response.text();
    const parsed = JSON.parse(text) as AnalysisResult;

    // Basic validation / clamping
    parsed.confidence = Math.max(0, Math.min(1, parsed.confidence ?? 0.5));
    parsed.stress_score = Math.max(0, Math.min(100, parsed.stress_score ?? 50));
    parsed.moisture_stress = Math.max(0, Math.min(100, parsed.moisture_stress ?? 50));
    parsed.pollution_indicators = Math.max(0, Math.min(100, parsed.pollution_indicators ?? 50));
    parsed.canopy_estimate = Math.max(0, Math.min(100, parsed.canopy_estimate ?? 50));
    if (!Array.isArray(parsed.micro_actions)) parsed.micro_actions = [];

    return parsed;
  } catch (err) {
    console.error("Gemini analysis failed, falling back to mock:", err);
    return getMockAnalysis();
  }
}
