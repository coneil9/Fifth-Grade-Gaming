"use client";

import { useEffect, useMemo, useState } from "react";
import {
  QA_PACKS,
  MCQ_PACKS,
  MYSTERY_PACKS,
  WORD_PACKS,
  BINGO_PACKS,
  MATCHING_PACKS,
  SORTING_PACKS,
  QUIZSHOW_PACKS,
  SPELLING_PACKS,
  LABEL_PACKS,
  STORE_PACKS,
  TIMELINE_PACKS,
  ESCAPE_PACKS,
  type QA,
  type MCQ,
  type Clue,
  type Pair,
  type Category,
  type Pack,
  type SpellingWord,
  type LabelDiagram,
  type StoreItem,
  type TimelineEvent,
  type EscapeRoom,
} from "./games";
import { useHostSession, JoinBanner } from "./host-bar";
import { usePacks, PackManager } from "./pack-manager";

function useStored<T>(key: string, initial: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(initial);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setV(JSON.parse(raw));
    } catch {}
  }, [key]);
  const update = (next: T) => {
    setV(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };
  return [v, update];
}

/* Backwards-compatible wrapper around usePacks so game components keep the
   same { packIdx, setPackIdx, data, setData, packs } shape. */
function usePack<T>(storageKey: string, builtins: Pack<T>[]) {
  const mgr = usePacks<T>(storageKey, builtins);
  return {
    packIdx: mgr.active,
    setPackIdx: mgr.setActive,
    data: mgr.items,
    setData: mgr.setItems,
    packs: mgr.packs,
    _manager: mgr,
  };
}

const btn =
  "px-5 py-2.5 rounded-full font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed";
const btnPrimary = `${btn} bg-[#c8264f] text-[#fdf3e7] hover:bg-[#b01f44]`;
const btnSecondary = `${btn} bg-[#fde0e8] text-[#c8264f] hover:bg-[#f6c7d4]`;
const btnGhost = `${btn} bg-white border-2 border-[#fde0e8] text-[#c8264f] hover:border-[#c8264f]`;

/* Legacy signature preserved; now renders PackManager so every game gets
   add/rename/delete/duplicate. Side-effect onChange still fires. */
function PackPicker<T>({
  manager,
  onChange,
}: {
  packs?: Pack<T>[]; // ignored — kept for compat
  value?: number;   // ignored — kept for compat
  onChange?: (i: number) => void;
  onRevertDefaults?: () => void;
  manager?: ReturnType<typeof usePacks<T>>;
}) {
  // Fire onChange side effects whenever manager.active changes
  const activeRef = useMemo(() => ({ last: manager?.active ?? -1 }), [manager]);
  useEffect(() => {
    if (!manager) return;
    if (activeRef.last !== manager.active && activeRef.last !== -1) {
      onChange?.(manager.active);
    }
    activeRef.last = manager.active;
  }, [manager?.active, manager, onChange, activeRef]);

  if (!manager) return null;
  return <PackManager manager={manager} />;
}

// Unused placeholder kept to avoid dead-code churn in old blocks.
function _OldPackPicker<T>({
  packs,
  value,
  onChange,
  onRevertDefaults,
}: {
  packs: Pack<T>[];
  value: number;
  onChange: (i: number) => void;
  onRevertDefaults: () => void;
}) {
  return (
    <div className="bg-white rounded-2xl p-4 border-2 border-[#fde0e8] flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2 items-center">
        <span className="font-hand text-xl text-[#c8264f]">Question pack:</span>
        {packs.map((p, i) => (
          <button
            key={p.name}
            onClick={() => onChange(i)}
            className={`px-3 py-1.5 rounded-full text-sm font-semibold ${
              value === i
                ? "bg-[#c8264f] text-[#fdf3e7]"
                : "bg-[#fde0e8] text-[#c8264f] hover:bg-[#f6c7d4]"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>
      <button className={btnGhost} onClick={onRevertDefaults}>
        ↻ Reset pack to defaults
      </button>
    </div>
  );
}

/* ═════════════════════════════════════════════
   KAHOOT-STYLE CLASSROOM QUIZ (connected)
   ═════════════════════════════════════════════ */

export function Kahoot() {
  const packSys = usePack<MCQ>("g.kahoot", MCQ_PACKS.kahoot);
  const [timeLimit, setTimeLimit] = useStored<number>("g.kahoot.time", 20);
  const [showEdit, setShowEdit] = useState(false);
  const host = useHostSession("kahoot");
  const [idx, setIdx] = useState(0);
  const [tick, setTick] = useState(0);

  // Tick for countdown display
  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 250);
    return () => clearInterval(t);
  }, []);

  const q = packSys.data[idx];
  const roomState = host.room?.state;

  const sendQuestion = () => {
    if (!q) return;
    host.push({
      phase: "question",
      questionIndex: idx,
      prompt: q.q,
      choices: q.choices,
      correctIndex: q.correctIndex,
      startedAt: Date.now(),
      timeLimitMs: timeLimit * 1000,
    });
  };

  const revealAnswer = () => {
    if (!q) return;
    host.push({
      phase: "reveal",
      questionIndex: idx,
      prompt: q.q,
      choices: q.choices,
      correctIndex: q.correctIndex,
    });
  };

  const nextQuestion = () => {
    setIdx((i) => Math.min(i + 1, packSys.data.length - 1));
    host.push({ phase: "lobby" });
  };

  const endGame = () => {
    host.push({ phase: "ended" });
  };

  const backToLobby = () => {
    setIdx(0);
    host.push({ phase: "lobby" });
  };

  // Auto-reveal when time runs out
  useEffect(() => {
    if (!roomState || roomState.phase !== "question") return;
    const elapsed = Date.now() - roomState.startedAt;
    if (elapsed >= roomState.timeLimitMs) {
      revealAnswer();
    }
  }, [tick, roomState]);

  const secondsLeft =
    roomState?.phase === "question"
      ? Math.max(
          0,
          Math.ceil((roomState.timeLimitMs - (Date.now() - roomState.startedAt)) / 1000)
        )
      : null;

  const COLORS = ["#c8264f", "#2563eb", "#eab308", "#16a34a"];
  const SHAPES = ["▲", "◆", "●", "■"];

  return (
    <div className="space-y-5">
      {!host.session ? (
        <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f] text-center">
          <p className="font-hand text-2xl text-[#c8264f]">Start a Live Game</p>
          <p className="text-[#5a4048] mt-2">
            Press start and your students can join on their iPads with the room code.
          </p>
          <button className={`${btnPrimary} mt-4`} onClick={host.startRoom}>
            ▶ Create Room & Start
          </button>
        </div>
      ) : (
        <>
          <JoinBanner
            code={host.session.code}
            playerCount={host.room?.players.length ?? 0}
          />

          {roomState?.phase === "lobby" && (
            <div className="bg-white rounded-2xl p-6 border-2 border-[#fde0e8]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-hand text-xl text-[#c8264f]">
                  Waiting room — question {idx + 1} of {packSys.data.length}
                </p>
                <div className="flex gap-2">
                  <button className={btnGhost} onClick={host.endRoom}>
                    End room
                  </button>
                  <button className={btnPrimary} onClick={sendQuestion} disabled={!q}>
                    ▶ Start Question {idx + 1}
                  </button>
                </div>
              </div>
              <div className="mt-4 text-sm text-[#5a4048]">
                Question preview:{" "}
                <span className="font-semibold text-[#2a1a1f]">
                  {q?.q ?? "—"}
                </span>
              </div>
            </div>
          )}

          {roomState?.phase === "question" && (
            <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f]">
              <div className="flex items-center justify-between">
                <p className="font-hand text-xl text-[#c8264f]">
                  Question {idx + 1} of {packSys.data.length}
                </p>
                <div className="bg-[#2a1a1f] text-[#fdf3e7] px-4 py-2 rounded-full font-mono font-black text-2xl">
                  {secondsLeft}s
                </div>
              </div>
              <p className="font-serif text-3xl sm:text-4xl font-black text-[#2a1a1f] mt-4 text-center">
                {roomState.prompt}
              </p>
              <div className="grid grid-cols-2 gap-3 mt-6">
                {(roomState.choices ?? []).map((c, i) => (
                  <div
                    key={i}
                    className="rounded-2xl p-5 text-white flex items-center gap-4 shadow-lg"
                    style={{ background: COLORS[i] }}
                  >
                    <span className="text-5xl">{SHAPES[i]}</span>
                    <span className="font-serif text-2xl font-bold">{c}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <p className="text-sm text-[#5a4048]">
                  Answers in:{" "}
                  <span className="font-bold">
                    {host.room?.players.filter(
                      (p) => p.lastAnswerQ === idx
                    ).length ?? 0}{" "}
                    / {host.room?.players.length ?? 0}
                  </span>
                </p>
                <button className={btnPrimary} onClick={revealAnswer}>
                  Reveal Answer
                </button>
              </div>
            </div>
          )}

          {roomState?.phase === "reveal" && (
            <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f]">
              <p className="font-hand text-xl text-[#c8264f] text-center">
                The answer is…
              </p>
              <p className="font-serif text-4xl font-black text-[#2a1a1f] text-center mt-2">
                {q?.choices[q.correctIndex]}
              </p>
              <div className="grid grid-cols-2 gap-3 mt-5">
                {q?.choices.map((c, i) => {
                  const n =
                    host.room?.players.filter(
                      (p) => p.lastAnswerQ === idx && p.lastAnswer === i
                    ).length ?? 0;
                  const isCorrect = i === q.correctIndex;
                  return (
                    <div
                      key={i}
                      className={`rounded-xl p-4 text-white ${
                        isCorrect ? "ring-4 ring-yellow-300" : "opacity-70"
                      }`}
                      style={{ background: COLORS[i] }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{SHAPES[i]}</span>
                        <span className="font-mono font-black text-2xl">{n}</span>
                      </div>
                      <p className="font-semibold mt-1">{c}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex justify-center gap-2">
                {idx < packSys.data.length - 1 ? (
                  <button className={btnPrimary} onClick={nextQuestion}>
                    Next Question →
                  </button>
                ) : (
                  <button className={btnPrimary} onClick={endGame}>
                    🏆 End Game
                  </button>
                )}
              </div>
            </div>
          )}

          {roomState?.phase === "ended" && (
            <div className="bg-[#c8264f] text-[#fdf3e7] rounded-2xl p-8 text-center">
              <p className="font-hand text-3xl">🎉 Game Over!</p>
              <div className="mt-4 flex justify-center gap-2">
                <button className={btnSecondary} onClick={backToLobby}>
                  ↻ Play Again
                </button>
                <button
                  className={`${btn} bg-white text-[#c8264f] hover:bg-[#fde0e8]`}
                  onClick={host.endRoom}
                >
                  End Room
                </button>
              </div>
            </div>
          )}

          {/* Always-visible live scoreboard — this is the Kahoot-style display */}
          <LivePlayerBoard
            players={host.room?.players ?? []}
            currentQIdx={roomState?.phase === "question" ? idx : undefined}
            dark={roomState?.phase === "ended"}
          />
        </>
      )}

      <PackPicker manager={packSys._manager} />

      <div className="bg-white rounded-2xl p-4 border-2 border-[#fde0e8] flex items-center gap-3">
        <span className="font-hand text-lg text-[#c8264f]">
          Seconds per question:
        </span>
        <input
          type="number"
          min={5}
          max={60}
          value={timeLimit}
          onChange={(e) => setTimeLimit(Number(e.target.value))}
          className="w-24 px-3 py-1 border-2 border-[#fde0e8] rounded"
        />
      </div>

      <div className="flex justify-center">
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit Questions"}
        </button>
      </div>

      {showEdit && <MCQEditor data={packSys.data} onChange={packSys.setData} />}
    </div>
  );
}

/* Big live scoreboard — always visible on the teacher's screen.
   Shows every connected student with name, score, team, and whether
   they've answered the current question. */
function LivePlayerBoard({
  players,
  currentQIdx,
  dark,
  compact,
}: {
  players: Array<{
    id: string;
    name: string;
    score: number;
    team?: string;
    lastAnswerQ?: number;
    lastAnswerCorrect?: boolean;
  }>;
  currentQIdx?: number;
  dark?: boolean;
  compact?: boolean;
}) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  if (sorted.length === 0) {
    return (
      <div
        className={`rounded-2xl p-5 text-center ${
          dark ? "bg-white/10 text-[#fde0e8]" : "bg-[#fde0e8] text-[#c8264f]"
        }`}
      >
        <p className="font-hand text-xl">No students joined yet…</p>
        <p className="text-sm mt-1 opacity-80">
          Tell them to go to <span className="font-mono font-bold">/join</span> on their iPads.
        </p>
      </div>
    );
  }

  const avatarColors = [
    "#c8264f", "#2563eb", "#eab308", "#16a34a",
    "#9333ea", "#ea580c", "#0891b2", "#be185d",
  ];

  return (
    <div
      className={`rounded-2xl p-5 ${
        dark ? "bg-white/10" : "bg-white border-2 border-[#fde0e8]"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <p
          className={`font-hand text-2xl ${
            dark ? "text-[#fde0e8]" : "text-[#c8264f]"
          }`}
        >
          🏆 Live Scoreboard
        </p>
        <p
          className={`text-sm font-semibold ${
            dark ? "text-[#fde0e8]" : "text-[#5a4048]"
          }`}
        >
          {players.length} player{players.length === 1 ? "" : "s"}
        </p>
      </div>
      <ol
        className={`grid gap-2 ${
          compact ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"
        }`}
      >
        {sorted.map((p, i) => {
          const avatar = avatarColors[i % avatarColors.length];
          const answered =
            currentQIdx !== undefined && p.lastAnswerQ === currentQIdx;
          const isTop = i === 0 && p.score > 0;
          return (
            <li
              key={p.id}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl ${
                isTop
                  ? dark
                    ? "bg-yellow-400/30 ring-2 ring-yellow-300"
                    : "bg-yellow-100 ring-2 ring-yellow-400"
                  : dark
                  ? "bg-white/5"
                  : "bg-[#fde0e8]"
              }`}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-serif font-black text-lg shrink-0"
                style={{ background: avatar }}
              >
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span
                    className={`font-semibold truncate ${
                      dark ? "text-[#fdf3e7]" : "text-[#2a1a1f]"
                    }`}
                  >
                    {isTop && "👑 "}
                    {p.name}
                  </span>
                  {answered && (
                    <span
                      className={`text-xs px-1.5 rounded ${
                        dark ? "bg-white/20 text-[#fdf3e7]" : "bg-[#c8264f] text-white"
                      }`}
                    >
                      ✓
                    </span>
                  )}
                </div>
                {p.team && (
                  <p
                    className={`text-xs ${
                      dark ? "text-[#fde0e8]/70" : "text-[#5a4048]"
                    }`}
                  >
                    {p.team}
                  </p>
                )}
              </div>
              <div
                className={`font-mono font-black text-xl ${
                  dark ? "text-[#fdf3e7]" : "text-[#c8264f]"
                }`}
              >
                {p.score}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ═════════════════════════════════════════════
   SPINNER WHEEL (projector only)
   ═════════════════════════════════════════════ */

export function SpinnerWheel() {
  const packSys = usePack<QA>("g.spinner", QA_PACKS.spinner);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [picked, setPicked] = useState<QA | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const spin = () => {
    setPicked(null);
    setShowAnswer(false);
    setSpinning(true);
    const idx = Math.floor(Math.random() * packSys.data.length);
    const slice = 360 / packSys.data.length;
    const landing = 360 * 6 + (360 - idx * slice) - slice / 2;
    setRotation(rotation + landing);
    setTimeout(() => {
      setSpinning(false);
      setPicked(packSys.data[idx]);
    }, 3200);
  };

  const colors = ["#c8264f", "#e23b6b", "#f06a92", "#f6c7d4"];

  return (
    <div className="space-y-6">
      <PackPicker manager={packSys._manager} onChange={packSys.setPackIdx} />
      <div className="flex justify-center">
        <div className="relative w-[320px] h-[320px] sm:w-[440px] sm:h-[440px]">
          <div
            className="absolute inset-0 rounded-full border-8 border-[#c8264f] shadow-xl overflow-hidden transition-transform ease-out"
            style={{
              transform: `rotate(${rotation}deg)`,
              transitionDuration: spinning ? "3200ms" : "0ms",
            }}
          >
            {packSys.data.map((_, i) => {
              const slice = 360 / packSys.data.length;
              const angle = slice * i;
              return (
                <div
                  key={i}
                  className="absolute left-1/2 top-1/2 origin-top-left flex items-center justify-center"
                  style={{
                    width: "50%",
                    height: "50%",
                    transform: `rotate(${angle}deg) skewY(${90 - slice}deg)`,
                    background: colors[i % colors.length],
                  }}
                >
                  <span
                    className="text-[#fdf3e7] font-bold text-sm"
                    style={{
                      transform: `skewY(${slice - 90}deg) rotate(${slice / 2}deg) translate(60%, -20px)`,
                    }}
                  >
                    {i + 1}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-[#fdf3e7] rounded-full border-4 border-[#c8264f] flex items-center justify-center font-serif font-black text-2xl text-[#c8264f] z-10">
            {packSys.data.length}
          </div>
          <div
            className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 z-20"
            style={{
              borderLeft: "18px solid transparent",
              borderRight: "18px solid transparent",
              borderTop: "34px solid #2a1a1f",
            }}
          />
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button className={btnPrimary} onClick={spin} disabled={spinning}>
          {spinning ? "Spinning..." : "🎡 SPIN"}
        </button>
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit Questions"}
        </button>
      </div>

      {picked && !spinning && (
        <div className="bg-white rounded-2xl p-6 border-2 border-[#c8264f] shadow-lg max-w-2xl mx-auto text-center">
          <p className="font-hand text-2xl text-[#c8264f]">Question</p>
          <p className="text-2xl sm:text-3xl text-[#2a1a1f] mt-2 font-semibold">
            {picked.q}
          </p>
          {showAnswer ? (
            <p className="mt-5 text-xl text-[#c8264f] font-bold">
              Answer: {picked.a}
            </p>
          ) : (
            <button
              className={`${btnSecondary} mt-5`}
              onClick={() => setShowAnswer(true)}
            >
              Show Answer
            </button>
          )}
        </div>
      )}

      {showEdit && <QAEditor data={packSys.data} onChange={packSys.setData} />}
    </div>
  );
}

/* ═════════════════════════════════════════════
   FOUR CORNERS (connected)
   ═════════════════════════════════════════════ */

export function FourCorners() {
  const packSys = usePack<MCQ>("g.fourcorners", MCQ_PACKS.fourCorners);
  const host = useHostSession("four-corners");
  const [idx, setIdx] = useState(0);
  const [tick, setTick] = useState(0);
  const [showEdit, setShowEdit] = useState(false);
  const [timeLimit, setTimeLimit] = useStored<number>("g.fc.time", 20);

  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 300);
    return () => clearInterval(t);
  }, []);

  const q = packSys.data[idx];
  const roomState = host.room?.state;
  const corners = ["A", "B", "C", "D"];
  const colors = ["#c8264f", "#2563eb", "#eab308", "#16a34a"];

  const sendQuestion = () => {
    if (!q) return;
    host.push({
      phase: "question",
      questionIndex: idx,
      prompt: q.q,
      choices: q.choices,
      correctIndex: q.correctIndex,
      startedAt: Date.now(),
      timeLimitMs: timeLimit * 1000,
    });
  };

  const revealAnswer = () => {
    if (!q) return;
    host.push({
      phase: "reveal",
      questionIndex: idx,
      prompt: q.q,
      choices: q.choices,
      correctIndex: q.correctIndex,
    });
  };

  const nextQuestion = () => {
    setIdx((i) => (i + 1) % packSys.data.length);
    host.push({ phase: "lobby" });
  };

  const endGame = () => host.push({ phase: "ended" });
  const backToLobby = () => {
    setIdx(0);
    host.push({ phase: "lobby" });
  };

  // Auto-reveal when time runs out
  useEffect(() => {
    if (!roomState || roomState.phase !== "question") return;
    const elapsed = Date.now() - roomState.startedAt;
    if (elapsed >= roomState.timeLimitMs) {
      revealAnswer();
    }
  }, [tick, roomState]);

  const secondsLeft =
    roomState?.phase === "question"
      ? Math.max(
          0,
          Math.ceil((roomState.timeLimitMs - (Date.now() - roomState.startedAt)) / 1000)
        )
      : null;

  if (!q) return <p className="text-center">No questions. Add some below.</p>;

  return (
    <div className="space-y-5">
      {!host.session ? (
        <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f] text-center">
          <p className="font-hand text-2xl text-[#c8264f]">Start a Four Corners Game</p>
          <p className="text-[#5a4048] mt-2">
            Projector shows A/B/C/D corners. Students tap their answer on iPad
            (or walk to the physical corner).
          </p>
          <button className={`${btnPrimary} mt-4`} onClick={host.startRoom}>
            ▶ Create Room & Start
          </button>
        </div>
      ) : (
        <>
          <JoinBanner
            code={host.session.code}
            playerCount={host.room?.players.length ?? 0}
          />

          {roomState?.phase === "lobby" && (
            <div className="bg-white rounded-2xl p-6 border-2 border-[#fde0e8]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-hand text-xl text-[#c8264f]">
                    Question {idx + 1} of {packSys.data.length}
                  </p>
                  <p className="text-sm text-[#5a4048]">
                    Preview: <span className="font-semibold">{q.q}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className={btnGhost} onClick={host.endRoom}>
                    End room
                  </button>
                  <button className={btnPrimary} onClick={sendQuestion} disabled={!q}>
                    ▶ Show Question {idx + 1}
                  </button>
                </div>
              </div>
            </div>
          )}

          {(roomState?.phase === "question" || roomState?.phase === "reveal") && (
            <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f]">
              <div className="flex items-center justify-between">
                <p className="font-hand text-xl text-[#c8264f]">
                  Q {idx + 1} / {packSys.data.length}
                </p>
                {roomState.phase === "question" && secondsLeft !== null && (
                  <div className="bg-[#2a1a1f] text-[#fdf3e7] px-4 py-2 rounded-full font-mono font-black text-2xl">
                    {secondsLeft}s
                  </div>
                )}
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-black text-[#2a1a1f] mt-4 text-center">
                {q.q}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 mt-6">
                {q.choices.map((c, i) => {
                  const isCorrect =
                    roomState.phase === "reveal" && i === q.correctIndex;
                  const isWrong =
                    roomState.phase === "reveal" && i !== q.correctIndex;
                  const votes =
                    host.room?.players.filter(
                      (p) => p.lastAnswerQ === idx && p.lastAnswer === i
                    ).length ?? 0;
                  return (
                    <div
                      key={i}
                      className={`rounded-2xl p-5 sm:p-8 text-white shadow-lg transition relative ${
                        isCorrect ? "ring-8 ring-yellow-300 scale-105" : ""
                      } ${isWrong ? "opacity-40" : ""}`}
                      style={{ background: colors[i] }}
                    >
                      <p className="font-serif text-4xl sm:text-6xl font-black opacity-70">
                        {corners[i]}
                      </p>
                      <p className="text-lg sm:text-xl font-semibold mt-2">{c}</p>
                      <div className="absolute top-3 right-3 bg-black/30 rounded-full px-3 py-1 font-mono font-bold">
                        {votes}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <p className="text-sm text-[#5a4048]">
                  {
                    host.room?.players.filter((p) => p.lastAnswerQ === idx)
                      .length ?? 0
                  }{" "}
                  / {host.room?.players.length ?? 0} answered
                </p>
                <div className="flex gap-2">
                  {roomState.phase === "question" && (
                    <button className={btnPrimary} onClick={revealAnswer}>
                      Reveal Answer
                    </button>
                  )}
                  {roomState.phase === "reveal" && (
                    <>
                      <button className={btnGhost} onClick={endGame}>
                        End game
                      </button>
                      <button className={btnPrimary} onClick={nextQuestion}>
                        Next Question →
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {roomState?.phase === "ended" && (
            <div className="bg-[#c8264f] text-[#fdf3e7] rounded-2xl p-8 text-center">
              <p className="font-hand text-3xl">🎉 Game Over!</p>
              <div className="mt-4 flex justify-center gap-2">
                <button className={btnSecondary} onClick={backToLobby}>
                  ↻ Play Again
                </button>
                <button
                  className={`${btn} bg-white text-[#c8264f] hover:bg-[#fde0e8]`}
                  onClick={host.endRoom}
                >
                  End Room
                </button>
              </div>
            </div>
          )}

          <LivePlayerBoard
            players={host.room?.players ?? []}
            currentQIdx={roomState?.phase === "question" ? idx : undefined}
            dark={roomState?.phase === "ended"}
          />
        </>
      )}

      <PackManager manager={packSys._manager} />

      <div className="bg-white rounded-2xl p-4 border-2 border-[#fde0e8] flex items-center gap-3">
        <span className="font-hand text-lg text-[#c8264f]">
          Seconds per question:
        </span>
        <input
          type="number"
          min={5}
          max={90}
          value={timeLimit}
          onChange={(e) => setTimeLimit(Number(e.target.value))}
          className="w-24 px-3 py-1 border-2 border-[#fde0e8] rounded"
        />
      </div>

      <div className="flex justify-center">
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit Questions"}
        </button>
      </div>

      {showEdit && <MCQEditor data={packSys.data} onChange={packSys.setData} />}
    </div>
  );
}

/* ═════════════════════════════════════════════
   BEAT THE CLOCK (connected — each student races solo)
   ═════════════════════════════════════════════ */

export function BeatTheClock() {
  const packSys = usePack<MCQ>("g.beat.mcq", MCQ_PACKS.beatTheClock);
  const [timeLimit, setTimeLimit] = useStored<number>("g.beat.time", 10);
  const host = useHostSession("beat-the-clock");
  const [idx, setIdx] = useState(0);
  const [tick, setTick] = useState(0);
  const [showEdit, setShowEdit] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 250);
    return () => clearInterval(t);
  }, []);

  const q = packSys.data[idx];
  const roomState = host.room?.state;

  const sendQuestion = () => {
    if (!q) return;
    host.push({
      phase: "question",
      questionIndex: idx,
      prompt: q.q,
      choices: q.choices,
      correctIndex: q.correctIndex,
      startedAt: Date.now(),
      timeLimitMs: timeLimit * 1000,
    });
  };

  const revealAnswer = () => {
    if (!q) return;
    host.push({
      phase: "reveal",
      questionIndex: idx,
      prompt: q.q,
      choices: q.choices,
      correctIndex: q.correctIndex,
    });
  };

  const nextQuestion = () => {
    const nextIdx = idx + 1;
    if (nextIdx >= packSys.data.length) {
      host.push({ phase: "ended" });
      return;
    }
    setIdx(nextIdx);
    // Auto-send next question immediately (that's the "beat the clock" feel)
    const nq = packSys.data[nextIdx];
    host.push({
      phase: "question",
      questionIndex: nextIdx,
      prompt: nq.q,
      choices: nq.choices,
      correctIndex: nq.correctIndex,
      startedAt: Date.now(),
      timeLimitMs: timeLimit * 1000,
    });
  };

  const endGame = () => host.push({ phase: "ended" });
  const backToLobby = () => {
    setIdx(0);
    host.push({ phase: "lobby" });
  };

  // Auto-reveal + auto-advance when time runs out
  useEffect(() => {
    if (!roomState || roomState.phase !== "question") return;
    const elapsed = Date.now() - roomState.startedAt;
    if (elapsed >= roomState.timeLimitMs) {
      revealAnswer();
    }
  }, [tick, roomState]);

  // After 3 seconds of reveal, auto-advance
  const [revealStart, setRevealStart] = useState<number | null>(null);
  useEffect(() => {
    if (roomState?.phase === "reveal") {
      if (!revealStart) setRevealStart(Date.now());
      else if (Date.now() - revealStart > 3000) {
        setRevealStart(null);
        nextQuestion();
      }
    } else {
      setRevealStart(null);
    }
  }, [tick, roomState?.phase]);

  const secondsLeft =
    roomState?.phase === "question"
      ? Math.max(
          0,
          Math.ceil((roomState.timeLimitMs - (Date.now() - roomState.startedAt)) / 1000)
        )
      : null;

  const COLORS = ["#c8264f", "#2563eb", "#eab308", "#16a34a"];
  const SHAPES = ["▲", "◆", "●", "■"];
  const answeredCount =
    roomState?.phase === "question"
      ? host.room?.players.filter((p) => p.lastAnswerQ === idx).length ?? 0
      : 0;

  return (
    <div className="space-y-5">
      {!host.session ? (
        <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f] text-center">
          <p className="font-hand text-2xl text-[#c8264f]">Start a Beat-the-Clock Race</p>
          <p className="text-[#5a4048] mt-2">
            Rapid-fire questions · 10 seconds each · first to answer fastest wins.
            Students join on iPads.
          </p>
          <button className={`${btnPrimary} mt-4`} onClick={host.startRoom}>
            ▶ Create Room & Start
          </button>
        </div>
      ) : (
        <>
          <JoinBanner
            code={host.session.code}
            playerCount={host.room?.players.length ?? 0}
          />

          {roomState?.phase === "lobby" && (
            <div className="bg-white rounded-2xl p-6 border-2 border-[#fde0e8]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-hand text-xl text-[#c8264f]">
                    Ready to start the race?
                  </p>
                  <p className="text-sm text-[#5a4048]">
                    {packSys.data.length} questions · {timeLimit} seconds each
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className={btnGhost} onClick={host.endRoom}>
                    End room
                  </button>
                  <button className={btnPrimary} onClick={sendQuestion} disabled={!q}>
                    🏁 Start Race
                  </button>
                </div>
              </div>
            </div>
          )}

          {roomState?.phase === "question" && (
            <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f]">
              <div className="flex items-center justify-between">
                <p className="font-hand text-xl text-[#c8264f]">
                  Q {idx + 1} / {packSys.data.length}
                </p>
                <div className="bg-[#2a1a1f] text-[#fdf3e7] px-4 py-2 rounded-full font-mono font-black text-2xl">
                  {secondsLeft}s
                </div>
              </div>
              <p className="font-serif text-3xl sm:text-5xl font-black text-[#2a1a1f] mt-4 text-center">
                {roomState.prompt}
              </p>
              <div className="grid grid-cols-2 gap-3 mt-6">
                {(roomState.choices ?? []).map((c, i) => (
                  <div
                    key={i}
                    className="rounded-2xl p-4 text-white flex items-center gap-3 shadow-lg"
                    style={{ background: COLORS[i] }}
                  >
                    <span className="text-4xl">{SHAPES[i]}</span>
                    <span className="font-serif text-xl font-bold">{c}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-sm text-[#5a4048]">
                {answeredCount} / {host.room?.players.length ?? 0} answered
              </p>
              <div className="flex justify-center gap-2 mt-3">
                <button className={btnGhost} onClick={revealAnswer}>
                  ⏭ Skip to reveal
                </button>
                <button className={btnGhost} onClick={endGame}>
                  ⏹ End race early
                </button>
              </div>
            </div>
          )}

          {roomState?.phase === "reveal" && (
            <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f] text-center">
              <p className="font-hand text-xl text-[#c8264f]">The answer is…</p>
              <p className="font-serif text-4xl font-black text-[#2a1a1f] mt-2">
                {q?.choices[q.correctIndex]}
              </p>
              <p className="text-sm text-[#5a4048] mt-3">
                Next question coming…
              </p>
            </div>
          )}

          {roomState?.phase === "ended" && (
            <div className="bg-[#c8264f] text-[#fdf3e7] rounded-2xl p-8 text-center">
              <p className="font-hand text-3xl">🏁 Race Over!</p>
              <div className="mt-4 flex justify-center gap-2">
                <button className={btnSecondary} onClick={backToLobby}>
                  ↻ Race Again
                </button>
                <button
                  className={`${btn} bg-white text-[#c8264f] hover:bg-[#fde0e8]`}
                  onClick={host.endRoom}
                >
                  End Room
                </button>
              </div>
            </div>
          )}

          <LivePlayerBoard
            players={host.room?.players ?? []}
            currentQIdx={roomState?.phase === "question" ? idx : undefined}
            dark={roomState?.phase === "ended"}
          />
        </>
      )}

      <PackManager manager={packSys._manager} />

      <div className="bg-white rounded-2xl p-4 border-2 border-[#fde0e8] flex items-center gap-3">
        <span className="font-hand text-lg text-[#c8264f]">
          Seconds per question:
        </span>
        <input
          type="number"
          min={5}
          max={60}
          value={timeLimit}
          onChange={(e) => setTimeLimit(Number(e.target.value))}
          className="w-24 px-3 py-1 border-2 border-[#fde0e8] rounded"
        />
      </div>

      <div className="flex justify-center">
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit Questions"}
        </button>
      </div>

      {showEdit && <MCQEditor data={packSys.data} onChange={packSys.setData} />}
    </div>
  );
}

/* ═════════════════════════════════════════════
   SNOWBALL TUG-OF-WAR (connected — students join a team)
   ═════════════════════════════════════════════ */

export function Snowball() {
  const packSys = usePack<MCQ>("g.snowball", MCQ_PACKS.snowball);
  const host = useHostSession("snowball");
  const [idx, setIdx] = useState(0);
  const [pos, setPos] = useStored<number>("g.snowball.pos", 0);
  const [tick, setTick] = useState(0);
  const [showEdit, setShowEdit] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 300);
    return () => clearInterval(t);
  }, []);

  const q = packSys.data[idx % packSys.data.length];
  const roomState = host.room?.state;

  const won =
    pos >= 5 ? "Penguins 🐧" : pos <= -5 ? "Polar Bears 🐻‍❄️" : null;

  const penguins = (host.room?.players ?? []).filter(
    (p) => p.team === "Penguins"
  );
  const bears = (host.room?.players ?? []).filter(
    (p) => p.team === "Polar Bears"
  );

  const sendQuestion = () => {
    if (!q) return;
    host.push({
      phase: "question",
      questionIndex: idx,
      prompt: q.q,
      choices: q.choices,
      correctIndex: q.correctIndex,
      startedAt: Date.now(),
      timeLimitMs: 20_000,
    });
  };

  const revealAndMoveSnowball = () => {
    if (!q || !host.room) return;
    // Majority per team decides who won the round
    const pCorrect = penguins.filter(
      (p) => p.lastAnswerQ === idx && p.lastAnswer === q.correctIndex
    ).length;
    const bCorrect = bears.filter(
      (p) => p.lastAnswerQ === idx && p.lastAnswer === q.correctIndex
    ).length;
    const pPct = penguins.length > 0 ? pCorrect / penguins.length : 0;
    const bPct = bears.length > 0 ? bCorrect / bears.length : 0;

    let delta = 0;
    if (pPct > bPct) delta = 1; // Penguins pull right
    else if (bPct > pPct) delta = -1; // Polar Bears pull left

    const newPos = Math.max(-5, Math.min(5, pos + delta));
    setPos(newPos);

    host.push({
      phase: "reveal",
      questionIndex: idx,
      prompt: q.q,
      choices: q.choices,
      correctIndex: q.correctIndex,
    });
  };

  const nextRound = () => {
    if (won) return;
    setIdx((i) => (i + 1) % packSys.data.length);
    host.push({ phase: "lobby" });
  };

  // Auto-reveal when time runs out
  useEffect(() => {
    if (!roomState || roomState.phase !== "question") return;
    const elapsed = Date.now() - roomState.startedAt;
    if (elapsed >= roomState.timeLimitMs) {
      revealAndMoveSnowball();
    }
  }, [tick, roomState]);

  const reset = () => {
    setIdx(0);
    setPos(0);
    host.push({ phase: "lobby" });
  };

  const secondsLeft =
    roomState?.phase === "question"
      ? Math.max(
          0,
          Math.ceil((roomState.timeLimitMs - (Date.now() - roomState.startedAt)) / 1000)
        )
      : null;

  return (
    <div className="space-y-5">
      {!host.session ? (
        <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f] text-center">
          <p className="font-hand text-2xl text-[#c8264f]">Start Snowball Tug-of-War</p>
          <p className="text-[#5a4048] mt-2">
            Students join a team (Penguins 🐧 or Polar Bears 🐻‍❄️) on their iPads.
            Whichever team gets more right answers pulls the snowball toward their side.
            First team to pull it 5 spots wins!
          </p>
          <button className={`${btnPrimary} mt-4`} onClick={host.startRoom}>
            ▶ Create Room & Start
          </button>
        </div>
      ) : (
        <>
          <JoinBanner
            code={host.session.code}
            playerCount={host.room?.players.length ?? 0}
          />

          {/* Tug of war visual — always visible */}
          <div className="bg-gradient-to-b from-sky-100 to-white rounded-2xl p-6 border-2 border-sky-200">
            <div className="flex items-center justify-between mb-3">
              <div className="text-center flex-1">
                <p className="text-5xl">🐧</p>
                <p className="font-serif font-black text-xl">Penguins</p>
                <p className="text-sm text-slate-500">
                  {penguins.length} player{penguins.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="text-center flex-1">
                <p className="text-5xl">🐻‍❄️</p>
                <p className="font-serif font-black text-xl">Polar Bears</p>
                <p className="text-sm text-slate-500">
                  {bears.length} player{bears.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            <div className="relative h-20 flex items-center">
              <div className="absolute inset-0 flex items-center">
                <div className="flex-1 border-t-8 border-dashed border-slate-400" />
              </div>
              <div className="absolute inset-y-0 left-0 w-1 bg-sky-600" />
              <div className="absolute inset-y-0 right-0 w-1 bg-sky-600" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-red-500 -translate-x-1/2" />
              <div
                className="absolute text-6xl transition-all duration-700 ease-out"
                style={{ left: `calc(${50 + pos * 10}% - 32px)` }}
              >
                ❄️
              </div>
            </div>
            <p className="text-center text-xs text-slate-500 mt-2">
              {pos === 0
                ? "Tied at center"
                : pos > 0
                ? `${pos} toward Penguins`
                : `${-pos} toward Polar Bears`}
            </p>
          </div>

          {won ? (
            <div className="bg-[#c8264f] text-[#fdf3e7] rounded-2xl p-8 text-center">
              <p className="font-hand text-3xl">🏆 Winner</p>
              <p className="font-serif text-5xl font-black mt-2">{won}</p>
              <div className="mt-5 flex justify-center gap-2">
                <button className={btnSecondary} onClick={reset}>
                  ▶ Play Again
                </button>
                <button
                  className={`${btn} bg-white text-[#c8264f] hover:bg-[#fde0e8]`}
                  onClick={host.endRoom}
                >
                  End Room
                </button>
              </div>
            </div>
          ) : (
            <>
              {roomState?.phase === "lobby" && (
                <div className="bg-white rounded-2xl p-6 border-2 border-[#fde0e8]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-hand text-xl text-[#c8264f]">
                        Round {idx + 1}
                      </p>
                      <p className="text-sm text-[#5a4048]">
                        Both teams will see the same question. Whichever team
                        answers right more often pulls the snowball.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button className={btnGhost} onClick={reset}>
                        ↻ Reset
                      </button>
                      <button
                        className={btnPrimary}
                        onClick={sendQuestion}
                        disabled={!q || (penguins.length === 0 && bears.length === 0)}
                      >
                        ▶ Start Round {idx + 1}
                      </button>
                    </div>
                  </div>
                  {penguins.length === 0 && bears.length === 0 && (
                    <p className="mt-3 text-sm text-amber-700">
                      Waiting for students to pick a team on their iPads…
                    </p>
                  )}
                </div>
              )}

              {roomState?.phase === "question" && (
                <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f]">
                  <div className="flex items-center justify-between">
                    <p className="font-hand text-xl text-[#c8264f]">Round {idx + 1}</p>
                    <div className="bg-[#2a1a1f] text-[#fdf3e7] px-4 py-2 rounded-full font-mono font-black text-2xl">
                      {secondsLeft}s
                    </div>
                  </div>
                  <p className="font-serif text-3xl sm:text-4xl font-black text-[#2a1a1f] mt-4 text-center">
                    {roomState.prompt}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                    {(roomState.choices ?? []).map((c, i) => {
                      const COLORS = ["#c8264f", "#2563eb", "#eab308", "#16a34a"];
                      return (
                        <div
                          key={i}
                          className="rounded-xl p-4 text-white text-center shadow-lg"
                          style={{ background: COLORS[i] }}
                        >
                          <p className="font-serif text-2xl font-bold">{c}</p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-[#5a4048]">
                    <span>
                      🐧 {penguins.filter((p) => p.lastAnswerQ === idx).length} /{" "}
                      {penguins.length} answered
                    </span>
                    <button className={btnGhost} onClick={revealAndMoveSnowball}>
                      ⏭ Skip to reveal
                    </button>
                    <span>
                      🐻‍❄️ {bears.filter((p) => p.lastAnswerQ === idx).length} /{" "}
                      {bears.length} answered
                    </span>
                  </div>
                </div>
              )}

              {roomState?.phase === "reveal" && (
                <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f] text-center">
                  <p className="font-hand text-xl text-[#c8264f]">Answer</p>
                  <p className="font-serif text-4xl font-black text-[#2a1a1f] mt-2">
                    {q.choices[q.correctIndex]}
                  </p>
                  <div className="grid grid-cols-2 gap-3 mt-5 max-w-md mx-auto">
                    <div className="bg-sky-100 rounded-xl p-3">
                      <p className="text-3xl">🐧</p>
                      <p className="font-mono text-2xl font-black">
                        {
                          penguins.filter(
                            (p) => p.lastAnswerQ === idx && p.lastAnswerCorrect
                          ).length
                        }{" "}
                        / {penguins.length}
                      </p>
                      <p className="text-xs">correct</p>
                    </div>
                    <div className="bg-indigo-100 rounded-xl p-3">
                      <p className="text-3xl">🐻‍❄️</p>
                      <p className="font-mono text-2xl font-black">
                        {
                          bears.filter(
                            (p) => p.lastAnswerQ === idx && p.lastAnswerCorrect
                          ).length
                        }{" "}
                        / {bears.length}
                      </p>
                      <p className="text-xs">correct</p>
                    </div>
                  </div>
                  <button className={`${btnPrimary} mt-5`} onClick={nextRound}>
                    Next Round →
                  </button>
                </div>
              )}
            </>
          )}

          <LivePlayerBoard
            players={host.room?.players ?? []}
            currentQIdx={roomState?.phase === "question" ? idx : undefined}
          />
        </>
      )}

      <PackManager manager={packSys._manager} />

      <div className="flex justify-center">
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit Questions"}
        </button>
      </div>

      {showEdit && <MCQEditor data={packSys.data} onChange={packSys.setData} />}
    </div>
  );
}

/* ═════════════════════════════════════════════
   QUIZ SHOW (projector only)
   ═════════════════════════════════════════════ */

export function QuizShow() {
  const packSys = usePack<{ categories: { name: string; questions: QA[] }[] }>(
    "g.quiz",
    QUIZSHOW_PACKS
  );
  const board = packSys.data[0];
  const [team1, setTeam1] = useStored<number>("g.quiz.t1", 0);
  const [team2, setTeam2] = useStored<number>("g.quiz.t2", 0);
  const [used, setUsed] = useStored<Record<string, boolean>>("g.quiz.used", {});
  const [open, setOpen] = useState<{
    cat: number;
    row: number;
    q: string;
    a: string;
    val: number;
  } | null>(null);
  const [reveal, setReveal] = useState(false);
  const values = [100, 200, 300];

  if (!board) return <p>Loading…</p>;

  const reset = () => {
    setTeam1(0);
    setTeam2(0);
    setUsed({});
  };

  const pick = (catIdx: number, rowIdx: number) => {
    const cat = board.categories[catIdx];
    const q = cat.questions[rowIdx];
    if (!q) return;
    setOpen({ cat: catIdx, row: rowIdx, q: q.q, a: q.a, val: values[rowIdx] });
    setReveal(false);
  };

  const score = (team: 1 | 2, right: boolean) => {
    if (!open) return;
    const delta = right ? open.val : -open.val;
    if (team === 1) setTeam1(team1 + delta);
    else setTeam2(team2 + delta);
    setUsed({ ...used, [`${open.cat}-${open.row}`]: true });
    setOpen(null);
  };

  const close = () => {
    if (!open) return;
    setUsed({ ...used, [`${open.cat}-${open.row}`]: true });
    setOpen(null);
  };

  return (
    <div className="space-y-6">
      <PackPicker manager={packSys._manager} onChange={packSys.setPackIdx} />
      <div className="grid grid-cols-2 gap-4 max-w-3xl mx-auto">
        <div className="bg-[#c8264f] text-[#fdf3e7] rounded-2xl p-4 text-center">
          <p className="font-hand text-xl">Team 1</p>
          <p className="font-mono font-black text-4xl">{team1}</p>
        </div>
        <div className="bg-[#2a1a1f] text-[#fdf3e7] rounded-2xl p-4 text-center">
          <p className="font-hand text-xl">Team 2</p>
          <p className="font-mono font-black text-4xl">{team2}</p>
        </div>
      </div>

      <div
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${board.categories.length}, minmax(0, 1fr))`,
        }}
      >
        {board.categories.map((cat, i) => (
          <div
            key={i}
            className="bg-[#c8264f] text-[#fdf3e7] text-center font-serif font-black py-4 rounded-t-xl text-lg uppercase"
          >
            {cat.name}
          </div>
        ))}
        {values.map((v, rowIdx) =>
          board.categories.map((_, catIdx) => {
            const isUsed = used[`${catIdx}-${rowIdx}`];
            return (
              <button
                key={`${catIdx}-${rowIdx}`}
                disabled={isUsed}
                onClick={() => pick(catIdx, rowIdx)}
                className={`aspect-square sm:aspect-[3/2] rounded-xl font-serif font-black text-3xl sm:text-5xl ${
                  isUsed
                    ? "bg-[#fde0e8] text-[#fde0e8]"
                    : "bg-[#e23b6b] text-[#fdf3e7] hover:bg-[#d82e5f]"
                }`}
              >
                {isUsed ? "✓" : v}
              </button>
            );
          })
        )}
      </div>

      <div className="flex justify-center">
        <button className={btnGhost} onClick={reset}>
          ↻ Reset Game
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 bg-[#2a1a1f]/80 z-50 flex items-center justify-center p-4">
          <div className="bg-[#fdf3e7] rounded-3xl p-8 max-w-2xl w-full border-4 border-[#c8264f]">
            <p className="font-hand text-2xl text-[#c8264f] text-center">
              For {open.val} points
            </p>
            <p className="font-serif text-3xl sm:text-4xl font-bold text-[#2a1a1f] text-center mt-4">
              {open.q}
            </p>
            {reveal && (
              <p className="text-2xl text-[#c8264f] font-bold text-center mt-6">
                Answer: {open.a}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {!reveal && (
                <button className={btnPrimary} onClick={() => setReveal(true)}>
                  Reveal Answer
                </button>
              )}
              {reveal && (
                <>
                  <button
                    className={`${btn} bg-[#c8264f] text-[#fdf3e7] hover:bg-[#b01f44]`}
                    onClick={() => score(1, true)}
                  >
                    Team 1 ✓ (+{open.val})
                  </button>
                  <button
                    className={`${btn} bg-[#2a1a1f] text-[#fdf3e7] hover:bg-[#000]`}
                    onClick={() => score(2, true)}
                  >
                    Team 2 ✓ (+{open.val})
                  </button>
                  <button className={`${btn} bg-slate-400 text-white`} onClick={close}>
                    Nobody
                  </button>
                </>
              )}
              <button className={btnGhost} onClick={() => setOpen(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <details className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8]">
        <summary className="font-hand text-xl text-[#c8264f] cursor-pointer">
          ✎ Edit this board (categories + questions)
        </summary>
        <div className="mt-4 space-y-4">
          {board.categories.map((cat, i) => (
            <div key={i} className="border-l-4 border-[#fde0e8] pl-4">
              <input
                value={cat.name}
                onChange={(e) => {
                  const nextArr = [...packSys.data];
                  const nextBoard = { ...board, categories: [...board.categories] };
                  nextBoard.categories[i] = { ...cat, name: e.target.value };
                  nextArr[0] = nextBoard;
                  packSys.setData(nextArr);
                }}
                className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded font-serif font-bold text-[#c8264f]"
              />
              {cat.questions.map((qq, j) => (
                <div key={j} className="mt-2 grid grid-cols-2 gap-2">
                  <input
                    value={qq.q}
                    placeholder={`${values[j]} question`}
                    onChange={(e) => {
                      const nextArr = [...packSys.data];
                      const nextBoard = { ...board, categories: [...board.categories] };
                      nextBoard.categories[i] = {
                        ...cat,
                        questions: cat.questions.map((x, k) =>
                          k === j ? { ...x, q: e.target.value } : x
                        ),
                      };
                      nextArr[0] = nextBoard;
                      packSys.setData(nextArr);
                    }}
                    className="px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
                  />
                  <input
                    value={qq.a}
                    placeholder="answer"
                    onChange={(e) => {
                      const nextArr = [...packSys.data];
                      const nextBoard = { ...board, categories: [...board.categories] };
                      nextBoard.categories[i] = {
                        ...cat,
                        questions: cat.questions.map((x, k) =>
                          k === j ? { ...x, a: e.target.value } : x
                        ),
                      };
                      nextArr[0] = nextBoard;
                      packSys.setData(nextArr);
                    }}
                    className="px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* ═════════════════════════════════════════════
   GRUDGE BALL (projector only)
   ═════════════════════════════════════════════ */

export function GrudgeBall() {
  const packSys = usePack<QA>("g.grudge", QA_PACKS.grudgeBall);
  const [teams, setTeams] = useStored<string[]>("g.grudge.teams", [
    "Team 1", "Team 2", "Team 3", "Team 4",
  ]);
  const [xs, setXs] = useStored<number[]>("g.grudge.xs", [10, 10, 10, 10]);
  const [idx, setIdx] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const q = packSys.data[idx];

  const eraseFrom = (teamIdx: number) => {
    const next = [...xs];
    next[teamIdx] = Math.max(0, next[teamIdx] - 2);
    setXs(next);
    nextQ();
  };

  const addBack = (teamIdx: number) => {
    const next = [...xs];
    next[teamIdx] = Math.min(10, next[teamIdx] + 1);
    setXs(next);
    nextQ();
  };

  const nextQ = () => {
    setReveal(false);
    setIdx((i) => (i + 1) % packSys.data.length);
  };

  const reset = () => {
    setXs(teams.map(() => 10));
    setIdx(0);
    setReveal(false);
  };

  const alive = xs.filter((x) => x > 0);

  return (
    <div className="space-y-6">
      <PackPicker manager={packSys._manager} onChange={packSys.setPackIdx} />

      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${teams.length}, minmax(0, 1fr))` }}>
        {teams.map((t, i) => (
          <div
            key={i}
            className={`rounded-2xl p-4 text-center border-4 ${
              xs[i] === 0
                ? "bg-slate-200 border-slate-300 text-slate-400"
                : "bg-white border-[#c8264f]"
            }`}
          >
            <input
              value={t}
              onChange={(e) => {
                const next = [...teams];
                next[i] = e.target.value;
                setTeams(next);
              }}
              className="w-full text-center font-serif font-bold text-[#c8264f] bg-transparent"
            />
            <div className="text-3xl mt-2 font-mono">
              {"✗".repeat(xs[i])}
              <span className="text-slate-200">{"✗".repeat(10 - xs[i])}</span>
            </div>
            <p className="text-xs mt-1 text-[#5a4048]">{xs[i]} X&apos;s left</p>
          </div>
        ))}
      </div>

      {q && (
        <div className="bg-white rounded-2xl p-6 border-2 border-[#c8264f] text-center">
          <p className="font-hand text-xl text-[#c8264f]">
            Question {idx + 1} of {packSys.data.length}
          </p>
          <p className="text-2xl font-bold text-[#2a1a1f] mt-2">{q.q}</p>
          {reveal && (
            <p className="text-xl text-[#c8264f] font-bold mt-3">Answer: {q.a}</p>
          )}
          <div className="flex justify-center gap-2 mt-4">
            {!reveal && (
              <button className={btnSecondary} onClick={() => setReveal(true)}>
                Reveal Answer
              </button>
            )}
            <button className={btnGhost} onClick={nextQ}>
              Skip →
            </button>
          </div>
        </div>
      )}

      {reveal && (
        <div className="bg-[#fde0e8] rounded-2xl p-5">
          <p className="font-hand text-xl text-[#c8264f] text-center">
            Right answer? Pick the team and what they do:
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <div>
              <p className="text-sm text-center text-[#2a1a1f] font-semibold mb-2">
                Erase 2 X&apos;s from:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {teams.map((t, i) => (
                  <button
                    key={i}
                    disabled={xs[i] === 0}
                    onClick={() => eraseFrom(i)}
                    className={`${btn} bg-[#c8264f] text-[#fdf3e7] hover:bg-[#b01f44] text-sm`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-center text-[#2a1a1f] font-semibold mb-2">
                Add 1 X back to (zero team):
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {teams.map((t, i) =>
                  xs[i] === 0 && (
                    <button
                      key={i}
                      onClick={() => addBack(i)}
                      className={`${btn} bg-green-600 text-white hover:bg-green-700 text-sm`}
                    >
                      {t} +1
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {alive.length === 1 && (
        <div className="bg-[#c8264f] text-[#fdf3e7] rounded-2xl p-8 text-center">
          <p className="font-hand text-3xl">
            🏆 Winner: {teams[xs.findIndex((x) => x > 0)]}
          </p>
        </div>
      )}

      <div className="flex justify-center gap-3">
        <button className={btnGhost} onClick={reset}>
          ↻ New Game
        </button>
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit"}
        </button>
      </div>

      {showEdit && <QAEditor data={packSys.data} onChange={packSys.setData} />}
    </div>
  );
}

/* ═════════════════════════════════════════════
   MYSTERY / WHO AM I
   ═════════════════════════════════════════════ */

export function Mystery() {
  const packSys = usePack<Clue>("g.mystery", MYSTERY_PACKS);
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const q = packSys.data[idx];
  const points = Math.max(1, q ? q.clues.length - shown + 1 : 0);

  if (!q) return <p className="text-center">Add mysteries below.</p>;

  return (
    <div className="space-y-6">
      <PackPicker manager={packSys._manager} onChange={packSys.setPackIdx} />

      <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f] max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <p className="font-hand text-xl text-[#c8264f]">
            Mystery #{idx + 1} of {packSys.data.length}
          </p>
          <div className="bg-[#c8264f] text-[#fdf3e7] px-4 py-1 rounded-full text-sm font-bold">
            Worth {points} pt{points === 1 ? "" : "s"}
          </div>
        </div>
        <p className="font-serif text-3xl font-black text-[#2a1a1f] mt-4 text-center">
          Who / What am I?
        </p>
        <ol className="mt-5 space-y-3">
          {q.clues.map((c, i) => (
            <li
              key={i}
              className={`transition-all ${
                i < shown
                  ? "bg-[#fde0e8] p-4 rounded-xl text-[#2a1a1f] text-lg"
                  : "opacity-0 h-0 overflow-hidden"
              }`}
            >
              <span className="font-bold text-[#c8264f]">Clue {i + 1}:</span> {c}
            </li>
          ))}
        </ol>
        {reveal && (
          <p className="text-2xl text-center text-[#c8264f] font-bold mt-5">
            It&apos;s… {q.answer}!
          </p>
        )}
      </div>

      <div className="flex justify-center flex-wrap gap-3">
        <button
          className={btnPrimary}
          onClick={() => shown < q.clues.length && setShown(shown + 1)}
          disabled={shown >= q.clues.length}
        >
          + Next Clue ({q.clues.length - shown} left)
        </button>
        <button
          className={btnSecondary}
          onClick={() => setReveal(true)}
          disabled={reveal}
        >
          Reveal Answer
        </button>
        <button
          className={btnGhost}
          onClick={() => {
            setShown(0);
            setReveal(false);
            setIdx((i) => (i + 1) % packSys.data.length);
          }}
        >
          Next Mystery →
        </button>
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close" : "✎ Edit"}
        </button>
      </div>

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-4">
          {packSys.data.map((m, i) => (
            <div key={i} className="border-l-4 border-[#fde0e8] pl-3">
              <input
                value={m.answer}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...m, answer: e.target.value };
                  packSys.setData(n);
                }}
                placeholder="Answer"
                className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded font-bold text-[#c8264f]"
              />
              <textarea
                value={m.clues.join("\n")}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = {
                    ...m,
                    clues: e.target.value.split("\n").filter(Boolean),
                  };
                  packSys.setData(n);
                }}
                placeholder="Clues, one per line (hardest first)"
                rows={5}
                className="w-full mt-1 px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
              />
            </div>
          ))}
          <button
            onClick={() =>
              packSys.setData([
                ...packSys.data,
                { answer: "", clues: ["", "", "", "", ""] },
              ])
            }
            className={btnSecondary}
          >
            + Add Mystery
          </button>
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   GUESS THE WORD (Wordle)
   ═════════════════════════════════════════════ */

export function GuessWord() {
  const packSys = usePack<{ word: string; hint: string }>("g.guess", WORD_PACKS);
  const [idx, setIdx] = useState(0);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  // Clamp idx if the current pack has fewer words than the previous one
  useEffect(() => {
    if (idx >= packSys.data.length && packSys.data.length > 0) {
      setIdx(0);
    }
  }, [packSys.data.length, idx]);

  const target = (packSys.data[idx]?.word ?? "").toUpperCase();

  // CRITICAL FIX: reset the typed guess and committed guesses whenever the
  // target word changes. Without this, pack-switching mid-game leaves the
  // previous word's partial guesses in state (that's the "MOUN" bug).
  useEffect(() => {
    setGuesses([]);
    setCurrent("");
    setShowHint(false);
  }, [target]);

  const won = guesses.includes(target);
  const lost = guesses.length >= 6 && !won;
  const done = won || lost;

  const submit = () => {
    if (current.length !== target.length) return;
    setGuesses([...guesses, current.toUpperCase()]);
    setCurrent("");
  };

  const next = () => {
    setGuesses([]);
    setCurrent("");
    setShowHint(false);
    setIdx((i) => (i + 1) % packSys.data.length);
  };

  const classFor = (letter: string, i: number) => {
    if (!target) return "bg-white";
    if (letter === target[i]) return "bg-green-500 text-white border-green-600";
    if (target.includes(letter)) return "bg-yellow-400 text-white border-yellow-500";
    return "bg-slate-400 text-white border-slate-500";
  };

  return (
    <div className="space-y-5">
      <PackPicker manager={packSys._manager} onChange={(i) => {
          packSys.setPackIdx(i);
          setIdx(0);
          setGuesses([]);
          setCurrent("");
        }} />

      <div className="text-center">
        <p className="font-hand text-xl text-[#c8264f]">
          Word {idx + 1} of {packSys.data.length} · {target.length} letters
        </p>
        {showHint && (
          <p className="mt-2 text-lg text-[#2a1a1f]">💡 {packSys.data[idx]?.hint}</p>
        )}
      </div>

      <div className="space-y-2 max-w-md mx-auto">
        {Array.from({ length: 6 }).map((_, row) => {
          const guess =
            guesses[row] ??
            (row === guesses.length
              ? current.toUpperCase().padEnd(target.length, " ")
              : "");
          const committed = row < guesses.length;
          return (
            <div key={row} className="flex justify-center gap-2">
              {Array.from({ length: target.length }).map((_, col) => {
                const letter = guess[col]?.trim() || "";
                return (
                  <div
                    key={col}
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg border-2 flex items-center justify-center font-serif font-black text-2xl ${
                      committed
                        ? classFor(letter, col)
                        : "bg-white text-[#2a1a1f] border-[#fde0e8]"
                    }`}
                  >
                    {letter}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {!done && (
        <div className="flex justify-center gap-2">
          <input
            value={current}
            onChange={(e) =>
              setCurrent(
                e.target.value.replace(/[^a-zA-Z]/g, "").slice(0, target.length)
              )
            }
            onKeyDown={(e) => e.key === "Enter" && submit()}
            maxLength={target.length}
            className="px-4 py-2 border-2 border-[#c8264f] rounded-lg text-xl font-mono uppercase tracking-widest w-48 text-center"
            placeholder={"_".repeat(target.length)}
          />
          <button
            className={btnPrimary}
            onClick={submit}
            disabled={current.length !== target.length}
          >
            Guess
          </button>
        </div>
      )}

      {done && (
        <div className="text-center bg-white rounded-2xl p-6 border-4 border-[#c8264f] max-w-md mx-auto">
          <p className="font-hand text-3xl text-[#c8264f]">
            {won ? "🎉 You got it!" : "😢 Out of guesses"}
          </p>
          <p className="font-serif text-4xl font-black mt-2">{target}</p>
          <p className="text-sm text-[#5a4048] mt-2">{packSys.data[idx]?.hint}</p>
          <button className={`${btnPrimary} mt-4`} onClick={next}>
            Next Word →
          </button>
        </div>
      )}

      <div className="flex justify-center flex-wrap gap-2">
        <button className={btnGhost} onClick={() => setShowHint(true)}>
          💡 Show Hint
        </button>
        <button className={btnGhost} onClick={next}>
          Skip Word
        </button>
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit"}
        </button>
      </div>

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-3">
          <p className="font-hand text-xl text-[#c8264f]">
            Words in this pack ({packSys.data.length})
          </p>
          {packSys.data.length === 0 && (
            <p className="text-sm text-[#5a4048] italic">
              No words yet. Add your first one below.
            </p>
          )}
          {packSys.data.map((w, i) => {
            const len = (w.word ?? "").length;
            return (
              <div
                key={i}
                className="border-l-4 border-[#fde0e8] pl-3 grid grid-cols-12 gap-2 items-center"
              >
                <div className="col-span-5 sm:col-span-4">
                  <input
                    value={w.word}
                    placeholder="WORD"
                    onChange={(e) => {
                      const n = [...packSys.data];
                      n[i] = {
                        ...w,
                        word: e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase(),
                      };
                      packSys.setData(n);
                    }}
                    className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded font-mono font-bold uppercase tracking-wider"
                  />
                  <p
                    className={`text-xs mt-0.5 ${
                      len === 0
                        ? "text-red-600"
                        : len < 4
                        ? "text-amber-600"
                        : "text-[#5a4048]"
                    }`}
                  >
                    {len} letter{len === 1 ? "" : "s"}
                    {len === 0 && " — empty!"}
                    {len > 0 && len < 4 && " — short word"}
                  </p>
                </div>
                <input
                  value={w.hint}
                  onChange={(e) => {
                    const n = [...packSys.data];
                    n[i] = { ...w, hint: e.target.value };
                    packSys.setData(n);
                  }}
                  placeholder="Hint (e.g. 'A large landform that rises high above the ground')"
                  className="col-span-6 sm:col-span-7 px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
                />
                <button
                  onClick={() => {
                    if (confirm(`Delete "${w.word}"?`)) {
                      packSys.setData(packSys.data.filter((_, j) => j !== i));
                    }
                  }}
                  className="col-span-1 text-red-600 hover:bg-red-50 rounded p-1 text-sm"
                  aria-label="Delete word"
                  title="Delete word"
                >
                  ✕
                </button>
              </div>
            );
          })}
          <button
            onClick={() =>
              packSys.setData([...packSys.data, { word: "", hint: "" }])
            }
            className={btnSecondary}
          >
            + Add Word
          </button>
          <p className="text-xs text-[#5a4048]">
            Tip: words can be any length. The game automatically uses the right
            number of letter boxes when it plays.
          </p>
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   BINGO
   ═════════════════════════════════════════════ */

export function Bingo() {
  const packSys = usePack<string>("g.bingo", BINGO_PACKS);
  const [called, setCalled] = useStored<string[]>("g.bingo.called", []);
  const [currentPick, setCurrentPick] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [cardSeed, setCardSeed] = useState(1);

  const words = packSys.data;

  const pickNext = () => {
    const available = words.filter((w) => !called.includes(w));
    if (available.length === 0) return;
    const pick = available[Math.floor(Math.random() * available.length)];
    setCurrentPick(pick);
    setCalled([...called, pick]);
  };

  const reset = () => {
    setCalled([]);
    setCurrentPick(null);
  };

  const makeCard = (seed: number): string[] => {
    const shuffled = [...words].sort(
      (a, b) => Math.sin(seed * a.length) - Math.sin(seed * b.length + 1)
    );
    const card = shuffled.slice(0, 24);
    card.splice(12, 0, "FREE");
    return card;
  };

  return (
    <div className="space-y-6">
      <PackPicker manager={packSys._manager} onChange={(i) => {
          packSys.setPackIdx(i);
          setCalled([]);
          setCurrentPick(null);
        }} />

      <div className="bg-white rounded-2xl p-8 border-4 border-[#c8264f] text-center max-w-2xl mx-auto">
        <p className="font-hand text-2xl text-[#c8264f]">Current Call</p>
        {currentPick ? (
          <p className="font-serif text-6xl sm:text-8xl font-black text-[#c8264f] mt-2">
            {currentPick}
          </p>
        ) : (
          <p className="text-slate-400 mt-4">Press Call Next to start</p>
        )}
        <button className={`${btnPrimary} mt-5`} onClick={pickNext} disabled={called.length >= words.length}>
          🎱 Call Next ({words.length - called.length} left)
        </button>
      </div>

      <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8]">
        <p className="font-hand text-xl text-[#c8264f]">
          Called so far ({called.length})
        </p>
        <div className="flex flex-wrap gap-2 mt-3">
          {called.map((w) => (
            <span
              key={w}
              className="px-3 py-1 rounded-full bg-[#fde0e8] text-[#c8264f] text-sm font-semibold"
            >
              {w}
            </span>
          ))}
        </div>
      </div>

      <div className="flex justify-center flex-wrap gap-3">
        <button className={btnGhost} onClick={reset}>
          ↻ New Game
        </button>
        <button className={btnGhost} onClick={() => setShowCard((v) => !v)}>
          🃏 {showCard ? "Hide" : "Show"} Student Card
        </button>
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close" : "✎ Edit Word List"}
        </button>
      </div>

      {showCard && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8]">
          <div className="flex justify-between items-center">
            <p className="font-hand text-xl text-[#c8264f]">Bingo Card #{cardSeed}</p>
            <div className="flex gap-2">
              <button className={btnGhost} onClick={() => setCardSeed(cardSeed + 1)}>
                New Card
              </button>
              <button className={btnGhost} onClick={() => window.print()}>
                🖨 Print
              </button>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-2 mt-4 max-w-md mx-auto">
            {makeCard(cardSeed).map((w, i) => (
              <div
                key={i}
                className={`aspect-square rounded-lg border-2 flex items-center justify-center text-sm font-semibold text-center p-1 ${
                  w === "FREE"
                    ? "bg-[#c8264f] text-[#fdf3e7] border-[#c8264f]"
                    : called.includes(w)
                    ? "bg-yellow-200 border-yellow-400"
                    : "bg-white border-[#fde0e8]"
                }`}
              >
                {w}
              </div>
            ))}
          </div>
        </div>
      )}

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8]">
          <p className="text-sm text-[#5a4048] mb-2">
            One word per line. Need at least 25.
          </p>
          <textarea
            value={words.join("\n")}
            onChange={(e) =>
              packSys.setData(e.target.value.split("\n").map((x) => x.trim()).filter(Boolean))
            }
            rows={12}
            className="w-full px-3 py-2 border-2 border-[#fde0e8] rounded"
          />
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   MATCHING GAME
   ═════════════════════════════════════════════ */

export function Matching() {
  const packSys = usePack<Pair>("g.matching", MATCHING_PACKS);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [showEdit, setShowEdit] = useState(false);

  const cards = useMemo(() => {
    const items: { id: number; pairId: number; text: string; kind: "word" | "match" }[] = [];
    packSys.data.forEach((p, i) => {
      items.push({ id: i * 2, pairId: i, text: p.word, kind: "word" });
      items.push({ id: i * 2 + 1, pairId: i, text: p.match, kind: "match" });
    });
    return items
      .map((v) => ({ ...v, sort: Math.sin(v.id * 7.3) }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ sort: _s, ...rest }) => rest);
  }, [packSys.data]);

  useEffect(() => {
    if (flipped.length === 2) {
      const [a, b] = flipped;
      const cardA = cards.find((c) => c.id === a)!;
      const cardB = cards.find((c) => c.id === b)!;
      if (cardA.pairId === cardB.pairId && cardA.kind !== cardB.kind) {
        setTimeout(() => {
          setMatched((m) => new Set(m).add(cardA.pairId));
          setFlipped([]);
        }, 700);
      } else {
        setTimeout(() => setFlipped([]), 1200);
      }
    }
  }, [flipped, cards]);

  const flip = (id: number) => {
    if (flipped.length === 2) return;
    const card = cards.find((c) => c.id === id);
    if (!card || matched.has(card.pairId) || flipped.includes(id)) return;
    setFlipped([...flipped, id]);
  };

  const reset = () => {
    setMatched(new Set());
    setFlipped([]);
  };

  const won = matched.size === packSys.data.length;

  return (
    <div className="space-y-5">
      <PackPicker manager={packSys._manager} onChange={(i) => {
          packSys.setPackIdx(i);
          reset();
        }} />

      <div className="text-center">
        <p className="font-hand text-xl text-[#c8264f]">
          Matched {matched.size} of {packSys.data.length}
        </p>
        {won && (
          <p className="font-serif text-3xl font-black text-[#c8264f] mt-2">
            🎉 All matched!
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
        {cards.map((c) => {
          const isFlipped = flipped.includes(c.id);
          const isMatched = matched.has(c.pairId);
          return (
            <button
              key={c.id}
              onClick={() => flip(c.id)}
              className={`aspect-[3/2] rounded-xl p-3 text-sm sm:text-base font-semibold text-center transition-all ${
                isMatched
                  ? "bg-green-100 border-2 border-green-500 text-green-900"
                  : isFlipped
                  ? "bg-[#fde0e8] border-2 border-[#c8264f] text-[#2a1a1f]"
                  : "bg-[#c8264f] border-2 border-[#c8264f] text-[#fdf3e7] hover:bg-[#b01f44]"
              }`}
            >
              {isFlipped || isMatched ? c.text : "?"}
            </button>
          );
        })}
      </div>

      <div className="flex justify-center flex-wrap gap-3">
        <button className={btnPrimary} onClick={reset}>
          ↻ New Game
        </button>
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close" : "✎ Edit Pairs"}
        </button>
      </div>

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-2">
          {packSys.data.map((p, i) => (
            <div key={i} className="grid grid-cols-5 gap-2">
              <input
                value={p.word}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...p, word: e.target.value };
                  packSys.setData(n);
                }}
                className="col-span-2 px-2 py-1 border-2 border-[#fde0e8] rounded"
              />
              <input
                value={p.match}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...p, match: e.target.value };
                  packSys.setData(n);
                }}
                className="col-span-3 px-2 py-1 border-2 border-[#fde0e8] rounded"
              />
            </div>
          ))}
          <button
            onClick={() => packSys.setData([...packSys.data, { word: "", match: "" }])}
            className={btnSecondary}
          >
            + Add Pair
          </button>
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   SORTING GAME
   ═════════════════════════════════════════════ */

export function Sorting() {
  const packSys = usePack<Category>("g.sorting", SORTING_PACKS);
  const [placed, setPlaced] = useState<Record<string, number>>({});
  const [showEdit, setShowEdit] = useState(false);

  const allItems = useMemo(() => {
    const items: { text: string; correctCat: number }[] = [];
    packSys.data.forEach((cat, i) =>
      cat.items.forEach((it) => items.push({ text: it, correctCat: i }))
    );
    return items
      .map((v) => ({ ...v, sort: Math.sin(v.text.length * 3.1 + v.correctCat) }))
      .sort((a, b) => a.sort - b.sort);
  }, [packSys.data]);

  const unplaced = allItems.filter((it) => placed[it.text] === undefined);
  const score = Object.entries(placed).filter(([text, cat]) => {
    const item = allItems.find((i) => i.text === text);
    return item && item.correctCat === cat;
  }).length;
  const total = allItems.length;
  const done = Object.keys(placed).length === total;
  const place = (text: string, cat: number) =>
    setPlaced({ ...placed, [text]: cat });
  const reset = () => setPlaced({});

  return (
    <div className="space-y-6">
      <PackPicker manager={packSys._manager} onChange={(i) => {
          packSys.setPackIdx(i);
          reset();
        }} />

      <div className="text-center">
        <p className="font-hand text-xl text-[#c8264f]">
          {Object.keys(placed).length} of {total} placed · {score} correct
        </p>
      </div>

      {unplaced.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border-4 border-[#c8264f] text-center">
          <p className="font-hand text-xl text-[#c8264f]">Next item:</p>
          <p className="font-serif text-5xl font-black text-[#2a1a1f] mt-2">
            {unplaced[0].text}
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {packSys.data.map((cat, i) => (
              <button
                key={i}
                onClick={() => place(unplaced[0].text, i)}
                className={`${btn} bg-[#c8264f] text-[#fdf3e7] hover:bg-[#b01f44]`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className="grid gap-4"
        style={{ gridTemplateColumns: `repeat(${packSys.data.length}, minmax(0, 1fr))` }}
      >
        {packSys.data.map((cat, i) => (
          <div key={i} className="bg-white rounded-2xl border-2 border-[#fde0e8] p-4">
            <p className="font-hand text-xl text-[#c8264f] text-center">{cat.name}</p>
            <div className="mt-3 space-y-2 min-h-[100px]">
              {Object.entries(placed)
                .filter(([_, c]) => c === i)
                .map(([text]) => {
                  const correct =
                    allItems.find((it) => it.text === text)?.correctCat === i;
                  return (
                    <div
                      key={text}
                      className={`px-3 py-2 rounded-lg text-sm font-semibold text-center ${
                        correct
                          ? "bg-green-100 text-green-900"
                          : "bg-red-100 text-red-900"
                      }`}
                    >
                      {text} {correct ? "✓" : "✗"}
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      {done && (
        <div className="bg-[#c8264f] text-[#fdf3e7] rounded-2xl p-6 text-center">
          <p className="font-hand text-2xl">Final Score</p>
          <p className="font-serif text-5xl font-black">
            {score} / {total}
          </p>
        </div>
      )}

      <div className="flex justify-center flex-wrap gap-3">
        <button className={btnPrimary} onClick={reset}>
          ↻ New Game
        </button>
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close" : "✎ Edit"}
        </button>
      </div>

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-3">
          {packSys.data.map((cat, i) => (
            <div key={i}>
              <input
                value={cat.name}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...cat, name: e.target.value };
                  packSys.setData(n);
                }}
                className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded font-bold text-[#c8264f]"
              />
              <textarea
                value={cat.items.join("\n")}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = {
                    ...cat,
                    items: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean),
                  };
                  packSys.setData(n);
                }}
                rows={4}
                placeholder="Items, one per line"
                className="mt-1 w-full px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   SPELLING BEE (projector)
   ═════════════════════════════════════════════ */

export function SpellingBee() {
  const packSys = usePack<SpellingWord>("g.spell", SPELLING_PACKS);
  const [idx, setIdx] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const w = packSys.data[idx];

  const speak = (text: string) => {
    if (typeof window === "undefined") return;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  if (!w) return <p className="text-center">No words in this pack.</p>;

  return (
    <div className="space-y-5">
      <PackPicker manager={packSys._manager} onChange={(i) => {
          packSys.setPackIdx(i);
          setIdx(0);
          setReveal(false);
        }} />

      <div className="bg-white rounded-2xl p-8 border-4 border-[#c8264f] text-center">
        <p className="font-hand text-2xl text-[#c8264f]">
          Word {idx + 1} of {packSys.data.length}
        </p>
        {reveal ? (
          <p className="font-serif text-6xl font-black text-[#c8264f] mt-3 tracking-widest">
            {w.word.toUpperCase()}
          </p>
        ) : (
          <p className="font-serif text-6xl font-black text-[#2a1a1f] mt-3 tracking-widest">
            {"•".repeat(w.word.length)}
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-2 mt-6">
          <button className={btnSecondary} onClick={() => speak(w.word)}>
            🔊 Hear It
          </button>
          <button
            className={btnSecondary}
            onClick={() => speak(w.sentence)}
          >
            📖 Use in a Sentence
          </button>
          <button
            className={btnSecondary}
            onClick={() => alert(w.definition)}
          >
            📙 Definition
          </button>
          <button className={btnPrimary} onClick={() => setReveal((v) => !v)}>
            {reveal ? "Hide" : "Reveal"} Spelling
          </button>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          className={btnGhost}
          onClick={() => {
            setReveal(false);
            setIdx((i) => (i - 1 + packSys.data.length) % packSys.data.length);
          }}
        >
          ← Previous
        </button>
        <button
          className={btnPrimary}
          onClick={() => {
            setReveal(false);
            setIdx((i) => (i + 1) % packSys.data.length);
          }}
        >
          Next Word →
        </button>
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit"}
        </button>
      </div>

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-3">
          {packSys.data.map((wd, i) => (
            <div key={i} className="border-l-4 border-[#fde0e8] pl-3 space-y-1">
              <input
                value={wd.word}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...wd, word: e.target.value };
                  packSys.setData(n);
                }}
                className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded font-bold"
              />
              <input
                value={wd.sentence}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...wd, sentence: e.target.value };
                  packSys.setData(n);
                }}
                placeholder="Example sentence"
                className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
              />
              <input
                value={wd.definition}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...wd, definition: e.target.value };
                  packSys.setData(n);
                }}
                placeholder="Definition"
                className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
              />
            </div>
          ))}
          <button
            onClick={() =>
              packSys.setData([
                ...packSys.data,
                { word: "", sentence: "", definition: "" },
              ])
            }
            className={btnSecondary}
          >
            + Add Word
          </button>
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   LABEL IT (projector)
   ═════════════════════════════════════════════ */

function PlantSVG({ labels }: { labels: Array<{ x: number; y: number; text?: string }> }) {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      {/* flower */}
      <circle cx="50" cy="12" r="10" fill="#c8264f" />
      <circle cx="42" cy="10" r="5" fill="#f06a92" />
      <circle cx="58" cy="10" r="5" fill="#f06a92" />
      <circle cx="50" cy="4" r="5" fill="#f06a92" />
      <circle cx="50" cy="20" r="5" fill="#f06a92" />
      <circle cx="50" cy="12" r="3" fill="#eab308" />
      {/* stem */}
      <rect x="48" y="22" width="4" height="55" fill="#16a34a" />
      {/* leaves */}
      <ellipse cx="25" cy="38" rx="20" ry="7" fill="#22c55e" transform="rotate(-30 25 38)" />
      <ellipse cx="75" cy="55" rx="18" ry="6" fill="#22c55e" transform="rotate(30 75 55)" />
      {/* roots */}
      <path
        d="M50 77 L30 95 M50 77 L50 97 M50 77 L70 95"
        stroke="#7c3f00"
        strokeWidth="2"
        fill="none"
      />
      {labels.map((l, i) => (
        <circle key={i} cx={l.x} cy={l.y} r="2" fill="#c8264f" />
      ))}
    </svg>
  );
}

function WaterSVG() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <rect width="100" height="100" fill="#dbeafe" />
      <circle cx="80" cy="18" r="12" fill="#fde047" />
      <ellipse cx="55" cy="20" rx="22" ry="8" fill="white" />
      <ellipse cx="30" cy="30" rx="16" ry="6" fill="white" />
      <path d="M0 75 Q50 65 100 75 L100 100 L0 100 Z" fill="#60a5fa" />
      <text x="15" y="95" fontSize="7" fill="white">
        🌊
      </text>
    </svg>
  );
}

export function LabelIt() {
  const packSys = usePack<LabelDiagram>("g.label", LABEL_PACKS);
  const [idx, setIdx] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [reveal, setReveal] = useState(false);
  const d = packSys.data[idx];

  if (!d) return <p className="text-center">No diagram selected.</p>;

  const availableLabels = d.spots
    .filter((s) => !Object.values(placed).includes(s.label))
    .map((s) => s.label);

  const place = (spotId: string, label: string) =>
    setPlaced({ ...placed, [spotId]: label });

  const reset = () => {
    setPlaced({});
    setReveal(false);
  };

  const correctCount = d.spots.filter((s) => placed[s.id] === s.label).length;

  return (
    <div className="space-y-5">
      <PackPicker manager={packSys._manager} onChange={(i) => {
          packSys.setPackIdx(i);
          setIdx(0);
          reset();
        }} />

      <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f]">
        <p className="font-hand text-2xl text-[#c8264f] text-center">{d.name}</p>

        <div className="relative max-w-md mx-auto mt-4" style={{ aspectRatio: "1" }}>
          {d.svg === "plant" ? <PlantSVG labels={d.spots} /> : <WaterSVG />}
          {d.spots.map((spot) => {
            const label = placed[spot.id];
            const isCorrect = reveal && label === spot.label;
            const isWrong = reveal && label && label !== spot.label;
            return (
              <div
                key={spot.id}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-full text-xs font-semibold border-2 ${
                  isCorrect
                    ? "bg-green-500 text-white border-green-700"
                    : isWrong
                    ? "bg-red-500 text-white border-red-700"
                    : label
                    ? "bg-[#fde0e8] text-[#c8264f] border-[#c8264f]"
                    : "bg-white border-[#c8264f] text-[#c8264f]"
                }`}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              >
                {label ?? "?"}
              </div>
            );
          })}
        </div>

        <div className="mt-5">
          <p className="font-hand text-lg text-[#c8264f] text-center">
            Labels to place:
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-2">
            {availableLabels.map((l) => (
              <span
                key={l}
                className="px-3 py-1 rounded-full bg-[#fde0e8] text-[#c8264f] font-semibold text-sm"
              >
                {l}
              </span>
            ))}
          </div>
          <p className="text-center text-sm text-[#5a4048] mt-4">
            Click a spot below to place a label:
          </p>
          <div className="mt-2 grid sm:grid-cols-2 gap-2">
            {d.spots.map((spot) => (
              <div
                key={spot.id}
                className="bg-[#fde0e8] rounded-lg p-2 flex flex-wrap gap-1 items-center"
              >
                <span className="text-xs font-semibold text-[#c8264f]">
                  Spot {d.spots.indexOf(spot) + 1}:
                </span>
                {availableLabels.concat(placed[spot.id] ? [placed[spot.id]] : []).map(
                  (l) => (
                    <button
                      key={l}
                      onClick={() => place(spot.id, l)}
                      className="text-xs px-2 py-0.5 rounded bg-white border border-[#c8264f] text-[#c8264f] hover:bg-[#c8264f] hover:text-white"
                    >
                      {l}
                    </button>
                  )
                )}
                {placed[spot.id] && reveal && placed[spot.id] === spot.label && (
                  <span className="text-xs text-green-700 ml-auto">
                    ✓ {spot.fact}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-2">
        <button className={btnPrimary} onClick={() => setReveal(true)}>
          Check Answers
        </button>
        <button className={btnGhost} onClick={reset}>
          ↻ New Game
        </button>
      </div>
      {reveal && (
        <p className="text-center font-serif text-xl text-[#c8264f] font-bold">
          {correctCount} of {d.spots.length} correct
        </p>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   CLASSROOM STORE (projector)
   ═════════════════════════════════════════════ */

export function ClassroomStore() {
  const packSys = usePack<StoreItem>("g.store", STORE_PACKS);
  const [cart, setCart] = useState<StoreItem[]>([]);
  const [budget, setBudget] = useState(20);
  const [guess, setGuess] = useState("");
  const [reveal, setReveal] = useState(false);
  const [mode, setMode] = useState<"total" | "change">("total");
  const [showEdit, setShowEdit] = useState(false);

  const total = cart.reduce((s, i) => s + i.price, 0);
  const change = budget - total;
  const expected = mode === "total" ? total : change;
  const guessNum = parseFloat(guess);
  const correct = Math.abs(guessNum - expected) < 0.01;

  const addToCart = (i: StoreItem) => setCart([...cart, i]);
  const reset = () => {
    setCart([]);
    setGuess("");
    setReveal(false);
  };

  return (
    <div className="space-y-5">
      <PackPicker manager={packSys._manager} onChange={packSys.setPackIdx} />

      <div className="bg-white rounded-2xl p-4 border-2 border-[#fde0e8] flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setMode("total")}
            className={`${btn} ${mode === "total" ? "bg-[#c8264f] text-[#fdf3e7]" : "bg-[#fde0e8] text-[#c8264f]"}`}
          >
            Total Challenge
          </button>
          <button
            onClick={() => setMode("change")}
            className={`${btn} ${mode === "change" ? "bg-[#c8264f] text-[#fdf3e7]" : "bg-[#fde0e8] text-[#c8264f]"}`}
          >
            Make Change
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm">
          Budget: $
          <input
            type="number"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-20 px-2 py-1 border-2 border-[#fde0e8] rounded"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {packSys.data.map((it, i) => (
          <button
            key={i}
            onClick={() => addToCart(it)}
            className="bg-white rounded-2xl border-2 border-[#fde0e8] p-4 text-center hover:border-[#c8264f]"
          >
            <p className="text-4xl">{it.emoji}</p>
            <p className="font-semibold text-sm mt-1">{it.name}</p>
            <p className="font-mono font-bold text-[#c8264f] mt-1">
              ${it.price.toFixed(2)}
            </p>
          </button>
        ))}
      </div>

      <div className="bg-[#fde0e8] rounded-2xl p-5">
        <p className="font-hand text-xl text-[#c8264f]">
          Cart ({cart.length} item{cart.length === 1 ? "" : "s"})
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          {cart.map((c, i) => (
            <span
              key={i}
              className="px-3 py-1 rounded-full bg-white text-[#2a1a1f] text-sm"
            >
              {c.emoji} {c.name} ${c.price.toFixed(2)}
            </span>
          ))}
          {cart.length === 0 && (
            <p className="text-sm text-[#5a4048]">Tap items to add them.</p>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <p className="font-hand text-lg text-[#c8264f]">
            {mode === "total" ? "What's the total?" : `Change from $${budget}?`}
          </p>
          <input
            type="number"
            step="0.01"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="$0.00"
            className="w-28 px-3 py-2 border-2 border-[#c8264f] rounded font-mono"
          />
          <button className={btnPrimary} onClick={() => setReveal(true)}>
            Check Out
          </button>
          <button className={btnGhost} onClick={reset}>
            ↻ Clear
          </button>
        </div>
        {reveal && (
          <p
            className={`mt-3 font-hand text-2xl ${
              correct ? "text-green-700" : "text-red-700"
            }`}
          >
            {correct
              ? `✓ Right on! ${mode === "total" ? "Total" : "Change"} is $${expected.toFixed(2)}.`
              : `✗ Actual ${mode === "total" ? "total" : "change"}: $${expected.toFixed(2)}`}
          </p>
        )}
      </div>

      <div className="flex justify-center">
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close" : "✎ Edit Store Items"}
        </button>
      </div>

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-2">
          {packSys.data.map((it, i) => (
            <div key={i} className="grid grid-cols-5 gap-2">
              <input
                value={it.emoji}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...it, emoji: e.target.value };
                  packSys.setData(n);
                }}
                className="col-span-1 px-2 py-1 border-2 border-[#fde0e8] rounded text-center"
              />
              <input
                value={it.name}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...it, name: e.target.value };
                  packSys.setData(n);
                }}
                className="col-span-3 px-2 py-1 border-2 border-[#fde0e8] rounded"
              />
              <input
                type="number"
                step="0.01"
                value={it.price}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...it, price: Number(e.target.value) };
                  packSys.setData(n);
                }}
                className="col-span-1 px-2 py-1 border-2 border-[#fde0e8] rounded"
              />
            </div>
          ))}
          <button
            onClick={() =>
              packSys.setData([
                ...packSys.data,
                { name: "New Item", price: 1.0, emoji: "🎁" },
              ])
            }
            className={btnSecondary}
          >
            + Add Item
          </button>
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   TIMELINE CHALLENGE
   ═════════════════════════════════════════════ */

export function Timeline() {
  const packSys = usePack<TimelineEvent>("g.timeline", TIMELINE_PACKS);
  const [order, setOrder] = useState<number[]>([]);
  const [reveal, setReveal] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const shuffled = useMemo(() => {
    return packSys.data
      .map((_, i) => ({ i, sort: Math.sin(i * 7.7 + packSys.packIdx) }))
      .sort((a, b) => a.sort - b.sort)
      .map((v) => v.i);
  }, [packSys.data, packSys.packIdx]);

  const unused = shuffled.filter((i) => !order.includes(i));

  const place = (i: number) => setOrder([...order, i]);
  const removeLast = () => setOrder(order.slice(0, -1));
  const reset = () => {
    setOrder([]);
    setReveal(false);
  };

  const sortedCorrectly = order.every((i, idx) => {
    if (idx === 0) return true;
    return packSys.data[order[idx - 1]].year <= packSys.data[i].year;
  });

  return (
    <div className="space-y-5">
      <PackPicker manager={packSys._manager} onChange={(i) => {
          packSys.setPackIdx(i);
          reset();
        }} />

      <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8]">
        <p className="font-hand text-xl text-[#c8264f]">Pool (click to add in order)</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {unused.map((i) => (
            <button
              key={i}
              onClick={() => place(i)}
              className={`${btn} bg-[#fde0e8] text-[#c8264f] hover:bg-[#c8264f] hover:text-[#fdf3e7] text-sm`}
            >
              {packSys.data[i].event}
            </button>
          ))}
          {unused.length === 0 && (
            <p className="text-sm text-[#5a4048]">All events placed!</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border-4 border-[#c8264f]">
        <p className="font-hand text-xl text-[#c8264f] text-center">
          Your timeline (earliest → latest)
        </p>
        <ol className="mt-4 space-y-2">
          {order.map((i, orderIdx) => {
            const ev = packSys.data[i];
            const prevYear = orderIdx > 0 ? packSys.data[order[orderIdx - 1]].year : -Infinity;
            const isGood = reveal && ev.year >= prevYear;
            const isBad = reveal && ev.year < prevYear;
            return (
              <li
                key={i}
                className={`px-4 py-3 rounded-xl flex justify-between items-center ${
                  isGood
                    ? "bg-green-100"
                    : isBad
                    ? "bg-red-100"
                    : "bg-[#fde0e8]"
                }`}
              >
                <div>
                  <span className="font-semibold text-[#2a1a1f]">{ev.event}</span>
                  {reveal && (
                    <span className="ml-2 text-sm text-[#5a4048]">
                      {ev.year} — {ev.note}
                    </span>
                  )}
                </div>
                {reveal && <span className="font-mono font-bold">{ev.year}</span>}
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex justify-center gap-2">
          <button className={btnSecondary} onClick={removeLast} disabled={order.length === 0}>
            ← Undo last
          </button>
          <button
            className={btnPrimary}
            onClick={() => setReveal(true)}
            disabled={unused.length > 0}
          >
            Check My Order
          </button>
          <button className={btnGhost} onClick={reset}>
            ↻ New Game
          </button>
        </div>

        {reveal && (
          <p
            className={`text-center mt-3 font-hand text-2xl ${
              sortedCorrectly ? "text-green-700" : "text-red-700"
            }`}
          >
            {sortedCorrectly ? "🎉 Timeline is correct!" : "Not quite — check the reds."}
          </p>
        )}
      </div>

      <div className="flex justify-center">
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close Editor" : "✎ Edit Events"}
        </button>
      </div>

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-2">
          {packSys.data.map((ev, i) => (
            <div key={i} className="grid grid-cols-6 gap-2">
              <input
                type="number"
                value={ev.year}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...ev, year: Number(e.target.value) };
                  packSys.setData(n);
                }}
                className="col-span-1 px-2 py-1 border-2 border-[#fde0e8] rounded font-mono"
              />
              <input
                value={ev.event}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...ev, event: e.target.value };
                  packSys.setData(n);
                }}
                className="col-span-2 px-2 py-1 border-2 border-[#fde0e8] rounded"
              />
              <input
                value={ev.note}
                onChange={(e) => {
                  const n = [...packSys.data];
                  n[i] = { ...ev, note: e.target.value };
                  packSys.setData(n);
                }}
                placeholder="Note"
                className="col-span-3 px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
              />
            </div>
          ))}
          <button
            onClick={() =>
              packSys.setData([
                ...packSys.data,
                { year: 2000, event: "New event", note: "" },
              ])
            }
            className={btnSecondary}
          >
            + Add Event
          </button>
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   ESCAPE ROOM (projector)
   ═════════════════════════════════════════════ */

export function EscapeRoomGame() {
  const packSys = usePack<EscapeRoom>("g.escape", ESCAPE_PACKS);
  const [room, setRoom] = useState(0);
  const [attempts, setAttempts] = useState<string[]>([]);
  const [opened, setOpened] = useState<boolean[]>([]);
  const [seconds, setSeconds] = useState(600);
  const [running, setRunning] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showHint, setShowHint] = useState<boolean[]>([]);

  const r = packSys.data[room];

  useEffect(() => {
    if (!running || seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [running, seconds]);

  useEffect(() => {
    if (!r) return;
    setOpened(Array(r.locks.length).fill(false));
    setAttempts(Array(r.locks.length).fill(""));
    setShowHint(Array(r.locks.length).fill(false));
    setSeconds(600);
    setRunning(false);
  }, [r, packSys.packIdx]);

  if (!r) return <p>Loading…</p>;

  const tryLock = (i: number) => {
    if (attempts[i].trim().toLowerCase() === r.locks[i].answer.toLowerCase()) {
      const o = [...opened];
      o[i] = true;
      setOpened(o);
    } else {
      setSeconds((s) => Math.max(0, s - 30));
    }
  };

  const allOpen = opened.every(Boolean) && opened.length > 0;
  const bust = seconds <= 0 && !allOpen;

  return (
    <div className="space-y-5">
      <PackPicker manager={packSys._manager} onChange={(i) => {
          packSys.setPackIdx(i);
          setRoom(0);
        }} />

      <div className="bg-white rounded-2xl p-6 border-4 border-[#c8264f]">
        <div className="flex items-center justify-between">
          <p className="font-hand text-2xl text-[#c8264f]">{r.name}</p>
          <div className="bg-[#2a1a1f] text-[#fdf3e7] px-4 py-2 rounded-full font-mono font-black text-2xl">
            {Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, "0")}
          </div>
        </div>
        <p className="text-[#5a4048] mt-2">{r.story}</p>
        {!running && !allOpen && !bust && (
          <button
            className={`${btnPrimary} mt-4`}
            onClick={() => setRunning(true)}
          >
            ▶ Start Timer
          </button>
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {r.locks.map((lock, i) => (
          <div
            key={i}
            className={`rounded-2xl p-5 border-4 ${
              opened[i] ? "bg-green-100 border-green-500" : "bg-white border-[#c8264f]"
            }`}
          >
            <p className="font-hand text-xl text-[#c8264f]">
              Lock {i + 1} {opened[i] && "🔓"}
            </p>
            <p className="font-semibold text-[#2a1a1f] mt-2">{lock.question}</p>
            {opened[i] ? (
              <p className="font-serif text-3xl font-black text-green-700 mt-3 text-center">
                {lock.digit}
              </p>
            ) : (
              <>
                <input
                  value={attempts[i]}
                  onChange={(e) => {
                    const n = [...attempts];
                    n[i] = e.target.value;
                    setAttempts(n);
                  }}
                  placeholder="Answer…"
                  className="mt-3 w-full px-3 py-2 border-2 border-[#fde0e8] rounded"
                />
                <div className="flex gap-2 mt-2">
                  <button className={`${btnPrimary} text-sm`} onClick={() => tryLock(i)}>
                    Try
                  </button>
                  <button
                    className={`${btnGhost} text-sm`}
                    onClick={() => {
                      const n = [...showHint];
                      n[i] = true;
                      setShowHint(n);
                    }}
                  >
                    💡 Hint
                  </button>
                </div>
                {showHint[i] && (
                  <p className="text-xs text-[#5a4048] mt-2 italic">{lock.hint}</p>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {allOpen && (
        <div className="bg-green-600 text-white rounded-2xl p-6 text-center">
          <p className="font-hand text-3xl">🎉 You escaped!</p>
          <p className="font-serif text-4xl font-black mt-2 tracking-widest">
            Code: {r.locks.map((l) => l.digit).join("")}
          </p>
        </div>
      )}
      {bust && (
        <div className="bg-red-600 text-white rounded-2xl p-6 text-center">
          <p className="font-hand text-3xl">⏰ The bell rang!</p>
          <button
            className={`${btnSecondary} mt-3`}
            onClick={() => {
              setOpened(Array(r.locks.length).fill(false));
              setAttempts(Array(r.locks.length).fill(""));
              setSeconds(600);
              setRunning(true);
            }}
          >
            Try Again
          </button>
        </div>
      )}

      <div className="flex justify-center">
        <button className={btnGhost} onClick={() => setShowEdit((v) => !v)}>
          {showEdit ? "Close" : "✎ Edit Locks"}
        </button>
      </div>

      {showEdit && (
        <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-3">
          <input
            value={r.story}
            onChange={(e) => {
              const n = [...packSys.data];
              n[room] = { ...r, story: e.target.value };
              packSys.setData(n);
            }}
            placeholder="Story"
            className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded"
          />
          {r.locks.map((lock, i) => (
            <div key={i} className="border-l-4 border-[#fde0e8] pl-3 space-y-1">
              <input
                value={lock.question}
                placeholder="Question"
                onChange={(e) => {
                  const n = [...packSys.data];
                  const locks = [...r.locks];
                  locks[i] = { ...lock, question: e.target.value };
                  n[room] = { ...r, locks };
                  packSys.setData(n);
                }}
                className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={lock.answer}
                  placeholder="Answer"
                  onChange={(e) => {
                    const n = [...packSys.data];
                    const locks = [...r.locks];
                    locks[i] = { ...lock, answer: e.target.value };
                    n[room] = { ...r, locks };
                    packSys.setData(n);
                  }}
                  className="px-2 py-1 border-2 border-[#fde0e8] rounded"
                />
                <input
                  value={lock.hint}
                  placeholder="Hint"
                  onChange={(e) => {
                    const n = [...packSys.data];
                    const locks = [...r.locks];
                    locks[i] = { ...lock, hint: e.target.value };
                    n[room] = { ...r, locks };
                    packSys.setData(n);
                  }}
                  className="px-2 py-1 border-2 border-[#fde0e8] rounded"
                />
                <input
                  value={lock.digit}
                  placeholder="Digit/code"
                  onChange={(e) => {
                    const n = [...packSys.data];
                    const locks = [...r.locks];
                    locks[i] = { ...lock, digit: e.target.value };
                    n[room] = { ...r, locks };
                    packSys.setData(n);
                  }}
                  className="px-2 py-1 border-2 border-[#fde0e8] rounded font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════════════════════════
   EDITORS
   ═════════════════════════════════════════════ */

function QAEditor({ data, onChange }: { data: QA[]; onChange: (d: QA[]) => void }) {
  return (
    <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-2">
      <p className="font-hand text-xl text-[#c8264f]">Questions & Answers</p>
      {data.map((qa, i) => (
        <div key={i} className="grid grid-cols-5 gap-2">
          <input
            value={qa.q}
            onChange={(e) => {
              const n = [...data];
              n[i] = { ...qa, q: e.target.value };
              onChange(n);
            }}
            className="col-span-3 px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
          />
          <input
            value={qa.a}
            onChange={(e) => {
              const n = [...data];
              n[i] = { ...qa, a: e.target.value };
              onChange(n);
            }}
            className="col-span-2 px-2 py-1 border-2 border-[#fde0e8] rounded text-sm"
          />
        </div>
      ))}
      <div className="flex gap-2 pt-2">
        <button
          onClick={() => onChange([...data, { q: "", a: "" }])}
          className={btnSecondary}
        >
          + Add
        </button>
        {data.length > 1 && (
          <button
            onClick={() => onChange(data.slice(0, -1))}
            className={btnGhost}
          >
            − Remove last
          </button>
        )}
      </div>
    </div>
  );
}

function MCQEditor({ data, onChange }: { data: MCQ[]; onChange: (d: MCQ[]) => void }) {
  return (
    <div className="bg-white rounded-2xl p-5 border-2 border-[#fde0e8] space-y-4">
      <p className="font-hand text-xl text-[#c8264f]">Multiple-Choice Questions</p>
      {data.map((q, i) => (
        <div key={i} className="border-l-4 border-[#fde0e8] pl-3">
          <input
            value={q.q}
            placeholder="Question"
            onChange={(e) => {
              const n = [...data];
              n[i] = { ...q, q: e.target.value };
              onChange(n);
            }}
            className="w-full px-2 py-1 border-2 border-[#fde0e8] rounded font-semibold"
          />
          <div className="grid grid-cols-2 gap-2 mt-2">
            {q.choices.map((c, j) => (
              <label key={j} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={q.correctIndex === j}
                  onChange={() => {
                    const n = [...data];
                    n[i] = { ...q, correctIndex: j };
                    onChange(n);
                  }}
                />
                <input
                  value={c}
                  onChange={(e) => {
                    const n = [...data];
                    const choices = [...q.choices];
                    choices[j] = e.target.value;
                    n[i] = { ...q, choices };
                    onChange(n);
                  }}
                  className="flex-1 px-2 py-1 border-2 border-[#fde0e8] rounded"
                />
              </label>
            ))}
          </div>
        </div>
      ))}
      <button
        onClick={() =>
          onChange([...data, { q: "", choices: ["", "", "", ""], correctIndex: 0 }])
        }
        className={btnSecondary}
      >
        + Add Question
      </button>
    </div>
  );
}
