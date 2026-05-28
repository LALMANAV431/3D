import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Bookmark, Share2, Phone, Mail } from "lucide-react";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Minimap } from "@/components/3d/Minimap";
import { RoomList } from "@/components/3d/RoomList";
import { createClient } from "@/lib/supabase/server";
import { getTourById } from "@/lib/supabase/queries";
import { APP_NAME } from "@/lib/constants";
import type { Tour } from "@/types";

const PlayCanvasViewer = dynamic(
  () =>
    import("@/components/3d/PlayCanvasViewer").then((m) => m.PlayCanvasViewer),
  {
    ssr: false,
    loading: () => (
      <div className="grid aspect-video w-full place-items-center rounded-2xl bg-muted">
        <LoadingSpinner label="Loading 3D viewer…" />
      </div>
    ),
  },
);

interface PageProps {
  params: { id: string };
}

const FALLBACK_TOUR: Tour = {
  id: "demo",
  user_id: "demo",
  title: "Villa Marina · 4BHK Penthouse",
  description:
    "Sea-facing penthouse with panoramic views, a private terrace, and a heated infinity pool.",
  slug: "villa-marina",
  splat_url: "",
  thumbnail_url: null,
  status: "ready",
  visibility: "public",
  password_hash: null,
  view_count: 1247,
  metadata: {},
  processing_progress: 100,
  error_message: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const DEMO_ROOMS = [
  { id: "r1", name: "Living room", x: 28, y: 35, description: "Sea-facing" },
  { id: "r2", name: "Master bedroom", x: 60, y: 30 },
  { id: "r3", name: "Kitchen", x: 40, y: 65 },
  { id: "r4", name: "Terrace", x: 75, y: 70 },
];

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  let tour: Tour = FALLBACK_TOUR;
  try {
    const supabase = createClient();
    const t = await getTourById(supabase, params.id);
    if (t) tour = t;
  } catch {
    /* fallback */
  }
  return {
    title: tour.title,
    description:
      tour.description ?? "An immersive 3D virtual tour built with TourFlow.",
    openGraph: {
      title: `${tour.title} · ${APP_NAME}`,
      description: tour.description ?? undefined,
      images: tour.thumbnail_url ? [tour.thumbnail_url] : undefined,
    },
  };
}

export default async function TourViewerPage({ params }: PageProps) {
  let tour: Tour = FALLBACK_TOUR;
  try {
    const supabase = createClient();
    const t = await getTourById(supabase, params.id);
    if (t) tour = t;
  } catch {
    /* fallback */
  }

  const realEstateJsonLd = {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: tour.title,
    description: tour.description,
    url: `https://tourflow.app/tour/${tour.slug}`,
  };

  return (
    <main>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(realEstateJsonLd) }}
      />

      <div className="relative h-screen min-h-[560px] bg-black">
        <PlayCanvasViewer
          splatUrl={tour.splat_url}
          autoRotate
          aspect="auto"
          className="h-full w-full rounded-none"
        />

        {/* Top-left: title + back */}
        <div className="pointer-events-none absolute left-4 top-4 max-w-md sm:left-6 sm:top-6">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-black/50 px-3 py-1 text-xs text-white/80 backdrop-blur">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" /> Back
            </Link>
            <span className="text-white/30">·</span>
            <span>{tour.view_count.toLocaleString()} views</span>
          </div>
          <h1 className="pointer-events-auto mt-3 font-display text-2xl font-bold text-white drop-shadow-lg sm:text-3xl">
            {tour.title}
          </h1>
          {tour.description && (
            <p className="pointer-events-auto mt-1 line-clamp-2 max-w-md text-sm text-white/80 drop-shadow">
              {tour.description}
            </p>
          )}
        </div>

        {/* Top-right: share/bookmark — already on viewer; add agent contact bottom-left */}
        <div className="pointer-events-auto absolute bottom-4 left-4 sm:bottom-6 sm:left-6">
          <AgentCard />
        </div>

        {/* Bottom-right: minimap */}
        <div className="pointer-events-auto absolute bottom-4 right-4 hidden sm:block">
          <Minimap rooms={DEMO_ROOMS} activeRoomId="r1" />
        </div>

        {/* Right-side room list */}
        <div className="pointer-events-none absolute right-4 top-20 hidden sm:block">
          <RoomList rooms={DEMO_ROOMS} activeRoomId="r1" />
        </div>

        {/* Bookmark + share quick actions (mirroring overlay UI requirement) */}
        <div className="pointer-events-auto absolute right-4 top-4 sm:right-6 sm:top-6 flex flex-col gap-1.5 sm:hidden">
          <QuickActionButton label="Bookmark">
            <Bookmark className="h-4 w-4" />
          </QuickActionButton>
          <QuickActionButton label="Share">
            <Share2 className="h-4 w-4" />
          </QuickActionButton>
        </div>
      </div>
    </main>
  );
}

function AgentCard() {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/60 p-3 backdrop-blur">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-gradient text-sm font-semibold text-white">
          AS
        </span>
        <div className="text-white">
          <p className="text-sm font-semibold">Aanya Sharma</p>
          <p className="text-xs text-white/70">Marina Realty · Agent</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        <a
          href="tel:+910000000000"
          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-xs font-medium text-white hover:bg-white/20"
        >
          <Phone className="h-3 w-3" /> Call
        </a>
        <a
          href="mailto:agent@tourflow.app"
          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-xs font-medium text-white hover:bg-white/20"
        >
          <Mail className="h-3 w-3" /> Email
        </a>
      </div>
    </div>
  );
}

function QuickActionButton({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-black/40 text-white backdrop-blur hover:bg-white/10"
    >
      {children}
    </button>
  );
}
