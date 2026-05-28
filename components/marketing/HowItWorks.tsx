"use client";

import { motion } from "framer-motion";
import { Upload, Cpu, Share2 } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "1. Upload",
    description:
      "Drop a walkthrough video or burst of photos (up to 500 MB). MP4, MOV, JPG, PNG.",
  },
  {
    icon: Cpu,
    title: "2. Process",
    description:
      "Our GPU pipeline runs SuperSplat to produce a Gaussian Splat scene — usually under 10 minutes.",
  },
  {
    icon: Share2,
    title: "3. Share",
    description:
      "Customize hotspots, branding, and visibility. Send a link or embed it anywhere.",
  },
];

export function HowItWorks() {
  return (
    <section id="demo" className="relative border-y border-border bg-muted/30 py-24 sm:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-gradient">How it works</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            From video to virtual tour in three steps.
          </h2>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-3">
          {steps.map((step, idx) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="relative rounded-2xl border border-border bg-card p-6"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-gradient text-white shadow-md shadow-indigo-500/30">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-xl font-bold">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
