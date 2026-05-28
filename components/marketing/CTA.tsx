"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GradientButton } from "@/components/ui/GradientButton";

export function CTA() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-brand-gradient p-10 text-center sm:p-16"
        >
          <div
            aria-hidden
            className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_30%_20%,white_0%,transparent_40%),radial-gradient(circle_at_70%_80%,white_0%,transparent_40%)]"
          />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Ready to give your listings a 3D upgrade?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/80">
              Create your first tour free. No credit card required.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <GradientButton
                href="/dashboard"
                size="lg"
                className="!bg-white !text-brand-indigo !shadow-xl hover:!shadow-2xl"
              >
                Start free <ArrowRight className="h-4 w-4" />
              </GradientButton>
              <GradientButton
                href="/pricing"
                size="lg"
                variant="outline"
                className="!border-white/40 !text-white hover:!bg-white/10"
              >
                See pricing
              </GradientButton>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
