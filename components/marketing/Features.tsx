"use client";

import { motion } from "framer-motion";
import {
  Camera,
  Wand2,
  MousePointerClick,
  Globe,
  BarChart3,
  Smartphone,
  Lock,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Camera,
    title: "Video → 3D in minutes",
    description:
      "Drop a walkthrough video and our SuperSplat pipeline produces a photorealistic Gaussian Splat scene.",
  },
  {
    icon: Wand2,
    title: "AI room labeling",
    description:
      "Rooms are auto-detected and labeled. Add hotspots, descriptions, and floor-plan navigation.",
  },
  {
    icon: MousePointerClick,
    title: "Interactive hotspots",
    description:
      "Drop info pins, links, and embedded media anywhere in the scene to tell a richer story.",
  },
  {
    icon: Globe,
    title: "Public share links",
    description:
      "Public, private, or password-protected — share a clean URL or embed anywhere.",
  },
  {
    icon: BarChart3,
    title: "Built-in analytics",
    description:
      "View duration, popular rooms, geography, and lead capture — all in your dashboard.",
  },
  {
    icon: Smartphone,
    title: "Mobile & VR ready",
    description:
      "Renders smoothly on mobile, with WebXR support for headsets like Quest.",
  },
  {
    icon: Lock,
    title: "Enterprise-grade security",
    description:
      "Row-level security on every table, signed URLs, and SOC2-friendly architecture.",
  },
  {
    icon: Zap,
    title: "Lightning-fast viewer",
    description:
      "Streaming PLY loading, level-of-detail, and a viewer that hits 60fps on mid-range phones.",
  },
];

const variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-gradient">Everything you need</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            A premium tour platform, end-to-end.
          </h2>
          <p className="mt-4 text-muted-foreground">
            From capture to share, TourFlow handles the heavy lifting so you
            can focus on selling the property.
          </p>
        </div>

        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          transition={{ staggerChildren: 0.05 }}
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {features.map((f) => (
            <motion.li
              key={f.title}
              variants={variants}
              transition={{ duration: 0.4 }}
              className="group relative rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-brand-indigo/40 hover:shadow-glow"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-gradient-soft text-brand-violet">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {f.description}
              </p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
