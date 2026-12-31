"use client";

import { useState } from "react";
import Link from "next/link";
import { GAMES } from "../../games";
import {
  Kahoot,
  SpinnerWheel,
  FourCorners,
  BeatTheClock,
  QuizShow,
  GrudgeBall,
  Mystery,
  GuessWord,
  Bingo,
  Matching,
  Sorting,
  Snowball,
  SpellingBee,
  LabelIt,
  ClassroomStore,
  Timeline,
  EscapeRoomGame,
} from "../../game-components";

const RENDERERS: Record<string, React.ComponentType> = {
  kahoot: Kahoot,
  spinner: SpinnerWheel,
  "four-corners": FourCorners,
  "beat-the-clock": BeatTheClock,
  "quiz-show": QuizShow,
  "grudge-ball": GrudgeBall,
  mystery: Mystery,
  "guess-word": GuessWord,
  bingo: Bingo,
  matching: Matching,
  sorting: Sorting,
  snowball: Snowball,
  "spelling-bee": SpellingBee,
  "label-it": LabelIt,
  "classroom-store": ClassroomStore,
  timeline: Timeline,
  "escape-room": EscapeRoomGame,
};

export default function PlayClient({ id }: { id: string }) {
  const meta = GAMES.find((g) => g.id === id);
  const Game = RENDERERS[id];
  const [fs, setFs] = useState(false);

  if (!meta || !Game) {
    return (
      <div className="p-8 text-center">
        <p className="font-serif text-2xl">Game not found.</p>
        <Link href="/" className="text-[#c8264f] underline mt-4 inline-block">
          ← Back to library
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="checker-border h-6 no-print" />

      <header className="bg-[#c8264f] text-[#fdf3e7] no-print">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-full bg-[#e23b6b] text-[#fdf3e7] text-sm font-semibold hover:bg-[#d82e5f]"
          >
            ← All Games
          </Link>
          <div className="flex-1 text-center">
            <p className="font-hand text-lg text-[#fde0e8]">
              {meta.section} {meta.connected && "· 📱 iPad-ready"}
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-black">
              {meta.icon} {meta.name}
            </h1>
          </div>
          <button
            onClick={() => setFs((v) => !v)}
            className="px-4 py-2 rounded-full bg-[#e23b6b] text-[#fdf3e7] text-sm font-semibold hover:bg-[#d82e5f]"
          >
            {fs ? "↙ Minimize" : "⛶ Big Screen"}
          </button>
        </div>
      </header>

      <div className="checker-border h-6 no-print" />

      <main
        className={`flex-1 w-full ${
          fs ? "max-w-[1600px] px-4 sm:px-8" : "max-w-5xl px-6"
        } mx-auto py-8`}
      >
        <Game />
      </main>

      <div className="checker-border h-6 no-print" />
    </div>
  );
}
