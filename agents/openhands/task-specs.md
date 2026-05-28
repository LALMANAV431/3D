# OpenHands Task Specs

OpenHands is the autonomous coding agent. Paste these prompts into the
OpenHands UI (default `http://localhost:3001`) one at a time.

## 1. Authentication flow

> Implement the complete authentication flow for TourFlow using Supabase
> Auth (email + Google OAuth). Add a sign-in page at `/login`, a sign-up
> page at `/signup`, an OAuth callback at `/auth/callback`, and a Next.js
> middleware that protects every route under `/dashboard`, `/create`, and
> `/analytics`. Use the existing `lib/supabase` clients.

## 2. Tour creator wizard

> Build the 4-step Tour Creator wizard at `/create` with steps:
> Upload, Processing, Customize, Preview. Use Framer Motion for step
> transitions. Reuse `components/dashboard/UploadZone.tsx` and dynamic
> import `components/3d/PlayCanvasViewer.tsx` (ssr:false). Persist
> in-progress drafts to `localStorage` under the key `tourflow:draft`.

## 3. Hotspot editor

> Add an in-viewer hotspot editor: clicking on the 3D scene opens a
> popover where the user can name a hotspot, pick its type (info, link,
> video, image), and enter metadata. Persist hotspots via `POST
> /api/hotspots` and re-render them on top of the viewer.

## 4. Inngest processing pipeline

> Wire `lib/supersplat/processor.ts` to an Inngest function:
> 1. event `tour/uploaded` → submit job, set tour status `processing`
> 2. event `tour/processed` (from webhook) → set status `ready` and
>    enqueue an email to the owner via Resend.

## 5. White-label theming

> Add a `/dashboard/settings/branding` page where Pro/Agency users can
> upload a logo, set a primary colour, and pick a custom subdomain.
> Apply the chosen colour to the public `/tour/[id]` viewer via CSS
> variables on the page-level `<html>` tag.
