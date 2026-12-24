import { DEFAULT_LOOK, HAIRS, type Look, OUTFITS, SKINS } from "./looks";
import { clampKey, POSE_KEYS, type Pose, REST, roundPose } from "./pose";

export type MoveStyle = "smooth" | "snap" | "bounce" | "hard";
export const STYLES: MoveStyle[] = ["smooth", "snap", "bounce", "hard"];
export const BEATS = [0.5, 1, 2, 4] as const;
export const MAX_MOVES = 96;
/** How many backing tracks there are. The number is saved with a dance, so only ever add to the end of the list. */
export const TRACK_COUNT = 19;

export interface Move {
  id: string;
  pose: Pose;
  beats: number;
  style: MoveStyle;
}

export interface Dance {
  id: string;
  name: string;
  dancer: "f" | "m";
  look: Look;
  bpm: number;
  track: number;
  crew: 1 | 3 | 5;
  moves: Move[];
  updated: number;
}

export const newId = () => Math.random().toString(36).slice(2, 10);
export const makeMove = (pose: Pose, beats = 2, style: MoveStyle = "snap"): Move => ({ id: newId(), pose, beats, style });

export function newDance(dancer: "f" | "m", name: string): Dance {
  return { id: newId(), name, dancer, look: { ...DEFAULT_LOOK[dancer] }, bpm: 116, track: 0, crew: 1, moves: [makeMove({ ...REST }, 2, "smooth")], updated: Date.now() };
}

// ---- Share links: every number becomes two base-36 style characters ----
const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
const enc = (v: number) => {
  const n = Math.max(0, Math.min(4095, Math.round(v) + 2048));
  return (CHARS[n >> 6] as string) + (CHARS[n & 63] as string);
};
/** One character names a joint movement. The four at the end came later, when there were more than 64 of them. */
const KEY_CHARS = `${CHARS}!$=:`;
const REST_NUM = POSE_KEYS.map((k) => REST[k]);

/** Only the joints that differ from standing are written, as index and value. */
export function encodeDance(d: Dance): string {
  const head = ["1", d.dancer, d.look.skin, d.look.hair, d.look.outfit, d.bpm, d.track, d.crew].join(".");
  const moves = d.moves.map((m) => {
    let s = `${CHARS[STYLES.indexOf(m.style)]}${CHARS[Math.round(m.beats * 2)]}`;
    POSE_KEYS.forEach((k, i) => {
      if (Math.round(m.pose[k]) !== REST_NUM[i]) s += KEY_CHARS[i] + enc(m.pose[k]);
    });
    return s;
  });
  return [head, encodeURIComponent(d.name.slice(0, 40)).replace(/\./g, "%2E").replace(/~/g, "%7E"), ...moves].join("~");
}

export function decodeDance(code: string): Dance | null {
  try {
    const [head = "", name = "", ...moves] = code.split("~");
    const [v, dancer, skin, hair, outfit, bpm, track, crew] = head.split(".");
    if (v !== "1" || (dancer !== "f" && dancer !== "m") || !moves.length) return null;
    const pick = (x: string | undefined, n: number) => Math.max(0, Math.min(n - 1, Math.floor(Number(x)) || 0));
    const c = Number(crew);
    return {
      id: newId(),
      name: cleanName(decodeURIComponent(name)) || "Shared dance",
      dancer,
      look: { skin: pick(skin, SKINS.length), hair: pick(hair, HAIRS.length), outfit: pick(outfit, OUTFITS.length) },
      bpm: Math.max(70, Math.min(170, Number(bpm) || 116)),
      track: pick(track, TRACK_COUNT),
      crew: c === 3 || c === 5 ? c : 1,
      moves: moves.slice(0, MAX_MOVES).map((m) => {
        const pose = { ...REST };
        for (let i = 2; i + 2 < m.length; i += 3) {
          const k = POSE_KEYS[KEY_CHARS.indexOf(m[i] as string)];
          const hi = CHARS.indexOf(m[i + 1] as string), lo = CHARS.indexOf(m[i + 2] as string);
          if (k && hi >= 0 && lo >= 0) pose[k] = clampKey(k, hi * 64 + lo - 2048);
        }
        const beats = CHARS.indexOf(m[1] as string) / 2;
        return makeMove(pose, (BEATS as readonly number[]).includes(beats) ? beats : 1, STYLES[CHARS.indexOf(m[0] as string)] ?? "snap");
      }),
      updated: Date.now(),
    };
  } catch {
    return null;
  }
}

export const cleanName = (s: string) => s.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40);

// ---- Saved dances, on this device only ----
const KEY = "kpop-dance-maker:v1";
export interface Saved {
  dances: Dance[];
  current: string | null;
  seenHelp: boolean;
}

export function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
    if (raw && Array.isArray(raw.dances)) {
      const dances = raw.dances
        .filter((d) => d && Array.isArray(d.moves) && d.moves.length > 0 && (d.dancer === "f" || d.dancer === "m"))
        .map((d) => ({ ...newDance(d.dancer, "My dance"), ...d, moves: d.moves.map((m) => ({ ...m, pose: roundPose({ ...REST, ...m.pose }) })) }));
      return { dances, current: raw.current ?? null, seenHelp: !!raw.seenHelp };
    }
  } catch {
    // Storage can be blocked or damaged; start fresh.
  }
  return { dances: [], current: null, seenHelp: false };
}

export function save(s: Saved): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
