import Link from "next/link";
import { GradientButton } from "@/components/ui/GradientButton";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 text-center grid-bg">
      <div className="max-w-md">
        <p className="text-sm font-semibold text-gradient">404</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 text-muted-foreground">
          We couldn&apos;t find what you were looking for. Maybe the tour was
          unpublished or the link is incorrect.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <GradientButton href="/">Back to home</GradientButton>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Go to dashboard →
          </Link>
        </div>
      </div>
    </main>
  );
}
