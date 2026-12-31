import { NextResponse } from "next/server";
import { backendInfo } from "@/lib/rooms";

export async function GET() {
  const info = backendInfo();

  // List every env var name that looks related to Redis/Upstash/KV so we can
  // debug naming mismatches. Values are NOT returned.
  const relevantKeys = Object.keys(process.env)
    .filter((k) => /KV|REDIS|UPSTASH/i.test(k))
    .sort();

  return NextResponse.json({
    ...info,
    envVarsSeen: relevantKeys,
    message:
      info.backend === "upstash"
        ? "✓ Multiplayer storage: Upstash Redis — iPad games will work."
        : "⚠ Multiplayer storage: in-memory only. On Vercel this means teacher and students can't share a room. Either Upstash isn't connected, or the env vars have an unexpected name — check envVarsSeen above.",
  });
}
