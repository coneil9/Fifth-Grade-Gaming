// Room state for multiplayer games.
//
// Two storage backends, auto-selected:
//   - "memory": module-level Map. Works for local dev and single-instance deploys.
//   - "upstash": Upstash Redis REST API. Works on Vercel across serverless invocations.
//
// To enable Upstash on Vercel:
//   1. In your Vercel dashboard → Storage → add an Upstash Redis integration.
//   2. It auto-injects KV_REST_API_URL and KV_REST_API_TOKEN env vars.
//   3. Redeploy. This module detects them and switches automatically.

export type Player = {
  id: string;
  name: string;
  team?: string;
  score: number;
  joinedAt: number;
  lastAnswerQ?: number;
  lastAnswer?: unknown;
  lastAnswerCorrect?: boolean;
  lastAnswerAtMs?: number;
};

export type RoomState =
  | { phase: "lobby" }
  | {
      phase: "question";
      questionIndex: number;
      prompt: string;
      choices?: string[];
      startedAt: number;
      timeLimitMs: number;
      correctIndex?: number;
    }
  | {
      phase: "reveal";
      questionIndex: number;
      prompt: string;
      choices?: string[];
      correctIndex?: number;
    }
  | { phase: "ended" };

export type Room = {
  code: string;
  gameId: string;
  hostToken: string;
  createdAt: number;
  updatedAt: number;
  players: Record<string, Player>;
  state: RoomState;
};

/* ─────────── Backend selection ─────────── */

// Accept every env-var naming pattern Vercel + Upstash have used over time.
function pickEnv(suffixes: string[]): string {
  // Direct exact matches first (fast path)
  for (const s of suffixes) {
    const v = process.env[s];
    if (v) return v;
  }
  // Scan all env for *_<suffix> matches (Vercel marketplace integrations
  // sometimes add a prefix like STORAGE_<name>_).
  for (const key of Object.keys(process.env)) {
    for (const s of suffixes) {
      if (key.endsWith(`_${s}`) || key === s) {
        const v = process.env[key];
        if (v) return v;
      }
    }
  }
  return "";
}

const UPSTASH_URL = pickEnv([
  "KV_REST_API_URL",
  "UPSTASH_REDIS_REST_URL",
  "REDIS_REST_API_URL",
  "REDIS_URL", // last resort
]);
const UPSTASH_TOKEN = pickEnv([
  "KV_REST_API_TOKEN",
  "UPSTASH_REDIS_REST_TOKEN",
  "REDIS_REST_API_TOKEN",
]);
const USE_UPSTASH = Boolean(
  UPSTASH_URL && UPSTASH_TOKEN && UPSTASH_URL.startsWith("http")
);

const ROOM_TTL_SECONDS = 4 * 60 * 60; // 4 hours

async function redis(cmd: (string | number)[]): Promise<unknown> {
  const r = await fetch(`${UPSTASH_URL}/${cmd.map(encodeURIComponent).join("/")}`, {
    headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Upstash ${r.status}: ${await r.text()}`);
  const data = (await r.json()) as { result: unknown };
  return data.result;
}

async function redisPost(cmd: (string | number)[], body: string): Promise<unknown> {
  const r = await fetch(`${UPSTASH_URL}/${cmd.map(encodeURIComponent).join("/")}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
    body,
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Upstash ${r.status}: ${await r.text()}`);
  const data = (await r.json()) as { result: unknown };
  return data.result;
}

async function kvGet(key: string): Promise<Room | null> {
  if (USE_UPSTASH) {
    const raw = (await redis(["get", key])) as string | null;
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Room;
    } catch {
      return null;
    }
  }
  return memory.get(key) ?? null;
}

async function kvSet(key: string, value: Room): Promise<void> {
  const serialized = JSON.stringify(value);
  if (USE_UPSTASH) {
    await redisPost(["set", key, "EX", ROOM_TTL_SECONDS], serialized);
    return;
  }
  memory.set(key, value);
}

/* ─────────── In-memory fallback ─────────── */

declare global {
  var __gmaRooms: Map<string, Room> | undefined;
}
const memory: Map<string, Room> =
  globalThis.__gmaRooms ?? (globalThis.__gmaRooms = new Map());

function gcMemory() {
  const now = Date.now();
  for (const [code, r] of memory) {
    if (now - r.updatedAt > ROOM_TTL_SECONDS * 1000) memory.delete(code);
  }
}

/* ─────────── Utilities ─────────── */

function randomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 5; i++)
    out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function randomId(): string {
  return Math.random().toString(36).slice(2, 10);
}

const key = (code: string) => `room:${code.toUpperCase()}`;

/* ─────────── Public API ─────────── */

export async function createRoom(gameId: string): Promise<Room> {
  if (!USE_UPSTASH) gcMemory();
  let code = randomCode();
  for (let i = 0; i < 5; i++) {
    const existing = await kvGet(key(code));
    if (!existing) break;
    code = randomCode();
  }
  const room: Room = {
    code,
    gameId,
    hostToken: randomId(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    players: {},
    state: { phase: "lobby" },
  };
  await kvSet(key(code), room);
  return room;
}

export async function getRoom(code: string): Promise<Room | null> {
  return kvGet(key(code));
}

export function requireHost(room: Room, token: string): boolean {
  return room.hostToken === token;
}

export async function joinRoom(
  code: string,
  name: string,
  team?: string
): Promise<{ room: Room; playerId: string } | null> {
  const room = await getRoom(code);
  if (!room) return null;
  const playerId = randomId();
  room.players[playerId] = {
    id: playerId,
    name: name.slice(0, 20),
    team,
    score: 0,
    joinedAt: Date.now(),
  };
  room.updatedAt = Date.now();
  await kvSet(key(code), room);
  return { room, playerId };
}

export async function setState(
  code: string,
  token: string,
  state: RoomState
): Promise<Room | null> {
  const room = await getRoom(code);
  if (!room || !requireHost(room, token)) return null;
  room.state = state;
  room.updatedAt = Date.now();
  await kvSet(key(code), room);
  return room;
}

export async function recordAnswer(
  code: string,
  playerId: string,
  answer: unknown
): Promise<Room | null> {
  const room = await getRoom(code);
  if (!room) return null;
  const player = room.players[playerId];
  if (!player) return room;
  const s = room.state;
  if (s.phase !== "question") return room;
  if (player.lastAnswerQ === s.questionIndex) return room;

  player.lastAnswer = answer;
  player.lastAnswerQ = s.questionIndex;
  player.lastAnswerAtMs = Date.now();

  let correct = false;
  if (
    s.correctIndex !== undefined &&
    typeof answer === "number" &&
    answer === s.correctIndex
  ) {
    correct = true;
  }
  player.lastAnswerCorrect = correct;
  if (correct) {
    const elapsed = Date.now() - s.startedAt;
    const base = 1000;
    const timeBonus = Math.max(
      0,
      Math.round((1 - elapsed / s.timeLimitMs) * 500)
    );
    player.score += base + timeBonus;
  }

  room.updatedAt = Date.now();
  await kvSet(key(code), room);
  return room;
}

export function studentView(room: Room, playerId: string) {
  const me = room.players[playerId];
  const state = room.state;
  let safeState: RoomState = state;
  if (state.phase === "question") {
    safeState = {
      phase: "question",
      questionIndex: state.questionIndex,
      prompt: state.prompt,
      choices: state.choices,
      startedAt: state.startedAt,
      timeLimitMs: state.timeLimitMs,
    };
  }
  return {
    code: room.code,
    gameId: room.gameId,
    state: safeState,
    me: me
      ? {
          id: me.id,
          name: me.name,
          team: me.team,
          score: me.score,
          lastAnswerQ: me.lastAnswerQ,
          lastAnswerCorrect: me.lastAnswerCorrect,
        }
      : null,
    playerCount: Object.keys(room.players).length,
  };
}

export function hostView(room: Room) {
  return {
    code: room.code,
    gameId: room.gameId,
    state: room.state,
    players: Object.values(room.players).sort((a, b) => b.score - a.score),
  };
}

export function backendInfo() {
  return { backend: USE_UPSTASH ? "upstash" : "memory" };
}
