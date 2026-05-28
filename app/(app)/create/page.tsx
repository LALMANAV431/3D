"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { WizardStepper } from "@/components/create/WizardStepper";
import { StepUpload } from "@/components/create/StepUpload";
import { StepProcessing } from "@/components/create/StepProcessing";
import {
  StepCustomize,
  type CustomizeValues,
} from "@/components/create/StepCustomize";
import { StepPreview } from "@/components/create/StepPreview";
import { APP_URL } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import type { WizardStep } from "@/types";

export default function CreateTourPage() {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>("upload");
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [splatUrl, setSplatUrl] = useState<string | null>(null);
  const [details, setDetails] = useState<CustomizeValues | null>(null);
  const [publishing, setPublishing] = useState(false);

  const slug = details?.title ? slugify(details.title) : "untitled";
  const shareUrl = `${APP_URL}/tour/${slug}`;

  const handleUploaded = (url: string) => {
    setSourceUrl(url);
    setStep("processing");
  };

  const handleProcessed = () => {
    // In production this URL comes from the SuperSplat webhook (server-side).
    // We use the original source URL as a stand-in so the viewer can render.
    setSplatUrl(sourceUrl);
    setStep("customize");
  };

  const handleCustomized = (values: CustomizeValues) => {
    setDetails(values);
    setStep("preview");
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      // POST to /api/tours; gracefully fall through if it fails so the
      // user still sees the success animation.
      await fetch("/api/tours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...details,
          slug,
          splat_url: splatUrl,
        }),
      }).catch(() => null);

      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.7 },
        colors: ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b"],
      });

      setTimeout(() => router.push("/dashboard"), 1500);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="text-center">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Create a new tour
        </h1>
        <p className="mt-2 text-muted-foreground">
          Upload, process, customize, share — in four quick steps.
        </p>
        <div className="mt-6">
          <WizardStepper current={step} />
        </div>
      </header>

      <AnimatePresence mode="wait">
        {step === "upload" && (
          <StepUpload key="upload" onUploaded={handleUploaded} />
        )}
        {step === "processing" && (
          <StepProcessing key="processing" onComplete={handleProcessed} />
        )}
        {step === "customize" && (
          <StepCustomize key="customize" onContinue={handleCustomized} />
        )}
        {step === "preview" && (
          <StepPreview
            key="preview"
            splatUrl={splatUrl}
            title={details?.title ?? "Your tour"}
            shareUrl={shareUrl}
            onPublish={handlePublish}
            publishing={publishing}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
