"use client";

import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Play } from "lucide-react";
import { GradientButton } from "@/components/ui/GradientButton";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      {/* Background grid + radial glow */}
      <div aria-hidden className="absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />
      <div
        aria-hidden
        className="absolute left-1/2 top-[-10%] h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-brand-gradient opacity-20 blur-3xl"
      />

      <div className="container relative mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-4 py-1.5 text-sm font-medium backdrop-blur"
        >
          <Sparkles className="h-3.5 w-3.5 text-brand-violet" />
          <span>AI-powered 3D Gaussian Splatting</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mx-auto mt-6 max-w-4xl font-display text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl"
        >
          Create stunning{" "}
          <span className="text-gradient">3D virtual tours</span>{" "}
          in minutes.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl"
        >
          Upload a property video, walk through it in 3D. TourFlow turns
          everyday footage into photorealistic walkthroughs your clients can
          explore on any device.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <GradientButton href="/dashboard" size="lg">
            Start free <ArrowRight className="h-4 w-4" />
          </GradientButton>
          <GradientButton href="/#demo" size="lg" variant="outline">
            <Play className="h-4 w-4" /> Watch demo
          </GradientButton>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-6 text-xs text-muted-foreground"
        >
          No credit card · 3 free tours · Cancel anytime
        </motion.p>

        {/* Hero preview frame */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mx-auto mt-16 max-w-5xl"
        >
          <div className="absolute -inset-4 rounded-3xl bg-brand-gradient opacity-30 blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-glow-lg">
            <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs text-muted-foreground">
                tourflow.app/tour/villa-marina
              </span>
            </div>
            <div className="relative aspect-[16/9] bg-gradient-to-br from-indigo-500/20 via-violet-500/10 to-emerald-500/10">
              <div className="absolute inset-0 grid-bg opacity-40" />
              <div className="absolute inset-0 grid place-items-center">
                <div className="flex flex-col items-center gap-3">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-brand-gradient shadow-xl shadow-indigo-500/40 animate-pulse-glow">
                    <Play className="h-6 w-6 fill-white text-white" />
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    Live 3D walkthrough preview
                  </span>
                </div>
              </div>
              {/* Hotspot dots */}
              <span className="absolute left-1/4 top-1/3 h-3 w-3 rounded-full bg-brand-violet shadow-glow animate-pulse" />
              <span className="absolute right-1/3 bottom-1/4 h-3 w-3 rounded-full bg-brand-indigo shadow-glow animate-pulse [animation-delay:.6s]" />
              <span className="absolute right-1/4 top-1/2 h-3 w-3 rounded-full bg-emerald-500 shadow-glow animate-pulse [animation-delay:1.2s]" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
