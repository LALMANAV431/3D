"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Plus,
  BarChart3,
  Settings,
  Box,
  HelpCircle,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/create", label: "New tour", icon: Plus, accent: true },
  { href: "/dashboard/tours", label: "My tours", icon: Box },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 flex-none border-r border-border bg-card lg:block">
      <div className="sticky top-0 flex h-screen flex-col">
        <div className="px-6 py-5">
          <Logo />
        </div>
        <nav className="flex-1 px-3" aria-label="Dashboard navigation">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-brand-gradient-soft text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      item.accent &&
                        !active &&
                        "border border-dashed border-brand-indigo/30 text-brand-violet",
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="px-3 py-4">
          <Link
            href="/docs"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <HelpCircle className="h-4 w-4" />
            Help &amp; docs
          </Link>
        </div>
      </div>
    </aside>
  );
}
