"use client";

import { useCallback, useState } from "react";

interface UploadState {
  progress: number;
  isUploading: boolean;
  error: string | null;
  resultUrl: string | null;
}

interface UseUploadReturn extends UploadState {
  upload: (file: File) => Promise<string | null>;
  reset: () => void;
}

/**
 * Tiny upload helper. Posts the file to /api/upload which streams
 * to Supabase Storage. The progress is approximated via XHR upload events.
 */
export function useUpload(): UseUploadReturn {
  const [state, setState] = useState<UploadState>({
    progress: 0,
    isUploading: false,
    error: null,
    resultUrl: null,
  });

  const upload = useCallback(async (file: File): Promise<string | null> => {
    setState({ progress: 0, isUploading: true, error: null, resultUrl: null });

    return new Promise<string | null>((resolve) => {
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
            setState({
              progress: 100,
              isUploading: false,
              error: null,
              resultUrl: json.url,
            });
            resolve(json.url);
          } else {
            const message = json.error ?? `Upload failed (${xhr.status})`;
            setState((s) => ({
              ...s,
              isUploading: false,
              error: message,
            }));
            resolve(null);
          }
        } catch {
          setState((s) => ({
            ...s,
            isUploading: false,
            error: "Invalid response from server",
          }));
          resolve(null);
        }
      };

      xhr.onerror = () => {
        setState((s) => ({
          ...s,
          isUploading: false,
          error: "Network error",
        }));
        resolve(null);
      };

      xhr.open("POST", "/api/upload");
      xhr.send(form);
    });
  }, []);

  const reset = useCallback(() => {
    setState({
      progress: 0,
      isUploading: false,
      error: null,
      resultUrl: null,
    });
  }, []);

  return { ...state, upload, reset };
}
