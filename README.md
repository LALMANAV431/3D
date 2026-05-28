# TourFlow

> Premium SaaS for creating photorealistic 3D virtual tours of real-estate
> properties — powered by Gaussian Splatting (SuperSplat) and PlayCanvas.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3FCF8E?logo=supabase)](https://supabase.com)

---

## Highlights

- **Video → 3D in minutes** via [SuperSplat](https://github.com/playcanvas/supersplat)
- **PlayCanvas viewer** with orbit/zoom/fullscreen/VR/quality controls
- **4-step wizard** for upload → process → customize → publish
- **Realtime processing status** via Supabase Realtime
- **Public, private, or password-protected** sharing with embed iframes
- **Built-in analytics** (views, devices, time-per-room, geography)
- **RLS-secured** Postgres schema with auto-profile triggers
- **HMAC-verified webhooks** from the GPU processing service
- **PWA-ready**, full SEO suite (sitemap, robots, JSON-LD, OpenGraph)
- **Multi-agent build workflow** (MetaGPT, CrewAI, OpenHands, Aider, AG2)

## Tech stack

| Layer        | Choice                                                      |
| ------------ | ----------------------------------------------------------- |
| Framework    | Next.js 14 (App Router) + TypeScript (strict)               |
| Styling      | Tailwind CSS, Framer Motion, Lucide                         |
| Forms        | React Hook Form + Zod                                       |
| Data         | Supabase (Postgres, Auth, Storage, Realtime)                |
| 3D           | PlayCanvas + SuperSplat (`.ply` Gaussian Splats)            |
| Charts       | Recharts                                                    |
| Hosting      | Vercel (frontend + API), RunPod (GPU processing)            |
| Analytics    | PostHog                                                     |
| Email        | Resend                                                      |

## Project structure

```
.
├── app/
│   ├── (marketing)/           # Public marketing pages (Navbar+Footer)
│   │   ├── page.tsx           # Landing
│   │   └── pricing/
│   ├── (app)/                 # Authenticated dashboard (Sidebar+Topbar)
│   │   ├── dashboard/
│   │   ├── create/            # 4-step wizard
│   │   └── analytics/[tourId]/
│   ├── tour/[id]/             # Public 3D viewer (full-screen)
│   ├── api/
│   │   ├── upload/
│   │   ├── tours/             # CRUD + [id]/route
│   │   ├── process/
│   │   ├── webhooks/supersplat/
│   │   └── health/
│   ├── layout.tsx             # Root metadata + JSON-LD
│   ├── sitemap.ts
│   ├── robots.ts
│   ├── manifest.ts
│   └── not-found.tsx
├── components/
│   ├── ui/                    # GradientButton, Card, Badge
│   ├── shared/                # Navbar, Footer, Logo, LoadingSpinner
│   ├── marketing/             # Hero, Features, Pricing, Testimonials, CTA
│   ├── dashboard/             # StatsCards, TourGrid, UploadZone, Sidebar, Topbar
│   ├── create/                # WizardStepper, Step{Upload,Processing,Customize,Preview}
│   ├── 3d/                    # PlayCanvasViewer, Minimap, RoomList
│   └── analytics/             # ViewsChart, DeviceChart, RoomsHeatBar
├── lib/
│   ├── supabase/              # client.ts, server.ts, queries.ts
│   ├── supersplat/processor.ts
│   ├── api/                   # responses.ts, rateLimit.ts
│   ├── utils.ts
│   └── constants.ts
├── hooks/                     # useAuth, useUpload, useTour
├── supabase/schema.sql
├── types/index.ts
├── agents/                    # MetaGPT, CrewAI, OpenHands, Aider, AG2 configs
└── docs/                      # PRD, architecture, design-system, api-spec
```

## Getting started

```bash
# 1. Install
npm install

# 2. Environment
cp .env.example .env.local
# Fill NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
#      SUPABASE_SERVICE_ROLE_KEY, SUPERSPLAT_WEBHOOK_SECRET, etc.

# 3. Database
# In Supabase SQL editor, paste the contents of supabase/schema.sql.
# Then create a public Storage bucket named `tours` (or whatever you set in
# NEXT_PUBLIC_STORAGE_BUCKET).

# 4. Run
npm run dev          # http://localhost:3000

# Quality gates
npm run lint
npm run type-check
npm run build
```

The app runs out of the box even **without Supabase configured** — every
authenticated page falls back to a small demo dataset so you can preview
the UI immediately.

## Deployment (Vercel)

1. Push the repo to GitHub.
2. Import the project on Vercel and select the repo.
3. Set the env vars from `.env.example` in **Project Settings → Environment Variables**.
4. Click *Deploy*. The default `next build` is all that's needed.
5. Add a custom domain (e.g. `tourflow.app`) and Vercel will provision SSL.

> The `/api/upload` route runs on the Node.js runtime with `maxDuration = 300`
> seconds for large files. For multi-region deployments, swap the in-memory
> rate limiter in `lib/api/rateLimit.ts` for `@upstash/ratelimit` or Vercel KV.

## GPU processing

Spin up a GPU server with a small REST endpoint that:

1. Accepts `POST /jobs` with `{ tour_id, source_url, webhook_url, quality }`.
2. Runs [SuperSplat](https://github.com/playcanvas/supersplat) on the input.
3. Uploads the resulting `.ply` (and optional thumbnail) to a public URL.
4. Calls the webhook with `{ jobId, tourId, status, progress, outputUrl }`,
   signed via `x-supersplat-signature: sha256=<hex>` (HMAC of the raw body
   using `SUPERSPLAT_WEBHOOK_SECRET`).

A reference RunPod template is documented in [`docs/architecture.md`](docs/architecture.md).

## Multi-agent build workflow

The original brief mandates a multi-agent build process — see [`agents/README.md`](agents/README.md).
The agents are **build-time tooling** (planning, coding, QA), not runtime
dependencies. The deployed Next.js app needs none of them.

| Tool       | Purpose                                                    |
| ---------- | ---------------------------------------------------------- |
| MetaGPT    | PRD, architecture docs                                     |
| CrewAI     | Role-based collaboration (UI/UX, Frontend, 3D, SEO, QA)    |
| OpenHands  | Autonomous feature implementation                          |
| Aider      | Terminal-based pair programming                            |
| AG2        | Hard-problem brainstorming                                 |

## License

Source code in this repo is released under the MIT License unless noted
otherwise. Third-party dependencies retain their respective licenses —
notably:

- [SuperSplat](https://github.com/playcanvas/supersplat) — MIT
- [PlayCanvas](https://github.com/playcanvas/playcanvas) — MIT
- [Next.js](https://nextjs.org) — MIT
- [Supabase](https://supabase.com) — Apache-2.0

## Acknowledgements

Built on the shoulders of the open-source giants in the table above —
huge thanks to the PlayCanvas, Vercel, and Supabase teams.
