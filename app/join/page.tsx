"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const BUILD_ID =
  process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local";

export default function JoinEntry() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const go = () => {
    const c = code.trim().toUpperCase();
    if (c.length >= 4) router.push(`/join/${c}`);
  };
  const [health, setHealth] = useState<string>("");
  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) =>
        setHealth(d.backend === "upstash" ? "✓ server ready" : "⚠ server: " + d.backend)
      )
      .catch(() => setHealth("⚠ cannot reach server"));
  }, []);
  return (
    <div className="min-h-screen flex flex-col">
      <div className="checker-border h-6" />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 border-4 border-[#c8264f] max-w-md w-full text-center">
          <p className="font-hand text-2xl text-[#c8264f]">Game On!</p>
          <h1 className="font-serif text-4xl font-black text-[#2a1a1f] mt-1">
            Join a Game
          </h1>
          <p className="text-[#5a4048] mt-2">
            Enter the 5-letter code from the teacher&apos;s screen.
          </p>
          <input
            value={code}
            onChange={(e) =>
              setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5))
            }
            onKeyDown={(e) => e.key === "Enter" && go()}
            placeholder="ABCDE"
            autoFocus
            className="mt-6 w-full px-4 py-4 rounded-xl border-4 border-[#fde0e8] focus:outline-none focus:border-[#c8264f] text-center text-4xl font-mono tracking-[0.5em] font-bold"
          />
          <button
            onClick={go}
            disabled={code.length < 4}
            className="mt-4 w-full px-6 py-3 rounded-full bg-[#c8264f] text-[#fdf3e7] font-semibold text-lg hover:bg-[#b01f44] disabled:opacity-40"
          >
            Join →
          </button>
          <p className="mt-4 text-xs text-[#5a4048]">
            build {BUILD_ID} · {health}
          </p>
        </div>
      </main>
      <div className="checker-border h-6" />
    </div>
  );
}
