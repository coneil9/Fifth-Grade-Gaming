import { NextResponse } from "next/server";
import {
  getRoom,
  hostView,
  requireHost,
  setState,
  type RoomState,
} from "@/lib/rooms";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = (url.searchParams.get("code") ?? "").toUpperCase();
  const token = url.searchParams.get("token") ?? "";
  const room = await getRoom(code);
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });
  if (!requireHost(room, token))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(hostView(room));
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const code = typeof body.code === "string" ? body.code.toUpperCase() : "";
  const token = typeof body.token === "string" ? body.token : "";
  const state = body.state as RoomState | undefined;
  if (!code || !token || !state)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  const room = await setState(code, token, state);
  if (!room) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(hostView(room));
}
