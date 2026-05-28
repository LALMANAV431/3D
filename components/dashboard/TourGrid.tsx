"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, MoreVertical, Box, AlertCircle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { GradientButton } from "@/components/ui/GradientButton";
import { timeAgo, formatNumber } from "@/lib/utils";
import type { Tour } from "@/types";

interface TourGridProps {
  tours: Tour[];
}

const statusVariant = {
  ready: "success",
  processing: "warning",
  error: "error",
} as const;

export function TourGrid({ tours }: TourGridProps) {
  if (tours.length === 0) {
    return (
      <Card className="p-12 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-gradient-soft text-brand-violet">
          <Box className="h-7 w-7" />
        </span>
        <h3 className="mt-5 font-display text-xl font-semibold">
          No tours yet
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Create your first virtual tour from a property video. It only takes
          a few minutes.
        </p>
        <div className="mt-6">
          <GradientButton href="/create">Create your first tour</GradientButton>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tours.map((tour, i) => (
        <motion.div
          key={tour.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.04 }}
        >
          <Card className="group overflow-hidden">
            <Link href={`/tour/${tour.id}`} className="block">
              <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-indigo-500/20 via-violet-500/10 to-emerald-500/10">
                {tour.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={tour.thumbnail_url}
                    alt={tour.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center">
                    <Box className="h-10 w-10 text-brand-violet/60" />
                  </div>
                )}

                <div className="absolute left-3 top-3">
                  <Badge variant={statusVariant[tour.status]}>
                    {tour.status === "processing" && (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    )}
                    {tour.status === "error" && (
                      <AlertCircle className="h-3 w-3" />
                    )}
                    {tour.status}
                  </Badge>
                </div>

                {tour.status === "processing" && (
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-black/20">
                    <div
                      className="h-full bg-brand-gradient transition-all"
                      style={{ width: `${tour.processing_progress}%` }}
                    />
                  </div>
                )}
              </div>
            </Link>

            <div className="flex items-start justify-between gap-2 p-4">
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold">{tour.title}</h3>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {formatNumber(tour.view_count)}
                  </span>
                  <span>·</span>
                  <span>{timeAgo(tour.created_at)}</span>
                </div>
              </div>
              <button
                type="button"
                aria-label={`Options for ${tour.title}`}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
