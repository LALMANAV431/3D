"use client";

import { useCallback, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileVideo, X, CheckCircle, AlertCircle } from "lucide-react";
import { UPLOAD_LIMITS } from "@/lib/constants";
import { formatBytes, cn } from "@/lib/utils";

interface UploadZoneProps {
  /** Called once a file is accepted (before upload). Parent decides what to do next. */
  onFileAccepted?: (file: File) => void;
  /** Called when an upload finishes successfully. */
  onUploadComplete?: (fileUrl: string) => void;
  /** When provided, uploads to /api/upload with progress. Otherwise just emits onFileAccepted. */
  autoUpload?: boolean;
  className?: string;
}

interface UploadState {
  file: File | null;
  progress: number;
  isUploading: boolean;
  error: string | null;
  resultUrl: string | null;
}

const initialState: UploadState = {
  file: null,
  progress: 0,
  isUploading: false,
  error: null,
  resultUrl: null,
};

export function UploadZone({
  onFileAccepted,
  onUploadComplete,
  autoUpload = true,
  className,
}: UploadZoneProps) {
  const [state, setState] = useState<UploadState>(initialState);

  const startUpload = useCallback(
    (file: File) => {
      const xhr = new XMLHttpRequest();
      const form = new FormData();
      form.append("file", file);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable) {
          const pct = Math.round((evt.loaded / evt.total) * 100);
          setState((s) => ({ ...s, progress: pct }));
        }
      };

      xhr.onload = () => {
        try {
          const json = JSON.parse(xhr.responseText) as {
            url?: string;
            error?: string;
          };
          if (xhr.status >= 200 && xhr.status < 300 && json.url) {
            setState((s) => ({
              ...s,
              progress: 100,
              isUploading: false,
              resultUrl: json.url ?? null,
            }));
            onUploadComplete?.(json.url);
          } else {
            setState((s) => ({
              ...s,
              isUploading: false,
              error: json.error ?? `Upload failed (${xhr.status})`,
            }));
          }
        } catch {
          setState((s) => ({
            ...s,
            isUploading: false,
            error: "Invalid response from server",
          }));
        }
      };

      xhr.onerror = () => {
        setState((s) => ({
          ...s,
          isUploading: false,
          error: "Network error — please retry",
        }));
      };

      xhr.open("POST", "/api/upload");
      xhr.send(form);
    },
    [onUploadComplete],
  );

  const onDrop = useCallback(
    (accepted: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        const reason =
          rejections[0]?.errors?.[0]?.message ?? "File could not be accepted";
        setState({ ...initialState, error: reason });
        return;
      }
      const file = accepted[0];
      if (!file) return;

      onFileAccepted?.(file);
      setState({
        file,
        progress: 0,
        isUploading: autoUpload,
        error: null,
        resultUrl: null,
      });

      if (autoUpload) startUpload(file);
    },
    [autoUpload, onFileAccepted, startUpload],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: UPLOAD_LIMITS.acceptedMimeTypes as unknown as Record<
      string,
      string[]
    >,
    maxFiles: 1,
    maxSize: UPLOAD_LIMITS.maxBytes,
    disabled: state.isUploading,
  });

  const reset = () => setState(initialState);
  const retry = () => {
    if (state.file) {
      setState((s) => ({ ...s, isUploading: true, error: null, progress: 0 }));
      startUpload(state.file);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <AnimatePresence mode="wait">
        {!state.file ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            {...getRootProps()}
            className={cn(
              "relative cursor-pointer rounded-2xl border-2 border-dashed p-10 transition-all",
              isDragActive
                ? "border-brand-indigo bg-brand-gradient-soft scale-[1.01]"
                : "border-border hover:border-brand-indigo/60 hover:bg-muted/50",
            )}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4 text-center">
              <motion.span
                animate={isDragActive ? { scale: 1.1, rotate: 4 } : { scale: 1 }}
                className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-gradient text-white shadow-lg shadow-indigo-500/30"
              >
                <Upload className="h-7 w-7" />
              </motion.span>
              <div>
                <p className="font-display text-xl font-semibold">
                  {isDragActive
                    ? "Drop your file here"
                    : "Upload property video"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Drag &amp; drop or click to browse · MP4, MOV, JPG · max{" "}
                  {formatBytes(UPLOAD_LIMITS.maxBytes)}
                </p>
              </div>
              <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-emerald-500" /> HD quality
                </li>
                <li className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-emerald-500" /> Auto-processing
                </li>
                <li className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-emerald-500" /> Resumable uploads
                </li>
              </ul>
            </div>
            {state.error && (
              <div className="absolute inset-x-0 -bottom-12 mx-auto flex w-fit items-center gap-2 rounded-lg bg-red-500/10 px-3 py-1.5 text-sm text-red-600 dark:text-red-400">
                <AlertCircle className="h-4 w-4" />
                {state.error}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="uploaded"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl border-2 border-brand-indigo/30 bg-card p-5 shadow-glow"
          >
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-brand-gradient-soft text-brand-violet">
                <FileVideo className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{state.file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatBytes(state.file.size)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Remove file"
                onClick={reset}
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {state.isUploading && (
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Uploading…</span>
                  <span className="font-semibold text-gradient">
                    {state.progress}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className="h-full bg-brand-gradient"
                    initial={{ width: 0 }}
                    animate={{ width: `${state.progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            )}

            {!state.isUploading && state.resultUrl && (
              <div className="mt-4 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle className="h-4 w-4" />
                Upload complete — processing started.
              </div>
            )}

            {state.error && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {state.error}
                </span>
                <button
                  type="button"
                  onClick={retry}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
