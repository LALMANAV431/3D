# TourFlow — Product Requirements Document

## 1. Vision

Make professional, photorealistic 3D virtual tours something any real-estate
agent can produce **from a single phone video, in under ten minutes,**
without buying a Matterport rig or hiring a 3D artist.

## 2. Personas

| Persona              | Pain                                                              | Win                                                                       |
| -------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Solo agent (Free)    | Listings sit unviewed; can't justify ₹40k/month for Matterport.   | 3 free tours/month; share a link in WhatsApp.                              |
| Property manager     | Manages 50+ rentals, needs fast turnover.                          | Pro plan: bulk processing, analytics, branding.                           |
| Brokerage / Agency   | Multi-agent team, white-label, lead capture.                       | Agency plan: team seats, custom domain, API.                              |
| Hotel / Hospitality  | Static photos undersell the property.                              | Embed an interactive tour on the booking page.                            |

## 3. Core scope (MVP)

1. Email + Google OAuth auth
2. Drag-drop video / image upload (≤ 500 MB)
3. SuperSplat-based 3D processing on a GPU server
4. PlayCanvas viewer with orbit / zoom / fullscreen / VR / quality
5. Public, private, or password-protected sharing
6. Tour CRUD + a 4-step creation wizard
7. Basic analytics (views, devices, time-per-room, geography)
8. Dashboard with profile + storage usage
9. Responsive, mobile-first, dark-mode-by-default UI
10. Full SEO (sitemap, robots, OpenGraph, JSON-LD)

## 4. Non-goals (MVP)

- Stripe billing & invoicing (deferred to v1.1)
- Real white-label custom domains (deferred to v1.2)
- Native iOS / Android apps
- Server-side rendering of `.ply` (always client-rendered)

## 5. Success metrics

| Metric                       | Target (v1.0) |
| ---------------------------- | ------------- |
| Time from upload → ready URL | ≤ 10 minutes  |
| Lighthouse on `/tour/[id]`   | ≥ 85 mobile   |
| Median TTI on `/dashboard`   | ≤ 1.8 s       |
| Free → Pro conversion        | ≥ 4 % at 30 d |
| Crash-free viewer sessions   | ≥ 99.5 %      |

## 6. User stories

- As an **agent**, I drag a 3-minute walkthrough video onto the dashboard
  and within 10 minutes I get a shareable 3D link.
- As a **buyer**, I open a tour link on my phone and rotate / zoom
  smoothly without installing anything.
- As an **agency owner**, I see analytics for every listing and which
  rooms get the most attention.
- As a **developer**, I call our REST API to embed a tour on a partner
  site.

## 7. Functional requirements

See [`api-spec.md`](api-spec.md) for endpoint contracts and
[`architecture.md`](architecture.md) for the system architecture.

## 8. Non-functional requirements

- **Performance**: viewer ≥ 60 fps on a 2021 mid-range Android.
- **Accessibility**: WCAG 2.1 AA on every non-viewer page.
- **Security**: every Postgres table protected by RLS; all webhooks
  HMAC-verified; service-role key never reaches the browser.
- **Privacy**: analytics opt-out via PostHog; IPs hashed before storage.
- **Reliability**: API SLO 99.9 %; auto-retry on transient errors.

## 9. Pricing

| Plan     | Price     | Tours / mo | Storage | Watermark | API |
| -------- | --------- | ---------- | ------- | --------- | --- |
| Starter  | Free      | 3          | 1 GB    | Yes       | —   |
| Pro      | ₹999/mo   | Unlimited  | 10 GB   | No        | —   |
| Agency   | ₹2,999/mo | Unlimited  | 100 GB  | No        | Yes |

## 10. Risks

| Risk                                        | Mitigation                                                             |
| ------------------------------------------- | ---------------------------------------------------------------------- |
| GPU costs balloon at scale                  | Per-tour caps; queue with Inngest; downgrade to lower quality at limit |
| `.ply` files too large for mobile           | Streaming PLY + LOD; viewer quality toggle                             |
| Browser WebGL availability                  | Graceful fallback overlay in `PlayCanvasViewer`                        |
| SuperSplat upstream changes                 | Pin to a tagged release; smoke-test on every Renovate PR              |
