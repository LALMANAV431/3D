/**
 * Thin wrapper around the GPU processing service that converts
 * uploaded videos/images into Gaussian Splat (.ply) files using SuperSplat.
 *
 * Reference:
 *   https://github.com/playcanvas/supersplat
 *
 * In production this calls a RunPod / Lambda Labs / dedicated GPU server
 * that exposes a small REST API. The webhook at
 * `/api/webhooks/supersplat` receives the result.
 */

export interface ProcessJob {
  jobId: string;
  status: "queued" | "running" | "done" | "error";
  progress: number;
  outputUrl?: string;
  error?: string;
}

export interface SubmitJobInput {
  tourId: string;
  sourceUrl: string;
  webhookUrl: string;
  quality?: "low" | "medium" | "high";
}

const GPU_SERVER_URL = process.env.GPU_SERVER_URL;
const RUNPOD_API_KEY = process.env.RUNPOD_API_KEY;

/**
 * Submit a new processing job to the GPU server.
 * Returns a jobId that can be polled or used as a webhook key.
 */
export async function submitProcessingJob(
  input: SubmitJobInput,
): Promise<ProcessJob> {
  if (!GPU_SERVER_URL || !RUNPOD_API_KEY) {
    // Local-dev fallback: simulate a queued job.
    return {
      jobId: `local-${input.tourId}`,
      status: "queued",
      progress: 0,
    };
  }

  const res = await fetch(`${GPU_SERVER_URL}/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RUNPOD_API_KEY}`,
    },
    body: JSON.stringify({
      tour_id: input.tourId,
      source_url: input.sourceUrl,
      webhook_url: input.webhookUrl,
      quality: input.quality ?? "medium",
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GPU server error: ${res.status} ${text}`);
  }

  return (await res.json()) as ProcessJob;
}

/** Poll the GPU server for a job's current status. */
export async function getJobStatus(jobId: string): Promise<ProcessJob> {
  if (!GPU_SERVER_URL || !RUNPOD_API_KEY) {
    return { jobId, status: "queued", progress: 0 };
  }

  const res = await fetch(`${GPU_SERVER_URL}/jobs/${jobId}`, {
    headers: { Authorization: `Bearer ${RUNPOD_API_KEY}` },
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`GPU server error: ${res.status}`);
  return (await res.json()) as ProcessJob;
}
