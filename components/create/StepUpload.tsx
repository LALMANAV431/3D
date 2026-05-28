"use client";

import { motion } from "framer-motion";
import { Lightbulb } from "lucide-react";
import { UploadZone } from "@/components/dashboard/UploadZone";

interface StepUploadProps {
  onUploaded: (sourceUrl: string) => void;
}

const tips = [
  "Walk slowly and steadily — about 1 step per second.",
  "Keep the camera at chest height and parallel to the ground.",
  "Capture every room from at least two angles.",
  "Avoid mirrors and reflective glass when possible.",
  "Good, even lighting beats high resolution.",
];

export function StepUpload({ onUploaded }: StepUploadProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="grid gap-8 lg:grid-cols-[1.4fr_1fr]"
    >
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Upload your property video
        </h2>
        <p className="mt-2 text-muted-foreground">
          Drop a walkthrough video or burst of photos. We&apos;ll handle the
          rest.
        </p>
        <div className="mt-6">
          <UploadZone onUploadComplete={onUploaded} autoUpload />
        </div>
      </div>

      <aside className="rounded-2xl border border-border bg-muted/40 p-6">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Lightbulb className="h-4 w-4 text-amber-500" />
          Best-practice tips
        </div>
        <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
          {tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-brand-violet" />
              {tip}
            </li>
          ))}
        </ul>
      </aside>
    </motion.div>
  );
}
