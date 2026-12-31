import { NextResponse } from "next/server";
import { backendInfo } from "@/lib/rooms";

export async function GET() {
  const info = backendInfo();
  return NextResponse.json({
    ...info,
    // Report which env vars are set (without leaking their values)
    hasKvUrl: Boolean(
      process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
    ),
    hasKvToken: Boolean(
      process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
    ),
    message:
      info.backend === "upstash"
        ? "✓ Multiplayer storage: Upstash Redis — iPad games will work."
        : "⚠ Multiplayer storage: in-memory only. On Vercel this means teacher and students can't share a room. Add Upstash Redis in Vercel → Storage.",
  });
}
