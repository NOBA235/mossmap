"use client";

import { AnalysisResult } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getHealthBg, getHealthColor, getHealthLabel } from "@/lib/utils";
import { Leaf, Droplets, Wind, TreePine, Lightbulb, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultsCardProps {
  result: AnalysisResult;
  imagePreview?: string | null;
}

export function ResultsCard({ result, imagePreview }: ResultsCardProps) {
  const health = 100 - result.stress_score;

  return (
    <div className="space-y-4">
      {/* Hero ID */}
      <Card className="overflow-hidden">
        {imagePreview && (
          <div className="relative h-48 w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt={`Photo of ${result.species_common}`}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4">
              <p className="text-xs uppercase tracking-wider text-emerald-300/80">
                Identified species
              </p>
              <h2 className="text-xl font-bold text-white">{result.species_common}</h2>
              <p className="text-sm italic text-emerald-200/80">
                {result.species_scientific}
              </p>
            </div>
          </div>
        )}
        <CardContent className={cn("space-y-4", !imagePreview && "pt-5")}>
          {!imagePreview && (
            <>
              <h2 className="text-xl font-bold">{result.species_common}</h2>
              <p className="text-sm italic text-emerald-200/80">
                {result.species_scientific}
              </p>
            </>
          )}

          <div className="flex items-center justify-between text-sm">
            <span className="text-emerald-300/70">Confidence</span>
            <span className="font-medium">{Math.round(result.confidence * 100)}%</span>
          </div>
          <Progress value={result.confidence * 100} />
        </CardContent>
      </Card>

      {/* Nature Health Score */}
      <Card className={cn("border", getHealthBg(health))}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Heart className={cn("h-5 w-5", getHealthColor(health))} />
            Nature Health Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3">
            <span className={cn("text-4xl font-bold tabular-nums", getHealthColor(health))}>
              {health}
            </span>
            <span className="mb-1 text-sm text-emerald-200/70">/ 100 · {getHealthLabel(health)}</span>
          </div>
          <p className="mt-2 text-sm text-emerald-100/80">{result.explanation}</p>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-black/20 p-2">
              <Droplets className="mx-auto mb-1 h-4 w-4 text-sky-400" />
              <p className="font-semibold">{result.moisture_stress}</p>
              <p className="text-emerald-300/60">Moisture stress</p>
            </div>
            <div className="rounded-xl bg-black/20 p-2">
              <Wind className="mx-auto mb-1 h-4 w-4 text-amber-400" />
              <p className="font-semibold">{result.pollution_indicators}</p>
              <p className="text-emerald-300/60">Pollution</p>
            </div>
            <div className="rounded-xl bg-black/20 p-2">
              <TreePine className="mx-auto mb-1 h-4 w-4 text-emerald-400" />
              <p className="font-semibold">{result.canopy_estimate}</p>
              <p className="text-emerald-300/60">Canopy</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ecological context */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Leaf className="h-5 w-5 text-emerald-400" />
            Ecological Role
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-emerald-100/85">
          <p>{result.ecological_role}</p>
          <p>
            <span className="font-medium text-emerald-200">Oregon relevance: </span>
            {result.oregon_relevance}
          </p>
          {result.habitat && (
            <p>
              <span className="font-medium text-emerald-200">Habitat: </span>
              {result.habitat}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Why it matters */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Lightbulb className="h-5 w-5 text-amber-400" />
            Why this matters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-emerald-100/85">{result.why_matters}</p>
          {result.micro_actions?.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {result.micro_actions.map((action, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-emerald-200/90"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  {action}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
