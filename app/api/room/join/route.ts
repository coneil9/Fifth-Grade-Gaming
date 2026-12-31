import { NextResponse } from "next/server";
import { joinRoom } from "@/lib/rooms";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const code = typeof body.code === "string" ? body.code : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const team = typeof body.team === "string" ? body.team : undefined;

  if (!code || !name) {
    return NextResponse.json({ error: "Missing code or name" }, { status: 400 });
  }
  const r = await joinRoom(code, name, team);
  if (!r) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  return NextResponse.json({
    code: r.room.code,
    playerId: r.playerId,
    gameId: r.room.gameId,
    name: r.room.players[r.playerId].name,
  });
}
