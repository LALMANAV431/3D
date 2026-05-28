import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/queries";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Best-effort profile load. If Supabase isn't configured yet,
  // fall back to a placeholder so the UI still renders.
  let profile = null as Awaited<ReturnType<typeof getProfile>> | null;
  try {
    const supabase = createClient();
    profile = await getProfile(supabase);
  } catch {
    profile = null;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          userName={profile?.full_name ?? null}
          email={profile?.email ?? null}
        />
        <main className="flex-1 px-4 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
