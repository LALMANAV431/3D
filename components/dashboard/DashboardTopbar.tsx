"use client";

import { Bell, Search } from "lucide-react";
import { GradientButton } from "@/components/ui/GradientButton";

interface DashboardTopbarProps {
  userName?: string | null;
  email?: string | null;
}

export function DashboardTopbar({ userName, email }: DashboardTopbarProps) {
  const initials = (userName ?? email ?? "?")
    .split(" ")
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-8">
        <div className="relative hidden flex-1 max-w-md md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search tours…"
            aria-label="Search tours"
            className="w-full rounded-xl border border-border bg-muted/40 py-2 pl-9 pr-3 text-sm focus:border-brand-indigo focus:outline-none focus:ring-2 focus:ring-brand-indigo/30"
          />
        </div>
        <div className="ml-auto flex items-center gap-3">
          <GradientButton href="/create" size="sm">
            + New tour
          </GradientButton>
          <button
            type="button"
            aria-label="Notifications"
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Bell className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Account menu"
            className="grid h-9 w-9 place-items-center rounded-full bg-brand-gradient text-sm font-semibold text-white"
          >
            {initials || "?"}
          </button>
        </div>
      </div>
    </header>
  );
}
