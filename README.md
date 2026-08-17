# MossMap 🌿

**Nature + Tech citizen-science web app** — photograph mosses & lichens, get AI species ID + environmental stress scores, and contribute to a live Nature Health heatmap for Oregon / the Pacific Northwest.

Built to win **OregonHacks 2026** (Nature + Tech track).

---

## Features (MVP)

1. **Camera / Upload** — mobile-first capture with guidance overlay  
2. **AI Identification + Analysis** — species (common + scientific), confidence, stress breakdown, educational blurbs (Gemini 1.5 Flash; mock fallback when no key)  
3. **Hyper-local Nature Health Map** — Leaflet dark basemap, color-coded observation pins, time filters (24h / 7d / 30d / all)  
4. **One-tap Contribute** — anonymized by default, optional nickname  
5. **Educational layer** — ecological role, Oregon relevance, micro-actions, “why this matters”

---

## Quick Start

```bash
# 1. Install
npm install

# 2. Env (optional but recommended)
cp .env.example .env.local
# Add GOOGLE_GEMINI_API_KEY from https://aistudio.google.com/apikey

# 3. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Without a Gemini key the app returns realistic mock analyses so demos always work.  
> Without Supabase the app uses seeded Oregon observations in memory.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GOOGLE_GEMINI_API_KEY` | No* | Gemini vision for real ID + stress analysis |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Supabase anon key |

\* Highly recommended for the “wow” moment; free tier is sufficient.

### Supabase schema (optional)

```sql
create table observations (
  id uuid primary key default gen_random_uuid(),
  image_url text,
  lat double precision not null,
  lng double precision not null,
  species_common text not null,
  species_scientific text not null,
  confidence real not null,
  stress_score real not null,
  health_score real not null,
  moisture_stress real,
  pollution_indicators real,
  canopy_estimate real,
  explanation text,
  ecological_role text,
  oregon_relevance text,
  micro_actions text[],
  why_matters text,
  nickname text,
  notes text,
  timestamp timestamptz default now()
);

-- RLS: allow anonymous insert + select
alter table observations enable row level security;
create policy "Public read" on observations for select using (true);
create policy "Public insert" on observations for insert with check (true);
```

---

## Architecture

```
src/
  app/
    page.tsx              # Landing + camera/upload
    results/page.tsx      # ID + scores + contribute
    map/page.tsx          # Full interactive map
    about/page.tsx        # Educational context
    api/
      analyze/route.ts    # Vision analysis
      observations/route.ts
  components/
    camera-capture.tsx
    results-card.tsx
    nature-map.tsx
    header.tsx
    ui/                   # Button, Card, Progress…
  lib/
    ai.ts                 # Gemini + mock fallback
    supabase.ts           # Client + in-memory store
    utils.ts
  data/
    sample-observations.ts # Seeded Oregon points
  types/
```

**Stack**: Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Leaflet / React-Leaflet · Google Gemini · Supabase (optional) · Lucide icons

---

## Demo Script (≈ 4 min)

1. **Hook (20 s)**  
   “Mosses and lichens are living air-quality sensors. MossMap lets anyone with a phone read them.”

2. **Capture (40 s)**  
   Open app → camera or upload a moss photo → show guidance overlay → “Identify & Score”.

3. **Results (90 s)**  
   - Species + confidence  
   - Nature Health score with moisture / pollution / canopy breakdown  
   - Ecological role + Oregon relevance  
   - Micro-actions  

4. **Contribute + Map (60 s)**  
   One-tap contribute → open full map → show color-coded pins and time filters → zoom to Portland / Cascades seed data.

5. **Impact close (30 s)**  
   “Students, hikers, and rangers can now monitor hyper-local ecosystem health and contribute to open science — all from a phone, in under a minute.”

---

## Seeded Sample Data

Eight realistic observations across Portland, Salem, Bend, and nearby forests are loaded automatically so the map looks alive even with zero real users.

---

## Future Enhancements (post-hackathon)

- Real image upload to Supabase Storage  
- True heatmap layer (kernel density of health scores)  
- Offline queue + background sync  
- iNaturalist / GBIF cross-check  
- Educator classroom mode & CSV export  
- Push notifications for rare-species alerts  
- Native PWA install + camera shortcuts  

---

## Judging Alignment

| Criterion | How MossMap delivers |
|-----------|----------------------|
| Impact & Problem Fit | Everyday phones → local biodiversity + air/ecosystem monitoring for Oregon users |
| Technical Execution | End-to-end flow, real AI (or polished mock), live map, clean code |
| Usability / Design / A11y | Mobile-first, high-contrast dark nature theme, keyboard & screen-reader friendly |
| Creativity | Moss/lichen bioindicators + hyper-local stress heatmap |
| Presentation | ≤5 min seamless demo script included |

---

## License

MIT — built for OregonHacks 2026. Go make nature visible.
