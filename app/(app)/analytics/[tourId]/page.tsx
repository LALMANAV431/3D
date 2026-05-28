import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Eye, Clock, Users, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ViewsChart } from "@/components/analytics/ViewsChart";
import { DeviceChart } from "@/components/analytics/DeviceChart";
import { RoomsHeatBar } from "@/components/analytics/RoomsHeatBar";
import { formatNumber } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { getTourById } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Tour performance analytics.",
  robots: { index: false, follow: false },
};

interface PageProps {
  params: { tourId: string };
}

// Demo data — replaced by aggregations from public.analytics in production.
const DEMO_VIEWS = [
  { date: "May 22", views: 14 },
  { date: "May 23", views: 22 },
  { date: "May 24", views: 18 },
  { date: "May 25", views: 41 },
  { date: "May 26", views: 37 },
  { date: "May 27", views: 56 },
  { date: "May 28", views: 72 },
];

const DEMO_DEVICES = [
  { name: "Mobile", value: 58 },
  { name: "Desktop", value: 32 },
  { name: "Tablet", value: 7 },
  { name: "VR", value: 3 },
];

const DEMO_ROOMS = [
  { room: "Living room", seconds: 142 },
  { room: "Master bedroom", seconds: 98 },
  { room: "Kitchen", seconds: 76 },
  { room: "Terrace", seconds: 184 },
  { room: "Bathroom", seconds: 41 },
];

const DEMO_GEO = [
  { city: "Mumbai", views: 84 },
  { city: "Delhi", views: 56 },
  { city: "Bengaluru", views: 41 },
  { city: "Pune", views: 22 },
  { city: "Hyderabad", views: 18 },
];

export default async function AnalyticsPage({ params }: PageProps) {
  let title = "Tour analytics";
  let viewCount = 0;

  try {
    const supabase = createClient();
    const tour = await getTourById(supabase, params.tourId);
    if (tour) {
      title = tour.title;
      viewCount = tour.view_count ?? 0;
    }
  } catch {
    /* fallback to defaults */
  }

  const totalViews = viewCount || DEMO_VIEWS.reduce((s, d) => s + d.views, 0);
  const stats = [
    {
      label: "Total views",
      value: formatNumber(totalViews),
      icon: Eye,
      delta: "+18% vs last week",
    },
    {
      label: "Unique visitors",
      value: formatNumber(Math.round(totalViews * 0.72)),
      icon: Users,
      delta: "+12%",
    },
    {
      label: "Avg. duration",
      value: "2m 14s",
      icon: Clock,
      delta: "+8s",
    },
    {
      label: "Lead captures",
      value: formatNumber(Math.round(totalViews * 0.04)),
      icon: MapPin,
      delta: "+3",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header className="space-y-2">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Back to dashboard
        </Link>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              {title}
            </h1>
            <p className="text-muted-foreground">
              Performance over the last 7 days.
            </p>
          </div>
          <Badge variant="success">Live</Badge>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="mt-2 font-display text-3xl font-bold">{s.value}</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient-soft text-brand-violet">
                <s.icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-3 text-xs text-emerald-500">{s.delta}</p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Views over time</h2>
            <select
              defaultValue="7"
              aria-label="Time range"
              className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
          <ViewsChart data={DEMO_VIEWS} />
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 font-semibold">Devices</h2>
          <DeviceChart data={DEMO_DEVICES} />
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-4 font-semibold">Time spent per room</h2>
          <RoomsHeatBar data={DEMO_ROOMS} />
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 font-semibold">Top cities</h2>
          <ul className="space-y-3">
            {DEMO_GEO.map((g) => {
              const max = Math.max(...DEMO_GEO.map((x) => x.views));
              const pct = (g.views / max) * 100;
              return (
                <li key={g.city}>
                  <div className="flex items-center justify-between text-sm">
                    <span>{g.city}</span>
                    <span className="font-medium text-muted-foreground">
                      {g.views}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand-gradient"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </section>
    </div>
  );
}
