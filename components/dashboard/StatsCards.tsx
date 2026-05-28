"use client";

import { motion } from "framer-motion";
import { Eye, Layers, HardDrive, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatBytes, formatNumber } from "@/lib/utils";

interface StatsCardsProps {
  toursCount: number;
  totalViews: number;
  storageUsed: number;
  storageLimit: number;
  viewsTrend?: number; // percentage change
}

export function StatsCards({
  toursCount,
  totalViews,
  storageUsed,
  storageLimit,
  viewsTrend = 0,
}: StatsCardsProps) {
  const items = [
    {
      icon: Layers,
      label: "Total tours",
      value: formatNumber(toursCount),
      sub: "Lifetime",
    },
    {
      icon: Eye,
      label: "Total views",
      value: formatNumber(totalViews),
      sub:
        viewsTrend === 0
          ? "All time"
          : `${viewsTrend > 0 ? "▲" : "▼"} ${Math.abs(viewsTrend)}% vs last week`,
      trend: viewsTrend,
    },
    {
      icon: HardDrive,
      label: "Storage used",
      value: formatBytes(storageUsed),
      sub: `of ${formatBytes(storageLimit)}`,
      progress: storageLimit > 0 ? (storageUsed / storageLimit) * 100 : 0,
    },
    {
      icon: TrendingUp,
      label: "Avg. view duration",
      value: "2m 14s",
      sub: "Last 30 days",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.05 }}
        >
          <Card className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{item.label}</p>
                <p className="mt-2 font-display text-3xl font-bold">
                  {item.value}
                </p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient-soft text-brand-violet">
                <item.icon className="h-5 w-5" />
              </span>
            </div>
            <p
              className={
                "mt-3 text-xs " +
                (item.trend && item.trend > 0
                  ? "text-emerald-500"
                  : item.trend && item.trend < 0
                  ? "text-red-500"
                  : "text-muted-foreground")
              }
            >
              {item.sub}
            </p>
            {item.progress !== undefined && (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-brand-gradient transition-all"
                  style={{ width: `${Math.min(item.progress, 100)}%` }}
                />
              </div>
            )}
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
