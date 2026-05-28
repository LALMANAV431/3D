import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { apiError, zodToFieldErrors, getClientIp } from "@/lib/api/responses";
import { rateLimit } from "@/lib/api/rateLimit";
import { slugify } from "@/lib/utils";

export const runtime = "nodejs";

const createTourSchema = z.object({
  title: z.string().min(3).max(80),
  description: z.string().max(500).optional().nullable(),
  slug: z.string().min(1).max(80).optional(),
  splat_url: z.string().url().nullable().optional(),
  visibility: z.enum(["public", "private", "password"]).default("private"),
  password: z.string().min(4).max(128).optional(),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
});

/** GET /api/tours — list current user's tours. */
export async function GET() {
  let supabase: ReturnType<typeof createClient>;
  try {
    supabase = createClient();
  } catch {
    return apiError("Storage backend not configured", 500);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return apiError("Unauthorized", 401);

  const { data, error } = await supabase
    .from("tours")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return apiError("Failed to load tours", 500, error.message);
  return NextResponse.json({ tours: data ?? [] });
}

/** POST /api/tours — create a new tour. */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req) ?? "anonymous";
  const rl = rateLimit(`tours:create:${ip}`, 60, 60 * 60 * 1000);
  if (!rl.success) return apiError("Rate limit exceeded", 429);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Invalid JSON", 400);
  }

  const parsed = createTourSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("Validation failed", 422, zodToFieldErrors(parsed.error));
  }

  let supabase: ReturnType<typeof createClient>;
  try {
    supabase = createClient();
  } catch {
    return apiError("Storage backend not configured", 500);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return apiError("Unauthorized", 401);

  const slug = parsed.data.slug ?? slugify(parsed.data.title);

  const { data, error } = await supabase
    .from("tours")
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      slug,
      splat_url: parsed.data.splat_url ?? "",
      visibility: parsed.data.visibility,
      // password_hash: would be hashed via pgcrypto trigger; omitted here
      metadata: parsed.data.primaryColor
        ? { primaryColor: parsed.data.primaryColor }
        : {},
      status: parsed.data.splat_url ? "ready" : "processing",
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return apiError("Slug already exists — pick a different title", 409);
    }
    return apiError("Could not create tour", 500, error.message);
  }

  return NextResponse.json({ tour: data }, { status: 201 });
}
