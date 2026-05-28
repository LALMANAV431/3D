# TourFlow — Architecture

## Components

```
                ┌──────────────────────────────┐
                │   Browser (Next.js client)   │
                │  - Tailwind, Framer Motion   │
                │  - PlayCanvas viewer (WebGL) │
                └──────────────┬───────────────┘
                               │ HTTPS
                ┌──────────────┴───────────────┐
                │  Vercel — Next.js App Router │
                │  - SSR pages, API routes     │
                │  - Edge headers, Rewrites    │
                └──────┬───────────────┬───────┘
                       │               │
       Supabase JS     │               │  signed REST
                       ▼               ▼
              ┌───────────────┐  ┌───────────────────┐
              │  Supabase     │  │  GPU server       │
              │  - Postgres   │  │  (RunPod / Lambda)│
              │  - Auth       │  │  - SuperSplat CLI │
              │  - Storage    │  │  - Webhook back   │
              │  - Realtime   │  └─────────┬─────────┘
              └───────────────┘            │
                                           │ HMAC-signed
                                           ▼
                                ┌──────────────────────┐
                                │ /api/webhooks/super…  │
                                │ → updates tours row   │
                                └──────────────────────┘
```

## Data flow: upload → publish

1. **Client** drops a video into `UploadZone` (`/create`).
2. `POST /api/upload` streams the file to Supabase Storage at
   `{userId}/{uuid}.{ext}` and returns its public URL.
3. The wizard advances to the **Processing** step. In production, the
   client (or an Inngest function) calls `POST /api/process` with
   `{ tourId, sourceUrl }`.
4. `lib/supersplat/processor.ts` POSTs to the GPU server with a webhook
   URL (`/api/webhooks/supersplat`).
5. The GPU server runs SuperSplat, uploads the resulting `.ply` to a
   public bucket, and POSTs status updates to the webhook.
6. The webhook handler verifies the HMAC and updates the tour row to
   `status='ready'`, setting `splat_url` + `thumbnail_url`.
7. Supabase Realtime pushes the change to any subscribed clients
   (`useTour`), which transitions the wizard to **Customize**.
8. The user fills in the form, clicks **Publish**, and we `POST
   /api/tours` to insert the row. Confetti fires.

## Authentication

- Supabase Auth (email + Google) on the client.
- Server-side: `lib/supabase/server.ts` reads the auth cookie via
  `next/headers` to construct an `auth.uid()`-aware client.
- Middleware protects `/dashboard`, `/create`, `/analytics` routes and
  redirects unauthenticated requests to `/login`.

## Database

See [`/supabase/schema.sql`](../supabase/schema.sql).

Highlights:

- `profiles` — extends `auth.users`, holds plan + storage usage.
- `tours` — owned by a profile; status = processing | ready | error.
- `rooms`, `hotspots` — composite parts of a tour.
- `analytics` — append-only event log for views / clicks / shares / leads.
- All tables have **RLS enabled**. Owners get full access; public tours
  (and their rooms / hotspots) are readable by anyone.

## Storage

- Bucket: `tours` (public). Folder convention: `{userId}/{uuid}.{ext}`.
- Insert policy restricts uploads to the authenticated user's own folder.
- Read is public; the app issues signed URLs only for password-protected
  tours.

## API

| Route                                | Method | Purpose                                      |
| ------------------------------------ | ------ | -------------------------------------------- |
| `/api/upload`                        | POST   | Multipart upload to Storage                  |
| `/api/tours`                         | GET    | List the user's tours                        |
| `/api/tours`                         | POST   | Create a tour                                |
| `/api/tours/[id]`                    | GET    | Read a tour                                  |
| `/api/tours/[id]`                    | PATCH  | Update a tour                                |
| `/api/tours/[id]`                    | DELETE | Delete a tour                                |
| `/api/process`                       | POST   | Submit a SuperSplat job                      |
| `/api/webhooks/supersplat`           | POST   | Receive job status (HMAC-verified)           |
| `/api/health`                        | GET    | Liveness probe (edge runtime)                |

All routes use `lib/api/responses.ts` for JSON-shape consistency and
`lib/api/rateLimit.ts` for per-IP rate limiting.

## Frontend rendering strategy

- `(marketing)` → fully static, ISR-friendly.
- `(app)` → server-component layout; per-page server components fetch
  Supabase data with cookies.
- `tour/[id]` → server component for SEO metadata + JSON-LD; the actual
  `PlayCanvasViewer` is `next/dynamic({ ssr: false })`.

## Observability

- **PostHog** for product analytics + funnels.
- **Resend** for transactional email.
- **Inngest** (optional) for background jobs.
- Vercel logs + Supabase logs cover the rest.

## Scaling plan

- Stateless API routes scale horizontally on Vercel.
- Postgres connection pooling via Supabase's PgBouncer.
- GPU jobs run on a separate auto-scaling pool (RunPod serverless or
  Lambda Labs spot instances).
- For multi-region traffic, swap the in-memory rate limiter for
  `@upstash/ratelimit` and put `.ply` assets on Cloudflare R2 + a CDN.
