import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { apiError, zodToFieldErrors } from "@/lib/api/responses";

export const runtime = "nodejs";

interface RouteContext {
  params: { id: string };
}

const patchSchema = z.object({
  title: z.string().min(3).max(80).optional(),
  description: z.string().max(500).nullable().optional(),
  visibility: z.enum(["public", "private", "password"]).optional(),
  status: z.enum(["processing", "ready", "error"]).optional(),
});

/** GET /api/tours/:id */
export async function GET(_req: NextRequest, { params }: RouteContext) {
  let supabase: ReturnType<typeof createClient>;
  try {
    supabase = createClient();
  } catch {
    return apiError("Storage backend not configured", 500);
  }

  const { data, error } = await supabase
    .from("tours")
    .select("*")
    .eq("id", params.id)
    .single();

  if (error) return apiError("Tour not found", 404);
  return NextResponse.json({ tour: data });
}

/** PATCH /api/tours/:id — update fields (RLS enforces ownership). */
export async function PATCH(req: NextRequest, { params }: RouteContext) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError("Invalid JSON", 400);
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("Validation failed", 422, zodToFieldErrors(parsed.error));
  }

  let supabase: ReturnType<typeof createClient>;
  try {
    supabase = createClient();
  } catch {
    return apiError("Storage backend not configured", 500);
  }

  const { data, error } = await supabase
    .from("tours")
    .update(parsed.data)
    .eq("id", params.id)
    .select("*")
    .single();

  if (error) return apiError("Update failed", 500, error.message);
  return NextResponse.json({ tour: data });
}

/** DELETE /api/tours/:id */
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  let supabase: ReturnType<typeof createClient>;
  try {
    supabase = createClient();
  } catch {
    return apiError("Storage backend not configured", 500);
  }

  const { error } = await supabase
    .from("tours")
    .delete()
    .eq("id", params.id);

  if (error) return apiError("Delete failed", 500, error.message);
  return NextResponse.json({ success: true });
}
