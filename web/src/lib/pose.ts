/**
 * A pose is a flat set of numbers, one per joint movement, in degrees or
 * centimetres. Left and right share the same meaning ("raise 90" is out to the
 * side on both arms), so a pose can be flipped by swapping the two sides.
 */
export type Side = "L" | "R";

export const CENTER_KEYS = [
  "x", "z", "turn", "jump",
  "hipP", "hipS", "hipT",
  "spP", "spS", "spT",
  "chP", "chS", "chT",
  "hdP", "hdS", "hdT",
  "face",
] as const;
export const ARM_KEYS = ["Sh", "Ad", "Ar", "At", "El", "Fo", "Wr", "Ws", "Ha"] as const;
export const LEG_KEYS = ["Ld", "Lr", "Lt", "Kn", "An", "Fs"] as const;

/**
 * Added with full joint movement. Dances saved before then don't have these, and
 * zero always means "as it was", so an old pose looks the same.
 */
export const CENTER_MORE = ["tipP", "tipS", "nkP", "nkS", "nkT"] as const;
export const ARM_MORE = ["Sf", "Th", "Fi", "Fm", "Fr", "Fz"] as const;
export const LEG_MORE = ["Ft", "To"] as const;
/** Fingers are kept as a change from the chosen hand shape. */
export const FINGER_KEYS = ["Fi", "Fm", "Fr", "Th", "Fz"] as const;

type CenterKey = (typeof CENTER_KEYS)[number] | (typeof CENTER_MORE)[number];
export type ArmKey = (typeof ARM_KEYS)[number] | (typeof ARM_MORE)[number];
export type LegKey = (typeof LEG_KEYS)[number] | (typeof LEG_MORE)[number];
export type PoseKey = CenterKey | `${Side}${ArmKey}` | `${Side}${LegKey}`;
export type Pose = Record<PoseKey, number>;

/** Order used by share links. Only ever add to the end. */
export const POSE_KEYS: PoseKey[] = [
  ...CENTER_KEYS,
  ...(["L", "R"] as const).flatMap((s) => [
    ...ARM_KEYS.map((k) => `${s}${k}` as PoseKey),
    ...LEG_KEYS.map((k) => `${s}${k}` as PoseKey),
  ]),
  ...CENTER_MORE,
  ...(["L", "R"] as const).flatMap((s) => [...ARM_MORE, ...LEG_MORE].map((k) => `${s}${k}` as PoseKey)),
];
export const armKeys = (s: Side): PoseKey[] => [...ARM_KEYS, ...ARM_MORE].map((k) => `${s}${k}` as PoseKey);
export const legKeys = (s: Side): PoseKey[] => [...LEG_KEYS, ...LEG_MORE].map((k) => `${s}${k}` as PoseKey);

const LIMITS: Record<string, [number, number]> = {
  x: [-150, 150], z: [-120, 120], turn: [-360, 360], jump: [0, 60],
  hipP: [-45, 60], hipS: [-30, 30], hipT: [-45, 45],
  spP: [-30, 50], spS: [-35, 35], spT: [-35, 35],
  chP: [-30, 40], chS: [-30, 30], chT: [-40, 40],
  hdP: [-50, 50], hdS: [-40, 40], hdT: [-80, 80],
  face: [0, 5],
  Sh: [-10, 30], Ad: [-130, 170], Ar: [0, 180], At: [-150, 150], El: [0, 150], Fo: [-100, 100],
  Wr: [-80, 80], Ws: [-35, 35], Ha: [0, 5],
  tipP: [-180, 180], tipS: [-180, 180], nkP: [-35, 35], nkS: [-30, 30], nkT: [-45, 45],
  Sf: [-25, 30], Ft: [-35, 35], To: [-35, 60],
  Fi: [-110, 115], Fm: [-110, 115], Fr: [-110, 115], Th: [-75, 75], Fz: [-24, 24],
  Ld: [-180, 180], Lr: [0, 130], Lt: [-80, 80], Kn: [0, 150], An: [-40, 60], Fs: [-30, 30],
};

export function limits(key: PoseKey): [number, number] {
  return LIMITS[key] ?? LIMITS[key.slice(1)] ?? [-180, 180];
}

export function clampKey(key: PoseKey, v: number): number {
  const [lo, hi] = limits(key);
  return Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : 0));
}

export const REST: Pose = (() => {
  const p = {} as Pose;
  for (const k of POSE_KEYS) p[k] = 0;
  for (const s of ["L", "R"] as const) {
    p[`${s}Ad`] = 20;
    p[`${s}Ar`] = 14;
    p[`${s}El`] = 14;
    p[`${s}Lr`] = 5;
    p[`${s}Lt`] = 12;
  }
  return p;
})();

const FLIPPED = new Set<PoseKey>(["x", "turn", "hipS", "hipT", "spS", "spT", "chS", "chT", "hdS", "hdT", "tipS", "nkS", "nkT"]);

/** Left becomes right, as if seen in the practice-room mirror. */
export function mirrorPose(p: Pose): Pose {
  const out = {} as Pose;
  for (const k of POSE_KEYS) {
    if (FLIPPED.has(k)) out[k] = p[k] === 0 ? 0 : -p[k];
    else if (k[0] === "L" && k.length > 1) out[k] = p[`R${k.slice(1)}` as PoseKey];
    else if (k[0] === "R") out[k] = p[`L${k.slice(1)}` as PoseKey];
    else out[k] = p[k];
  }
  return out;
}

/** Give one side of the body the other side's arm and leg. */
export function copySide(p: Pose, from: Side): Pose {
  const to = from === "L" ? "R" : "L";
  const out = { ...p };
  for (const k of [...armKeys(from), ...legKeys(from)]) out[`${to}${k.slice(1)}` as PoseKey] = p[k];
  return out;
}

export function roundPose(p: Pose): Pose {
  const out = {} as Pose;
  for (const k of POSE_KEYS) out[k] = Math.round(clampKey(k, p[k])) || 0;
  return out;
}

export function samePose(a: Pose, b: Pose): boolean {
  return POSE_KEYS.every((k) => Math.round(a[k]) === Math.round(b[k]));
}

export const FACES = ["Smile", "Big smile", "Wink", "Cool", "Wow", "Fierce"] as const;
export const HANDS = ["Relaxed", "Open", "Fist", "Point", "Peace", "Finger heart"] as const;
