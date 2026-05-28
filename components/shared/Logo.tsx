import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  href?: string;
}

export function Logo({ className, href = "/" }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 group", className)}
      aria-label="TourFlow home"
    >
      <span
        aria-hidden
        className="relative h-8 w-8 rounded-lg bg-brand-gradient shadow-md shadow-indigo-500/30 grid place-items-center"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 9l9-6 9 6" />
          <path d="M5 10v10h14V10" />
          <path d="M9 20v-6h6v6" />
        </svg>
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        Tour<span className="text-gradient">Flow</span>
      </span>
    </Link>
  );
}
