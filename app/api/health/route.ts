import { NextResponse } from "next/server";

export const runtime = "edge";

/** Lightweight liveness probe for Vercel / uptime monitors. */
export function GET() {
  return NextResponse.json({
    ok: true,
    service: "tourflow",
    timestamp: new Date().toISOString(),
  });
}
