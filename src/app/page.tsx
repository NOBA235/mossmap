"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { CameraCapture } from "@/components/camera-capture";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, MapPin, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const NATURE_FACTS = [
  "Mosses can absorb up to 20× their weight in water.",
  "Many lichens are living air-quality sensors.",
  "Oregon is home to over 700 moss species.",
  "Lungwort lichen only thrives in clean air.",
  "Moss carpets help prevent soil erosion on trails.",
];

export default function HomePage() {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [factIndex, setFactIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleCapture = useCallback((f: File, url: string) => {
    setFile(f);
    setPreview(url);
    setError(null);
  }, []);

  const clear = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setFile(null);
    setError(null);
  };

  const analyze = async () => {
    if (!file || !preview) return;
    setAnalyzing(true);
    setError(null);

    const factInterval = setInterval(() => {
      setFactIndex((i) => (i + 1) % NATURE_FACTS.length);
    }, 2200);

    try {
      const form = new FormData();
      form.append("image", file);

      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 4000,
            maximumAge: 60000,
          })
        );
        form.append("lat", String(pos.coords.latitude));
        form.append("lng", String(pos.coords.longitude));
      } catch {
        // location optional
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Analysis failed");
      }

      const data = await res.json();
      sessionStorage.setItem(
        "mossmap:lastResult",
        JSON.stringify({
          ...data,
          imagePreview: preview,
        })
      );
      router.push("/results");
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Something went wrong. Try another photo.");
      setAnalyzing(false);
    } finally {
      clearInterval(factInterval);
    }
  };

  return (
    <div className="space-y-6">
      <section className="text-center pt-2">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/40 bg-emerald-900/30 px-3 py-1 text-xs text-emerald-300"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Nature + Tech · OregonHacks 2026
        </motion.div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-emerald-50 sm:text-3xl">
          See the health of nature
          <br />
          <span className="text-emerald-400">through moss & lichen</span>
        </h1>
        <p className="mt-2 text-sm text-emerald-200/70 max-w-sm mx-auto">
          Snap a photo. Get species ID, environmental stress score, and contribute to a live Nature Health map.
        </p>
      </section>

      <AnimatePresence mode="wait">
        {!preview ? (
          <motion.div
            key="capture"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <CameraCapture onCapture={handleCapture} disabled={analyzing} />
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="relative overflow-hidden rounded-2xl border border-emerald-700/40 aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Selected moss or lichen photo"
                className="h-full w-full object-cover"
              />
            </div>

            {analyzing ? (
              <Card>
                <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                  <p className="font-medium text-emerald-100">Analyzing your photo…</p>
                  <p className="text-sm text-emerald-300/70 max-w-xs">
                    {NATURE_FACTS[factIndex]}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={clear}>
                  Retake
                </Button>
                <Button className="flex-1" onClick={analyze}>
                  <Leaf className="h-4 w-4" />
                  Identify & Score
                </Button>
              </div>
            )}

            {error && (
              <p className="text-center text-sm text-rose-300" role="alert">
                {error}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {!preview && (
        <Card>
          <CardContent className="space-y-3 pt-5 text-sm text-emerald-200/80">
            <p className="font-medium text-emerald-100">Quick tips for best results</p>
            <ul className="space-y-2">
              <li className="flex gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                Allow location so we can place your observation on the map.
              </li>
              <li className="flex gap-2">
                <Leaf className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                Fill the frame with the moss or lichen in natural light.
              </li>
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
