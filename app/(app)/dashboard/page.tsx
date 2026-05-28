import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { TourGrid } from "@/components/dashboard/TourGrid";
import { GradientButton } from "@/components/ui/GradientButton";
import { createClient } from "@/lib/supabase/server";
import { getMyTours, getProfile } from "@/lib/supabase/queries";
import type { Tour, Profile } from "@/types";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage your 3D virtual tours.",
  robots: { index: false, follow: false },
};

const FALLBACK_PROFILE: Profile = {
  id: "demo",
  email: "you@tourflow.app",
  full_name: "Demo User",
  avatar_url: null,
  plan: "free",
  storage_used: 0,
  storage_limit: 1_073_741_824,
  tours_count: 0,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export default async function DashboardPage() {
  let profile: Profile = FALLBACK_PROFILE;
  let tours: Tour[] = [];

  try {
    const supabase = createClient();
    const [p, t] = await Promise.all([
      getProfile(supabase),
      getMyTours(supabase),
    ]);
    if (p) profile = p;
    tours = t;
  } catch {
    /* Supabase not configured; stay on demo data. */
  }

  const totalViews = tours.reduce((sum, t) => sum + (t.view_count ?? 0), 0);
  const firstName = (profile.full_name ?? profile.email).split(" ")[0];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, {firstName} 👋
          </h1>
          <p className="mt-1 text-muted-foreground">
            Here&apos;s a snapshot of your tours and how they&apos;re
            performing.
          </p>
        </div>
        <GradientButton href="/create">
          + Create new tour
        </GradientButton>
      </section>

      <StatsCards
        toursCount={tours.length}
        totalViews={totalViews}
        storageUsed={profile.storage_used}
        storageLimit={profile.storage_limit}
      />

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Recent tours</h2>
          <Link
            href="/dashboard/tours"
            className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="mt-5">
          <TourGrid tours={tours.slice(0, 6)} />
        </div>
      </section>
    </div>
  );
}
