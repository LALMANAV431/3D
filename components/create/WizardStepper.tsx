"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WizardStep } from "@/types";

interface WizardStepperProps {
  current: WizardStep;
}

const steps: Array<{ id: WizardStep; label: string }> = [
  { id: "upload", label: "Upload" },
  { id: "processing", label: "Processing" },
  { id: "customize", label: "Customize" },
  { id: "preview", label: "Preview" },
];

export function WizardStepper({ current }: WizardStepperProps) {
  const currentIdx = steps.findIndex((s) => s.id === current);

  return (
    <ol className="flex items-center justify-center gap-2 sm:gap-4" aria-label="Tour creation progress">
      {steps.map((step, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        return (
          <li key={step.id} className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2">
              <span
                aria-current={active ? "step" : undefined}
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full text-sm font-semibold transition-all",
                  done && "bg-emerald-500 text-white",
                  active && "bg-brand-gradient text-white shadow-glow",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span
                className={cn(
                  "text-sm font-medium hidden sm:inline",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "h-px w-6 sm:w-12 transition-colors",
                  done ? "bg-emerald-500" : "bg-border",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
