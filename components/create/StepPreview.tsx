"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Copy, Share2, Check, Eye } from "lucide-react";
import { GradientButton } from "@/components/ui/GradientButton";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

const PlayCanvasViewer = dynamic(
  () => import("@/components/3d/PlayCanvasViewer").then((m) => m.PlayCanvasViewer),
  {
    ssr: false,
    loading: () => (
      <div className="grid aspect-video w-full place-items-center rounded-2xl bg-muted">
        <LoadingSpinner label="Loading 3D viewer…" />
      </div>
    ),
  },
);

interface StepPreviewProps {
  splatUrl: string | null;
  title: string;
  shareUrl: string;
  onPublish: () => void;
  publishing?: boolean;
}

export function StepPreview({
  splatUrl,
  title,
  shareUrl,
  onPublish,
  publishing,
}: StepPreviewProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard might be unavailable in insecure contexts.
    }
  };

  const embedSnippet = `<iframe src="${shareUrl}" width="100%" height="540" frameborder="0" allow="xr-spatial-tracking; fullscreen" allowfullscreen></iframe>`;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Preview &amp; publish
        </h2>
        <p className="mt-1 text-muted-foreground">
          Take it for a spin. When it looks right, hit publish.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {splatUrl ? (
          <PlayCanvasViewer splatUrl={splatUrl} autoRotate />
        ) : (
          <div className="grid aspect-video w-full place-items-center bg-muted text-sm text-muted-foreground">
            Your processed scene will load here.
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold">Share link</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Anyone with this link can view {title || "your tour"}.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <input
              readOnly
              value={shareUrl}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              aria-label="Share URL"
            />
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-500" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" /> Copy
                </>
              )}
            </button>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <a
              href={`mailto:?subject=${encodeURIComponent(`Tour: ${title}`)}&body=${encodeURIComponent(shareUrl)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              <Share2 className="h-3 w-3" /> Email
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out ${title}`)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              <Share2 className="h-3 w-3" /> Twitter
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              <Share2 className="h-3 w-3" /> LinkedIn
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold">Embed code</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Drop this iframe on your website.
          </p>
          <textarea
            readOnly
            value={embedSnippet}
            rows={4}
            className="mt-3 w-full rounded-xl border border-border bg-background p-3 font-mono text-xs"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <a
          href={shareUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <Eye className="h-4 w-4" /> Open in new tab
        </a>
        <GradientButton onClick={onPublish} loading={publishing}>
          Publish tour
        </GradientButton>
      </div>
    </motion.div>
  );
}
