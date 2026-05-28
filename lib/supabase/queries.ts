import type { SupabaseClient } from "@supabase/supabase-js";
import type { Tour, Profile } from "@/types";

/** Fetch the current authenticated user's profile, or null. */
export async function getProfile(
  supabase: SupabaseClient,
): Promise<Profile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) return null;
  return data as Profile;
}

/** Fetch all tours owned by the current user. */
export async function getMyTours(supabase: SupabaseClient): Promise<Tour[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("tours")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data ?? []) as Tour[];
}

/** Fetch a single tour by id (subject to RLS). */
export async function getTourById(
  supabase: SupabaseClient,
  id: string,
): Promise<Tour | null> {
  const { data, error } = await supabase
    .from("tours")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Tour;
}

/** Public lookup by slug (only returns public tours via RLS). */
export async function getPublicTourBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<Tour | null> {
  const { data, error } = await supabase
    .from("tours")
    .select("*")
    .eq("slug", slug)
    .eq("visibility", "public")
    .single();

  if (error) return null;
  return data as Tour;
}
