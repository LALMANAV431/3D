"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { GradientButton } from "@/components/ui/GradientButton";
import { Badge } from "@/components/ui/Badge";
import { PLANS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface PricingProps {
  /** When true, render as a standalone page section without surrounding container styling. */
  compact?: boolean;
}

export function Pricing({ compact = false }: PricingProps) {
  return (
    <section
      id="pricing"
      className={cn("relative", compact ? "py-12" : "py-24 sm:py-32")}
    >
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-gradient">Pricing</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Simple plans that scale with you.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Start free. Upgrade when you need unlimited tours, white-labeling,
            or team seats.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-6 lg:grid-cols-3">
          {PLANS.map((plan, idx) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className={cn(
                "relative flex flex-col rounded-2xl border p-8 transition-all",
                plan.highlight
                  ? "border-brand-indigo/40 bg-card shadow-glow-lg"
                  : "border-border bg-card hover:border-brand-indigo/30",
              )}
            >
              {plan.highlight && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Most popular
                </Badge>
              )}
              <h3 className="font-display text-2xl font-bold">{plan.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {plan.description}
              </p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold">
                  {plan.priceLabel}
                </span>
                {plan.price > 0 && (
                  <span className="text-sm text-muted-foreground">/month</span>
                )}
              </div>

              <ul className="mt-8 space-y-3 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 flex-none text-emerald-500" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 pt-6 border-t border-border">
                <GradientButton
                  href={plan.id === "agency" ? "/contact" : "/dashboard"}
                  variant={plan.highlight ? "primary" : "outline"}
                  className="w-full"
                >
                  {plan.cta}
                </GradientButton>
              </div>
            </motion.div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          30-day money-back guarantee · No setup fees
        </p>
      </div>
    </section>
  );
}
