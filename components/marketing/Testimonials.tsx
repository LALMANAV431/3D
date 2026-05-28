"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    quote:
      "Listings with TourFlow tours close 38% faster. Buyers feel like they've already walked the home.",
    name: "Aanya Sharma",
    role: "Senior Agent · Mumbai",
    avatar: "AS",
  },
  {
    quote:
      "We replaced our entire Matterport workflow. Clients can't believe these are made from a phone video.",
    name: "Marcus Chen",
    role: "Founder · Skyline Realty",
    avatar: "MC",
  },
  {
    quote:
      "The viewer is buttery smooth on mobile. Hotspots and analytics are exactly what we needed.",
    name: "Priya Iyer",
    role: "Marketing Lead · Oberoi Group",
    avatar: "PI",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="relative py-24 sm:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-gradient">Customers</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Loved by 1,200+ agents and agencies.
          </h2>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {testimonials.map((t, idx) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex items-center gap-1 text-amber-400">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 text-base leading-relaxed">
                "{t.quote}"
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-gradient text-sm font-semibold text-white">
                  {t.avatar}
                </span>
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
