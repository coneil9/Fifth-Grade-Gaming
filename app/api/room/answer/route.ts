import { NextResponse } from "next/server";
import { recordAnswer, studentView } from "@/lib/rooms";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const code = typeof body.code === "string" ? body.code.toUpperCase() : "";
  const playerId = typeof body.playerId === "string" ? body.playerId : "";
  const answer = body.answer;
  if (!code || !playerId)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  const room = await recordAnswer(code, playerId, answer);
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  return NextResponse.json(studentView(room, playerId));
}
