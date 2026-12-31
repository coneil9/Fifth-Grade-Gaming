import { NextResponse } from "next/server";
import { createRoom } from "@/lib/rooms";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const gameId = typeof body.gameId === "string" ? body.gameId : "unknown";
  const room = await createRoom(gameId);
  return NextResponse.json({
    code: room.code,
    hostToken: room.hostToken,
    gameId: room.gameId,
  });
}
