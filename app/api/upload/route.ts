import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { apiError, getClientIp } from "@/lib/api/responses";
import { rateLimit } from "@/lib/api/rateLimit";
import { UPLOAD_LIMITS, STORAGE_BUCKET } from "@/lib/constants";

export const runtime = "nodejs";
// Allow large bodies for video uploads.
export const maxDuration = 300;

const ACCEPTED_PREFIXES = ["video/", "image/"];

export async function POST(req: NextRequest) {
  // Rate limit: 100 uploads / hour / IP
  const ip = getClientIp(req) ?? "anonymous";
  const rl = rateLimit(`upload:${ip}`, 100, 60 * 60 * 1000);
  if (!rl.success) {
    return apiError("Rate limit exceeded. Try again later.", 429);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return apiError("Invalid multipart payload", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return apiError("`file` field is required", 400);
  }

  if (!ACCEPTED_PREFIXES.some((p) => file.type.startsWith(p))) {
    return apiError(`Unsupported MIME type: ${file.type}`, 415);
  }

  if (file.size > UPLOAD_LIMITS.maxBytes) {
    return apiError(
      `File too large (max ${UPLOAD_LIMITS.maxBytes / (1024 * 1024)} MB)`,
      413,
    );
  }

  // Auth — uploads require a logged-in user.
  let supabase: ReturnType<typeof createClient>;
  try {
    supabase = createClient();
  } catch {
    return apiError("Storage backend not configured", 500);
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return apiError("Unauthorized", 401);
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const key = `${user.id}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(key, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return apiError("Upload failed", 500, uploadError.message);
  }

  const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(key);

  return NextResponse.json({
    url: pub.publicUrl,
    key,
    size: file.size,
    type: file.type,
  });
}
