import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "node:crypto";
import { createServiceClient } from "@/lib/supabase/server";
import { apiError, zodToFieldErrors } from "@/lib/api/responses";

export const runtime = "nodejs";

const payloadSchema = z.object({
  jobId: z.string(),
  tourId: z.string().uuid(),
  status: z.enum(["queued", "running", "done", "error"]),
  progress: z.number().int().min(0).max(100).optional(),
  outputUrl: z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  error: z.string().optional(),
});

/**
 * Verify the HMAC signature from the GPU server.
 * Header: `x-supersplat-signature: sha256=<hex>`
 */
function verifySignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.SUPERSPLAT_WEBHOOK_SECRET;
  if (!secret) return false;
  if (!signature) return false;

  const expected =
    "sha256=" +
    crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  // Constant-time comparison
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(signature),
    );
  } catch {
    return false;
  }
}

/**
 * POST /api/webhooks/supersplat
 * Receives status updates from the GPU processing service.
 */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const sig = req.headers.get("x-supersplat-signature");

  // In dev (no secret set) we skip verification, but log a warning.
  if (process.env.SUPERSPLAT_WEBHOOK_SECRET) {
    if (!verifySignature(raw, sig)) {
      return apiError("Invalid signature", 401);
    }
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return apiError("Invalid JSON", 400);
  }

  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("Validation failed", 422, zodToFieldErrors(parsed.error));
  }

  let supabase: ReturnType<typeof createServiceClient>;
  try {
    supabase = createServiceClient();
  } catch {
    return apiError("Backend not configured", 500);
  }

  const update: Record<string, unknown> = {
    processing_progress: parsed.data.progress ?? 0,
  };

  switch (parsed.data.status) {
    case "running":
    case "queued":
      update.status = "processing";
      break;
    case "done":
      update.status = "ready";
      update.processing_progress = 100;
      if (parsed.data.outputUrl) update.splat_url = parsed.data.outputUrl;
      if (parsed.data.thumbnailUrl)
        update.thumbnail_url = parsed.data.thumbnailUrl;
      break;
    case "error":
      update.status = "error";
      update.error_message = parsed.data.error ?? "Processing failed";
      break;
  }

  const { error } = await supabase
    .from("tours")
    .update(update)
    .eq("id", parsed.data.tourId);

  if (error) {
    return apiError("Failed to update tour", 500, error.message);
  }

  return NextResponse.json({ received: true });
}
