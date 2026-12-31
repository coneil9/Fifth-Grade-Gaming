import { NextResponse } from "next/server";
import { getRoom, studentView } from "@/lib/rooms";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = (url.searchParams.get("code") ?? "").toUpperCase();
  const playerId = url.searchParams.get("playerId") ?? "";
  const room = await getRoom(code);
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  return NextResponse.json(studentView(room, playerId));
}
