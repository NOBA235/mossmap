import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Leaf, Wind, Users, Map, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold text-emerald-50">About MossMap</h1>
        <p className="mt-2 text-sm text-emerald-200/75">
          MossMap turns everyday phones into citizen-science tools for monitoring local ecosystem and air quality through mosses and lichens — nature’s own sensors.
        </p>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Leaf className="h-5 w-5 text-emerald-400" />
            Why mosses & lichens?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-emerald-100/85">
          <p>
            Mosses and lichens are powerful <strong>bioindicators</strong>. They lack true roots and absorb water and nutrients directly from the air and rain. Changes in color, density, and species composition reveal moisture stress, nitrogen deposition, heavy metals, and overall canopy health.
          </p>
          <p>
            In Oregon and the Pacific Northwest — home to hundreds of moss and lichen species — these organisms are especially informative for urban air quality, forest resilience, and climate-driven drying.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Wind className="h-5 w-5 text-sky-400" />
            How the stress score works
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-emerald-100/85 space-y-2">
          <p>
            Our vision model examines visual cues (color, texture, damage patterns, growth form) and combines them with simple environmental context. It estimates:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Moisture stress</li>
            <li>Pollution / nitrogen indicators</li>
            <li>Canopy openness</li>
          </ul>
          <p>
            These are combined into a 0–100 stress score, inverted to a “Nature Health” score for the map. The score is an educational estimate, not a lab measurement — perfect for awareness and for spotting patterns over time.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-5 w-5 text-amber-400" />
            Built for
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-emerald-100/85">
          <ul className="space-y-2">
            <li>• Hikers and outdoor enthusiasts in Oregon & the PNW</li>
            <li>• Students and educators teaching ecology & climate</li>
            <li>• Park rangers and land managers needing rapid local signals</li>
            <li>• Anyone curious about the living sensors around them</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Map className="h-5 w-5 text-emerald-400" />
            Privacy & data
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-emerald-100/85">
          <p>
            Observations are anonymous by default. An optional nickname is the only personal identifier. Images can be stored for the community map; location is used only to place the pin. No accounts or passwords required for the MVP.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-5 w-5 text-lime-400" />
            OregonHacks 2026
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-emerald-100/85">
          <p>
            MossMap was built for the Nature + Tech theme: a polished, mobile-first MVP that demonstrates real AI vision, live mapping, and citizen-science contribution in under five minutes of demo time.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
