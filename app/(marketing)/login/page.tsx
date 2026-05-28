import type { Metadata } from "next";
import { Logo } from "@/components/shared/Logo";
import { GradientButton } from "@/components/ui/GradientButton";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your TourFlow account.",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-24">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <Logo />
          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to manage your tours.
          </p>
        </div>

        <form
          className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
          action="#"
        >
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-brand-indigo focus:outline-none focus:ring-2 focus:ring-brand-indigo/30"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-brand-indigo focus:outline-none focus:ring-2 focus:ring-brand-indigo/30"
            />
          </label>
          <GradientButton className="w-full" type="submit">
            Sign in
          </GradientButton>

          <div className="relative py-2 text-center text-xs text-muted-foreground">
            <span className="bg-card px-2 relative z-10">or</span>
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
          </div>

          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium hover:bg-muted"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              <path
                fill="#EA4335"
                d="M12 10.2v3.7h5.2c-.2 1.4-1.6 4-5.2 4-3.1 0-5.7-2.6-5.7-5.9S8.9 6.1 12 6.1c1.8 0 3 .8 3.7 1.4l2.5-2.5C16.6 3.6 14.5 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.2 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            Continue with Google
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          New to TourFlow?{" "}
          <a href="/signup" className="font-semibold text-foreground hover:text-brand-violet">
            Create an account
          </a>
        </p>
      </div>
    </div>
  );
}
