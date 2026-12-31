"use client";

import { useState } from "react";
import Link from "next/link";
import { GAMES, SECTIONS } from "./games";

export default function Home() {
  const [q, setQ] = useState("");
  const [connectedOnly, setConnectedOnly] = useState(false);
  const filtered = GAMES.filter((g) => {
    if (connectedOnly && !g.connected) return false;
    return `${g.name} ${g.tagline}`.toLowerCase().includes(q.toLowerCase());
  });

  return (
    <div className="min-h-screen flex flex-col">
      <div className="checker-border h-6" />

      <header className="bg-[#c8264f] text-[#fdf3e7]">
        <div className="max-w-6xl mx-auto px-6 py-8 text-center">
          <p className="font-hand text-2xl text-[#fde0e8]">
            Mrs. Crichton&apos;s 5th Grade
          </p>
          <h1 className="font-serif text-6xl sm:text-7xl leading-none font-black tracking-tight mt-1">
            Game On!
          </h1>
          <p className="font-hand text-2xl mt-2 text-[#fde0e8]">
            Project it. Play it. Or let students join on iPads.
          </p>
        </div>
      </header>

      <div className="checker-border h-6" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        <section className="mb-6 bg-white rounded-2xl p-5 border-2 border-[#fde0e8] shadow-sm">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search games..."
            className="w-full px-4 py-3 rounded-lg border-2 border-[#fde0e8] focus:outline-none focus:border-[#c8264f] text-lg"
          />
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <button
              onClick={() => setConnectedOnly((v) => !v)}
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                connectedOnly
                  ? "bg-[#c8264f] text-[#fdf3e7]"
                  : "bg-[#fde0e8] text-[#c8264f]"
              }`}
            >
              📱 iPad games only
            </button>
            <Link
              href="/join"
              className="px-4 py-2 rounded-full text-sm font-semibold bg-[#2a1a1f] text-[#fdf3e7] hover:bg-black"
            >
              → Student Join Page
            </Link>
            <span className="text-sm text-[#5a4048] flex-1">
              Pick a game → press <span className="font-semibold">Big Screen</span> to
              share with the projector. For iPad games, students go to{" "}
              <span className="font-mono bg-[#fde0e8] px-2 rounded">/join</span> and
              enter the room code.
            </span>
          </div>
        </section>

        {SECTIONS.map((section) => {
          const games = filtered.filter((g) => g.section === section);
          if (games.length === 0) return null;
          return (
            <section key={section} className="mb-10">
              <div className="bg-[#c8264f] text-[#fdf3e7] rounded-2xl px-6 py-4 mb-4">
                <p className="font-hand text-lg text-[#fde0e8]">
                  {games.length} game{games.length === 1 ? "" : "s"}
                </p>
                <h2 className="font-serif text-3xl font-black">{section}</h2>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {games.map((g) => (
                  <Link
                    key={g.id}
                    href={`/play/${g.id}`}
                    className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] shadow-sm hover:border-[#c8264f] hover:shadow-md transition group flex flex-col relative"
                  >
                    {g.connected && (
                      <div className="absolute top-3 right-3 bg-[#2a1a1f] text-[#fdf3e7] text-xs px-2 py-1 rounded-full font-semibold">
                        📱 iPad
                      </div>
                    )}
                    <div className="text-5xl">{g.icon}</div>
                    <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-[#fde0e8] text-[#c8264f] font-semibold uppercase w-fit">
                      {g.playerCount}
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-[#2a1a1f] mt-2 group-hover:text-[#c8264f]">
                      {g.name}
                    </h3>
                    <p className="text-sm text-[#5a4048] mt-1 flex-1">{g.tagline}</p>
                    <div className="mt-4 px-4 py-2 rounded-full bg-[#c8264f] text-[#fdf3e7] text-center font-semibold group-hover:bg-[#b01f44]">
                      ▶ Play Now
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <p className="text-center text-[#5a4048] py-12">
            No games match that search.
          </p>
        )}
      </main>

      <div className="checker-border h-6" />
      <footer className="bg-[#c8264f] text-[#fde0e8] py-6 text-center text-sm">
        <p className="font-hand text-xl">Made with love for Grandma Crichton 💌</p>
        <p className="opacity-80 mt-1">
          Every game runs right here · Swap question packs or edit anytime · iPad games
          use your laptop as the host over WiFi
        </p>
      </footer>
    </div>
  );
}
