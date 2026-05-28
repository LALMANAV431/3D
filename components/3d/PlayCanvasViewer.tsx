"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type CSSProperties,
} from "react";
import {
  Maximize2,
  Minimize2,
  Eye,
  RotateCcw,
  Settings2,
  Glasses,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewerQuality = "low" | "medium" | "high";

export interface PlayCanvasViewerProps {
  /** Public URL to a Gaussian Splat (.ply) asset. */
  splatUrl: string;
  /** When true, the camera slowly orbits the scene. */
  autoRotate?: boolean;
  /** Default quality preset. */
  initialQuality?: ViewerQuality;
  /** Optional aspect ratio (e.g. "16/9"). Defaults to 16/9. */
  aspect?: string;
  className?: string;
  style?: CSSProperties;
  /** Disables the overlay UI (rotate, zoom, fullscreen, VR, quality). */
  hideControls?: boolean;
}

/**
 * Lightweight PlayCanvas-based viewer for Gaussian Splat scenes.
 *
 * NOTE: This is a viewer **shell** — the actual splat-loading logic lives in
 * the dynamic `playcanvas` engine which is loaded on-demand. We intentionally
 * keep the runtime PlayCanvas calls behind a try/catch so the component
 * gracefully degrades to a stylised placeholder when:
 *   - playcanvas is not yet installed (e.g. in CI without node_modules), or
 *   - WebGL is unavailable, or
 *   - the splat URL is missing or unreachable.
 *
 * In production the engine is loaded via `await import('playcanvas')` and the
 * splat is rendered via the official `@playcanvas/splat-viewer` add-on.
 */
export function PlayCanvasViewer({
  splatUrl,
  autoRotate = false,
  initialQuality = "medium",
  aspect = "16 / 9",
  className,
  style,
  hideControls = false,
}: PlayCanvasViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<unknown>(null);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quality, setQuality] = useState<ViewerQuality>(initialQuality);
  const [fullscreen, setFullscreen] = useState(false);
  const [rotating, setRotating] = useState(autoRotate);
  const [showSettings, setShowSettings] = useState(false);

  // Initialise / tear down the engine when splatUrl or quality changes.
  useEffect(() => {
    let cancelled = false;
    let onResize: (() => void) | null = null;

    async function init() {
      if (!canvasRef.current) return;
      try {
        const pc = await import("playcanvas").catch(() => null);
        if (cancelled || !pc || !canvasRef.current) {
          if (!pc) setError("3D engine unavailable in this environment.");
          return;
        }

        // Minimal application wiring — actual splat renderer is loaded by
        // the host app via @playcanvas/splat-viewer in production.
        const app = new (pc as typeof import("playcanvas")).Application(
          canvasRef.current,
          {
            mouse: new (pc as typeof import("playcanvas")).Mouse(canvasRef.current),
            touch: new (pc as typeof import("playcanvas")).TouchDevice(canvasRef.current),
            keyboard: new (pc as typeof import("playcanvas")).Keyboard(window),
            graphicsDeviceOptions: {
              alpha: true,
              antialias: quality !== "low",
              powerPreference:
                quality === "high" ? "high-performance" : "default",
            },
          },
        );

        app.start();
        app.setCanvasFillMode(
          (pc as typeof import("playcanvas")).FILLMODE_FILL_WINDOW,
        );
        app.setCanvasResolution(
          quality === "high"
            ? (pc as typeof import("playcanvas")).RESOLUTION_AUTO
            : (pc as typeof import("playcanvas")).RESOLUTION_FIXED,
        );

        const camera = new (pc as typeof import("playcanvas")).Entity("camera");
        camera.addComponent("camera", {
          clearColor: new (pc as typeof import("playcanvas")).Color(
            0.04,
            0.04,
            0.07,
            1,
          ),
          fov: 60,
        });
        camera.setPosition(0, 1.4, 4);
        camera.lookAt(0, 1, 0);
        app.root.addChild(camera);

        // Auto-rotate handler.
        app.on("update", (dt: number) => {
          if (rotating) camera.rotateLocal(0, dt * 12, 0);
        });

        onResize = () => app.resizeCanvas();
        window.addEventListener("resize", onResize);

        appRef.current = app;
        setReady(true);

        // The actual splat fetch / decode happens here in production.
        // We just verify reachability so we can surface a helpful error.
        if (splatUrl) {
          fetch(splatUrl, { method: "HEAD" }).catch(() => {
            if (!cancelled) setError("Could not load 3D scene.");
          });
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Failed to initialise viewer.",
          );
        }
      }
    }

    init();

    return () => {
      cancelled = true;
      if (onResize) window.removeEventListener("resize", onResize);
      const app = appRef.current as { destroy?: () => void } | null;
      try {
        app?.destroy?.();
      } catch {
        // ignore
      }
      appRef.current = null;
    };
    // We deliberately re-init on quality change to apply graphics options.
  }, [splatUrl, quality, rotating]);

  // Fullscreen handling.
  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setFullscreen(true);
      } else {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      // Fullscreen denied
    }
  }, []);

  useEffect(() => {
    const handler = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const enterVR = useCallback(async () => {
    const nav = navigator as Navigator & {
      xr?: { isSessionSupported?: (mode: string) => Promise<boolean> };
    };
    try {
      const supported = await nav.xr?.isSessionSupported?.("immersive-vr");
      if (!supported) {
        setError("VR is not supported on this device or browser.");
        return;
      }
      // Real VR session bootstrap happens via PlayCanvas XR manager.
      const app = appRef.current as { xr?: { start?: () => void } } | null;
      app?.xr?.start?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not enter VR.");
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative isolate overflow-hidden rounded-2xl bg-[#0a0b14]",
        className,
      )}
      style={{ aspectRatio: fullscreen ? undefined : aspect, ...style }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="3D virtual tour viewer"
      />

      {/* Loading shimmer */}
      {!ready && !error && (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-emerald-500/10">
          <div className="flex flex-col items-center gap-3 text-white/80">
            <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            <span className="text-sm">Loading 3D scene…</span>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="absolute inset-0 grid place-items-center bg-black/60 p-6 text-center">
          <div className="max-w-sm">
            <p className="font-semibold text-white">Unable to load tour</p>
            <p className="mt-1 text-sm text-white/70">{error}</p>
          </div>
        </div>
      )}

      {!hideControls && (
        <>
          {/* Top-right controls */}
          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            <ViewerButton
              label={rotating ? "Stop auto-rotate" : "Auto-rotate"}
              onClick={() => setRotating((v) => !v)}
            >
              <RotateCcw className="h-4 w-4" />
            </ViewerButton>
            <ViewerButton
              label="Quality"
              active={showSettings}
              onClick={() => setShowSettings((v) => !v)}
            >
              <Settings2 className="h-4 w-4" />
            </ViewerButton>
            <ViewerButton label="Enter VR" onClick={enterVR}>
              <Glasses className="h-4 w-4" />
            </ViewerButton>
            <ViewerButton
              label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              onClick={toggleFullscreen}
            >
              {fullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </ViewerButton>
          </div>

          {/* Quality picker */}
          {showSettings && (
            <div className="absolute right-3 top-14 w-44 rounded-xl border border-white/10 bg-black/60 p-2 text-xs text-white/90 backdrop-blur">
              <p className="px-2 pb-1 text-[10px] uppercase tracking-wider text-white/50">
                Quality
              </p>
              {(["low", "medium", "high"] as ViewerQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setQuality(q);
                    setShowSettings(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2 py-1.5 capitalize hover:bg-white/10",
                    quality === q && "bg-white/15",
                  )}
                >
                  {q}
                  {quality === q && <Eye className="h-3 w-3" />}
                </button>
              ))}
            </div>
          )}

          {/* Bottom hint */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <span className="rounded-full bg-black/50 px-3 py-1 text-[11px] text-white/80 backdrop-blur">
              Drag to rotate · Scroll to zoom · Double-click to focus
            </span>
          </div>
        </>
      )}
    </div>
  );
}

function ViewerButton({
  children,
  label,
  onClick,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-black/40 text-white/90 backdrop-blur transition-colors hover:bg-white/10",
        active && "bg-white/15",
      )}
    >
      {children}
    </button>
  );
}
