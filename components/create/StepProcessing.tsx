"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Sparkles, Box, Cloud } from "lucide-react";

interface StepProcessingProps {
  onComplete: () => void;
}

const phases = [
  { label: "Analysing footage", icon: Cloud },
  { label: "Estimating camera poses", icon: Cpu },
  { label: "Training Gaussian Splats", icon: Sparkles },
  { label: "Optimising 3D scene", icon: Box },
];

/**
 * Simulates the processing phase. In production, this component would
 * subscribe to Supabase realtime updates on the tour row and read
 * `processing_progress` instead of using a local timer.
 */
export function StepProcessing({ onComplete }: StepProcessingProps) {
  const [progress, setProgress] = useState(0);
  const phaseIdx = Math.min(Math.floor((progress / 100) * phases.length), phases.length - 1);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(id);
          // Defer onComplete to avoid setState-during-render warnings.
          setTimeout(onComplete, 600);
          return 100;
        }
        return Math.min(p + Math.random() * 6 + 2, 100);
      });
    }, 600);
    return () => clearInterval(id);
  }, [onComplete]);

  const eta = Math.max(0, Math.round(((100 - progress) / 100) * 480));

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="mx-auto max-w-2xl text-center"
    >
      <div className="relative mx-auto h-32 w-32">
        <span className="absolute inset-0 rounded-full bg-brand-gradient opacity-30 blur-2xl" />
        <span className="relative grid h-full w-full place-items-center rounded-full bg-brand-gradient shadow-glow-lg animate-pulse-glow">
          <Sparkles className="h-12 w-12 text-white" />
        </span>
      </div>

      <h2 className="mt-8 font-display text-2xl font-bold tracking-tight">
        Building your 3D tour…
      </h2>
      <p className="mt-2 text-muted-foreground">
        This usually takes a few minutes. Feel free to leave this page — we’ll
        email you when it’s ready.
      </p>

      <div className="mt-8 space-y-2 text-left">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{phases[phaseIdx].label}</span>
          <span className="font-semibold text-gradient">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full bg-brand-gradient"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <p className="text-right text-xs text-muted-foreground">
          {eta > 0 ? `≈ ${eta}s remaining` : "Wrapping up…"}
        </p>
      </div>

      <ul className="mt-8 grid gap-2 sm:grid-cols-2">
        {phases.map((p, i) => (
          <li
            key={p.label}
            className={
              "flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm transition-colors " +
              (i <= phaseIdx ? "" : "opacity-50")
            }
          >
            <p.icon
              className={
                "h-4 w-4 " +
                (i < phaseIdx
                  ? "text-emerald-500"
                  : i === phaseIdx
                  ? "text-brand-violet animate-pulse"
                  : "text-muted-foreground")
              }
            />
            <span>{p.label}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
