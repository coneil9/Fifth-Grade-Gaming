"use client";

import { useEffect, useRef, useState } from "react";

type StudentState = {
  code: string;
  gameId: string;
  state:
    | { phase: "lobby" }
    | {
        phase: "question";
        questionIndex: number;
        prompt: string;
        choices?: string[];
        startedAt: number;
        timeLimitMs: number;
      }
    | {
        phase: "reveal";
        questionIndex: number;
        prompt: string;
        choices?: string[];
        correctIndex?: number;
      }
    | { phase: "ended" };
  me: {
    id: string;
    name: string;
    team?: string;
    score: number;
    lastAnswerQ?: number;
    lastAnswerCorrect?: boolean;
  } | null;
  playerCount: number;
};

const COLORS = ["#c8264f", "#2563eb", "#eab308", "#16a34a"];
const SHAPES = ["▲", "◆", "●", "■"];

export default function StudentClient({ code }: { code: string }) {
  const [name, setName] = useState("");
  const [team, setTeam] = useState<string>("");
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [state, setState] = useState<StudentState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [submittedFor, setSubmittedFor] = useState<number | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Restore session from localStorage if the room is still valid
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`student.${code}`);
      if (raw) {
        const s = JSON.parse(raw);
        setPlayerId(s.playerId);
        setName(s.name);
        if (s.team) setTeam(s.team);
      }
    } catch {}
  }, [code]);

  // Poll for updates once joined. If the room disappears, clear and let user rejoin.
  useEffect(() => {
    if (!playerId) return;
    let dead = false;
    const tick = async () => {
      try {
        const r = await fetch(
          `/api/room/poll?code=${code}&playerId=${playerId}`,
          { cache: "no-store" }
        );
        if (!r.ok) {
          if (r.status === 404) {
            if (dead) return;
            // room is gone — clear session and let student re-join
            try {
              localStorage.removeItem(`student.${code}`);
            } catch {}
            setPlayerId(null);
            setError("The room has ended. Enter a new code or ask your teacher.");
          }
          return;
        }
        const data = (await r.json()) as StudentState;
        setState(data);
        // server didn't recognise us (e.g. teacher ended room and started new one)
        if (!data.me) {
          try {
            localStorage.removeItem(`student.${code}`);
          } catch {}
          setPlayerId(null);
          setError("You were removed from the room. Please rejoin.");
        }
      } catch (e) {
        // network blip — keep trying
      }
    };
    tick();
    pollRef.current = setInterval(tick, 1200);
    return () => {
      dead = true;
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [playerId, code]);

  const startOver = () => {
    try {
      localStorage.removeItem(`student.${code}`);
    } catch {}
    setPlayerId(null);
    setState(null);
    setError(null);
  };

  const join = async () => {
    if (!name.trim() || joining) return;
    setError(null);
    setJoining(true);
    try {
      const r = await fetch("/api/room/join", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code, name: name.trim(), team: team || undefined }),
      });
      const text = await r.text();
      let data: { error?: string; playerId?: string; name?: string } = {};
      try {
        data = JSON.parse(text);
      } catch {}
      if (!r.ok) {
        if (r.status === 404) {
          setError(
            `Room "${code}" doesn't exist yet. Ask your teacher to tap "Create Room & Start" on their screen.`
          );
        } else {
          setError(data.error || `Couldn't join (status ${r.status}).`);
        }
        setJoining(false);
        return;
      }
      if (!data.playerId) {
        setError("Server didn't return a player ID. Try again.");
        setJoining(false);
        return;
      }
      setPlayerId(data.playerId);
      try {
        localStorage.setItem(
          `student.${code}`,
          JSON.stringify({ playerId: data.playerId, name: data.name, team })
        );
      } catch {}
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(
        `Network error: ${msg}. Make sure your phone and the laptop are on the same WiFi.`
      );
    } finally {
      setJoining(false);
    }
  };

  const submit = async (answer: unknown, qIdx: number) => {
    if (!playerId) return;
    setSubmittedFor(qIdx);
    try {
      await fetch("/api/room/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code, playerId, answer }),
      });
    } catch {}
  };

  // Join / name-entry screen
  if (!playerId) {
    return (
      <div className="min-h-screen flex flex-col bg-[#fdf3e7]">
        <div className="checker-border h-6" />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl p-8 border-4 border-[#c8264f] max-w-md w-full">
            <div className="text-center">
              <p className="font-hand text-2xl text-[#c8264f]">Room</p>
              <p className="font-mono text-4xl font-black tracking-[0.3em] text-[#2a1a1f] mt-1">
                {code}
              </p>
            </div>

            <h1 className="font-serif text-2xl font-black text-[#2a1a1f] mt-5 text-center">
              What&apos;s your name?
            </h1>

            <input
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 20))}
              onKeyDown={(e) => e.key === "Enter" && join()}
              placeholder="Your name"
              autoFocus
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="words"
              className="mt-5 w-full px-4 py-4 rounded-xl border-4 border-[#fde0e8] focus:outline-none focus:border-[#c8264f] text-center text-2xl"
            />

            <div className="mt-4">
              <p className="text-xs text-[#5a4048] mb-1 text-center">
                Team (only for team games, otherwise leave blank):
              </p>
              <div className="flex gap-2">
                {["", "Penguins", "Polar Bears"].map((t) => (
                  <button
                    key={t || "none"}
                    onClick={() => setTeam(t)}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold ${
                      team === t
                        ? "bg-[#c8264f] text-[#fdf3e7]"
                        : "bg-[#fde0e8] text-[#c8264f]"
                    }`}
                  >
                    {t || "No team"}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={join}
              disabled={!name.trim() || joining}
              className="mt-5 w-full px-6 py-4 rounded-full bg-[#c8264f] text-[#fdf3e7] font-semibold text-xl hover:bg-[#b01f44] active:scale-95 transition disabled:opacity-40"
            >
              {joining ? "Joining…" : "Join Game →"}
            </button>

            {error && (
              <div className="mt-4 bg-red-50 border-2 border-red-300 rounded-xl p-3 text-red-800 text-sm">
                <p className="font-semibold">⚠️ {error}</p>
                <button
                  onClick={startOver}
                  className="mt-2 text-xs underline text-red-700"
                >
                  Clear this and try a different code
                </button>
              </div>
            )}

            <p className="text-xs text-[#5a4048] mt-4 text-center">
              Trouble joining? Make sure you&apos;re on the same WiFi as the teacher&apos;s
              laptop, and that they&apos;ve created the room.
            </p>
          </div>
        </main>
        <div className="checker-border h-6" />
      </div>
    );
  }

  const s = state?.state;
  const me = state?.me;
  const alreadyAnswered =
    s?.phase === "question" && me?.lastAnswerQ === s.questionIndex;

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf3e7]">
      <div className="checker-border h-6" />
      <header className="bg-[#c8264f] text-[#fdf3e7] px-5 py-3 flex items-center justify-between">
        <div>
          <p className="font-hand text-sm opacity-80">Room {code}</p>
          <p className="font-serif font-black text-xl truncate max-w-[180px]">
            {me?.name}
          </p>
          {me?.team && (
            <span className="text-xs bg-[#fde0e8] text-[#c8264f] px-2 py-0.5 rounded-full font-semibold">
              {me.team}
            </span>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs opacity-80">Score</p>
          <p className="font-mono font-black text-3xl">{me?.score ?? 0}</p>
        </div>
      </header>
      <div className="checker-border h-6" />

      <main className="flex-1 p-5">
        {!s || s.phase === "lobby" ? (
          <div className="bg-white rounded-2xl p-8 border-2 border-[#fde0e8] text-center">
            <p className="font-hand text-3xl text-[#c8264f]">You&apos;re in! 🎉</p>
            <p className="text-[#5a4048] mt-2">
              Wait for your teacher to start the game.
            </p>
            <p className="text-sm text-[#5a4048] mt-4">
              {state?.playerCount} student{state?.playerCount === 1 ? "" : "s"} in room
            </p>
          </div>
        ) : s.phase === "question" ? (
          <div>
            <p className="text-center font-hand text-xl text-[#c8264f]">
              Question {s.questionIndex + 1}
            </p>
            <p className="text-center text-lg sm:text-xl font-semibold text-[#2a1a1f] mt-1 mb-5">
              {s.prompt}
            </p>
            {alreadyAnswered ? (
              <div className="bg-white rounded-2xl p-8 border-2 border-[#fde0e8] text-center">
                <p className="font-hand text-3xl text-[#c8264f]">
                  Answer locked in! ✓
                </p>
                <p className="text-[#5a4048] mt-2">Waiting for your classmates…</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {(s.choices ?? ["A", "B", "C", "D"]).map((c, i) => (
                  <button
                    key={i}
                    onClick={() => submit(i, s.questionIndex)}
                    disabled={submittedFor === s.questionIndex}
                    className="aspect-square rounded-2xl flex flex-col items-center justify-center text-white font-bold shadow-lg active:scale-95 transition disabled:opacity-60 p-3"
                    style={{ background: COLORS[i % 4] }}
                  >
                    <span className="text-5xl mb-2">{SHAPES[i % 4]}</span>
                    <span className="text-base sm:text-lg text-center">{c}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : s.phase === "reveal" ? (
          <div className="bg-white rounded-2xl p-8 border-4 border-[#c8264f] text-center">
            <p className="font-hand text-2xl text-[#c8264f]">
              {me?.lastAnswerQ === s.questionIndex && me?.lastAnswerCorrect
                ? "✓ Correct!"
                : me?.lastAnswerQ === s.questionIndex
                ? "✗ Not this time"
                : "⏱ No answer"}
            </p>
            {s.correctIndex !== undefined && s.choices && (
              <p className="mt-3 text-lg text-[#2a1a1f]">
                Answer:{" "}
                <span className="font-bold">{s.choices[s.correctIndex]}</span>
              </p>
            )}
            <p className="mt-4 font-serif text-3xl text-[#c8264f] font-black">
              Score: {me?.score ?? 0}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 border-4 border-[#c8264f] text-center">
            <p className="font-hand text-3xl text-[#c8264f]">🎉 Game over!</p>
            <p className="mt-2 text-xl text-[#2a1a1f]">
              Final score:{" "}
              <span className="font-bold">{me?.score ?? 0}</span>
            </p>
          </div>
        )}

        <button
          onClick={startOver}
          className="mt-6 w-full text-xs text-[#5a4048] underline"
        >
          Leave and rejoin
        </button>
      </main>
      <div className="checker-border h-6" />
    </div>
  );
}
