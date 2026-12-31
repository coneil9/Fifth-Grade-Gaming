"use client";

import { useEffect, useState } from "react";
import type { Player, RoomState } from "@/lib/rooms";

export type HostSession = {
  code: string;
  token: string;
};

export type HostRoom = {
  code: string;
  gameId: string;
  state: RoomState;
  players: Player[];
};

export function useHostSession(gameId: string) {
  const [session, setSession] = useState<HostSession | null>(null);
  const [room, setRoom] = useState<HostRoom | null>(null);

  // Restore
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(`host.${gameId}`);
      if (raw) setSession(JSON.parse(raw));
    } catch {}
  }, [gameId]);

  // Poll host view
  useEffect(() => {
    if (!session) return;
    const tick = async () => {
      const r = await fetch(
        `/api/room/host?code=${session.code}&token=${session.token}`,
        { cache: "no-store" }
      );
      if (r.ok) setRoom(await r.json());
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [session]);

  const startRoom = async () => {
    const r = await fetch("/api/room/create", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ gameId }),
    });
    const data = await r.json();
    const s = { code: data.code, token: data.hostToken };
    setSession(s);
    try {
      sessionStorage.setItem(`host.${gameId}`, JSON.stringify(s));
    } catch {}
  };

  const endRoom = () => {
    setSession(null);
    setRoom(null);
    try {
      sessionStorage.removeItem(`host.${gameId}`);
    } catch {}
  };

  const push = async (state: RoomState) => {
    if (!session) return;
    const r = await fetch("/api/room/host", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        code: session.code,
        token: session.token,
        state,
      }),
    });
    if (r.ok) setRoom(await r.json());
  };

  return { session, room, startRoom, endRoom, push };
}

export function JoinBanner({
  code,
  playerCount,
}: {
  code: string;
  playerCount: number;
}) {
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);
  return (
    <div className="bg-[#2a1a1f] text-[#fdf3e7] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="font-hand text-lg text-[#fde0e8]">
          Students: go to this address on your iPad
        </p>
        <p className="font-serif text-2xl font-bold">
          {origin ? origin.replace(/^https?:\/\//, "") : "(this site)"}/join
        </p>
      </div>
      <div className="text-center">
        <p className="font-hand text-lg text-[#fde0e8]">Room code</p>
        <p className="font-mono text-5xl font-black tracking-[0.3em]">{code}</p>
      </div>
      <div className="text-right">
        <p className="font-hand text-lg text-[#fde0e8]">Joined</p>
        <p className="font-mono font-black text-4xl">{playerCount}</p>
      </div>
    </div>
  );
}
