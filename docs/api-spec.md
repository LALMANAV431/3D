# TourFlow — API Spec

All routes are JSON-only. Authentication is via the Supabase auth cookie
that Next.js automatically sets after sign-in.

Errors share the same shape:

```json
{ "error": "Human readable message", "details": { /* optional */ } }
```

Status codes:

| Code | Meaning                  |
| ---- | ------------------------ |
| 200  | OK                       |
| 201  | Created                  |
| 400  | Bad request              |
| 401  | Unauthorized             |
| 403  | Forbidden                |
| 404  | Not found                |
| 409  | Conflict (e.g. dup slug) |
| 413  | Payload too large        |
| 415  | Unsupported media type   |
| 422  | Validation failed        |
| 429  | Rate limit exceeded      |
| 500  | Server error             |
| 502  | Upstream error           |

## `POST /api/upload`

Multipart upload for video / image files. Auth required.

| Field     | Type   | Notes                                     |
| --------- | ------ | ----------------------------------------- |
| `file`    | File   | ≤ 500 MB, mime starts with `video/` or `image/` |

Response 200:

```json
{ "url": "https://…/tours/<uid>/<uuid>.mp4", "key": "<uid>/<uuid>.mp4", "size": 12345, "type": "video/mp4" }
```

Rate limit: 100 / hour / IP.

## `GET /api/tours`

Returns the current user's tours.

```json
{ "tours": [ { "id": "...", "title": "...", "status": "ready", ... } ] }
```

## `POST /api/tours`

Create a tour.

| Field          | Type   | Notes                              |
| -------------- | ------ | ---------------------------------- |
| `title`        | string | 3–80 chars, required               |
| `description`  | string | ≤ 500 chars, optional              |
| `slug`         | string | optional; auto from title          |
| `splat_url`    | url    | optional                           |
| `visibility`   | enum   | `public` \| `private` \| `password`|
| `password`     | string | required when `visibility=password`|
| `primaryColor` | hex    | `#rrggbb`                          |

Response 201: `{ "tour": { … } }`. 409 on duplicate slug.

## `GET /api/tours/[id]`

Returns a tour. Subject to RLS — only owners (or anyone for public tours)
can read.

## `PATCH /api/tours/[id]`

Partial update of `title`, `description`, `visibility`, `status`.

## `DELETE /api/tours/[id]`

Hard delete (cascades to rooms, hotspots, analytics).

## `POST /api/process`

Queue a SuperSplat processing job.

| Field       | Type | Notes                              |
| ----------- | ---- | ---------------------------------- |
| `tourId`    | uuid | Required                           |
| `sourceUrl` | url  | Required                           |
| `quality`   | enum | `low` \| `medium` \| `high`        |

Sets `tours.status = 'processing'`. Sets `status = 'error'` if the GPU
service rejects the submission.

## `POST /api/webhooks/supersplat`

Called by the GPU server. **HMAC-required**:

```
X-Supersplat-Signature: sha256=<hex>
```

Body:

```json
{
  "jobId": "...",
  "tourId": "<uuid>",
  "status": "queued|running|done|error",
  "progress": 0..100,
  "outputUrl": "https://…/tour.ply",
  "thumbnailUrl": "https://…/thumb.jpg",
  "error": "optional error string"
}
```

The handler updates `tours.status`, `splat_url`, `thumbnail_url`, and
`processing_progress`. Uses a service-role Supabase client so the
update bypasses RLS.

## `GET /api/health`

Edge-runtime liveness probe.

```json
{ "ok": true, "service": "tourflow", "timestamp": "..." }
```
