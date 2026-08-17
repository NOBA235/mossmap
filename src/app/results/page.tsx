"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ResultsCard } from "@/components/results-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AnalysisResult } from "@/types";
import { Share2, Map, Check, Loader2, User } from "lucide-react";

const NatureMap = dynamic(
  () => import("@/components/nature-map").then((m) => m.NatureMap),
  { ssr: false }
);

interface StoredResult extends AnalysisResult {
  imagePreview?: string;
  lat?: number;
  lng?: number;
  health_score?: number;
}

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<StoredResult | null>(null);
  const [contributing, setContributing] = useState(false);
  const [contributed, setContributed] = useState(false);
  const [nickname, setNickname] = useState("");
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("mossmap:lastResult");
    if (!raw) {
      router.replace("/");
      return;
    }
    try {
      setResult(JSON.parse(raw));
    } catch {
      router.replace("/");
    }
  }, [router]);

  const contribute = async () => {
    if (!result || contributed) return;
    setContributing(true);
    try {
      const res = await fetch("/api/observations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...result,
          lat: result.lat ?? 45.5152,
          lng: result.lng ?? -122.6784,
          image_url: null, // base64 too large; in production upload to storage
          nickname: nickname.trim() || null,
          health_score: result.health_score ?? 100 - result.stress_score,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      setContributed(true);
    } catch (err) {
      console.error(err);
      alert("Could not contribute right now. Your analysis is still available.");
    } finally {
      setContributing(false);
    }
  };

  const share = async () => {
    if (!result) return;
    const text = `I found ${result.species_common} (${result.species_scientific}) on MossMap! Nature Health score: ${result.health_score ?? 100 - result.stress_score}/100. Explore local moss & lichen health:`;
    const url = typeof window !== "undefined" ? window.location.origin : "https://mossmap.vercel.app";

    if (navigator.share) {
      try {
        await navigator.share({ title: "MossMap Observation", text, url });
        return;
      } catch {
        // fall through
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareMsg("Link copied!");
      setTimeout(() => setShareMsg(null), 2000);
    } catch {
      setShareMsg("Could not copy");
    }
  };

  if (!result) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  const lat = result.lat ?? 45.5152;
  const lng = result.lng ?? -122.6784;

  return (
    <div className="space-y-6 pb-8">
      <ResultsCard result={result} imagePreview={result.imagePreview} />

      {/* Mini map */}
      <Card>
        <CardContent className="pt-5 space-y-3">
          <p className="text-sm font-medium text-emerald-100">Your observation location</p>
          <NatureMap
            observations={[
              {
                id: "current",
                image_url: null,
                lat,
                lng,
                species_common: result.species_common,
                species_scientific: result.species_scientific,
                confidence: result.confidence,
                stress_score: result.stress_score,
                health_score: result.health_score ?? 100 - result.stress_score,
                moisture_stress: result.moisture_stress,
                pollution_indicators: result.pollution_indicators,
                canopy_estimate: result.canopy_estimate,
                explanation: result.explanation,
                ecological_role: result.ecological_role,
                oregon_relevance: result.oregon_relevance,
                micro_actions: result.micro_actions,
                why_matters: result.why_matters,
                timestamp: new Date().toISOString(),
              },
            ]}
            center={[lat, lng]}
            zoom={13}
            className="h-48 w-full rounded-xl"
          />
        </CardContent>
      </Card>

      {/* Contribute */}
      <Card>
        <CardContent className="pt-5 space-y-4">
          <p className="font-medium text-emerald-100">Contribute to the map</p>
          <p className="text-sm text-emerald-200/70">
            Anonymized by default. Optional nickname appears on the shared Nature Health map.
          </p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400/60" />
              <input
                type="text"
                placeholder="Nickname (optional)"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={24}
                disabled={contributed}
                className="h-11 w-full rounded-xl border border-emerald-800/50 bg-emerald-950/50 pl-9 pr-3 text-sm text-emerald-50 placeholder:text-emerald-400/40 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                aria-label="Optional nickname"
              />
            </div>
          </div>
          <Button
            className="w-full"
            onClick={contribute}
            disabled={contributing || contributed}
          >
            {contributing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Contributing…
              </>
            ) : contributed ? (
              <>
                <Check className="h-4 w-4" />
                Contributed — thank you!
              </>
            ) : (
              "Contribute observation"
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1" onClick={share}>
          <Share2 className="h-4 w-4" />
          {shareMsg ?? "Share"}
        </Button>
        <Button asChild className="flex-1">
          <Link href="/map">
            <Map className="h-4 w-4" />
            Open full map
          </Link>
        </Button>
      </div>

      <Button variant="ghost" className="w-full" asChild>
        <Link href="/">Scan another</Link>
      </Button>
    </div>
  );
}
