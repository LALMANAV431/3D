import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { submitProcessingJob } from "@/lib/supersplat/processor";
import { apiError, zodToFieldErrors } from "@/lib/api/responses";
import { APP_URL } from "@/lib/constants";

export const runtime = "nodejs";

const schema = z.object({
  tourId: z.string().uuid(),
  sourceUrl: z.string().url(),
  quality: z.enum(["low", "medium", "high"]).optional(),
});

/**
 * POST /api/process — kick off a SuperSplat processing job for an existing tour.
 * The job's webhook callback will hit /api/webhooks/supersplat when done.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Invalid JSON", 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return apiError("Validation failed", 422, zodToFieldErrors(parsed.error));
  }

  let supabase: ReturnType<typeof createClient>;
  try {
    supabase = createClient();
  } catch {
    return apiError("Backend not configured", 500);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return apiError("Unauthorized", 401);

  // Confirm user owns the tour (RLS will already enforce, but we surface a
  // friendly error).
  const { data: tour, error: tourErr } = await supabase
    .from("tours")
    .select("id, user_id, status")
    .eq("id", parsed.data.tourId)
    .single();

  if (tourErr || !tour) return apiError("Tour not found", 404);
  if (tour.user_id !== user.id) return apiError("Forbidden", 403);

  try {
    const job = await submitProcessingJob({
      tourId: parsed.data.tourId,
      sourceUrl: parsed.data.sourceUrl,
      quality: parsed.data.quality ?? "medium",
      webhookUrl: `${APP_URL}/api/webhooks/supersplat`,
    });

    await supabase
      .from("tours")
      .update({
        status: "processing",
        processing_progress: 0,
        metadata: { job_id: job.jobId },
      })
      .eq("id", parsed.data.tourId);

    return NextResponse.json({ job });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    await supabase
      .from("tours")
      .update({ status: "error", error_message: message })
      .eq("id", parsed.data.tourId);
    return apiError("Failed to submit job", 502, message);
  }
}
