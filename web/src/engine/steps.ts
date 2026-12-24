import type { Pose, Side } from "../lib/pose";
import type { Hand, Recipe } from "./moves";

/**
 * Writes a dance the way a teacher calls it: which foot goes where, and which
 * leg has the weight. A foot that is not named stays exactly where it stood, and
 * the hips, the free heel and the bend of the knees follow from the weight.
 * Distances are in centimetres. Sideways is towards the dancer's own left.
 */
export type Spot = [side: number, forward: number, out?: number, heel?: number, up?: number];

export interface Call {
  L?: Spot;
  R?: Spot;
  /** Whose foot carries the weight. "C" is both. */
  on?: Side | "C";
  /** Turn by this much first, in degrees. To the left is positive. */
  turn?: number;
  /** Move the middle that spots are measured from: to the left, and forward. */
  go?: [number, number];
  /** Arms by name, "left right", or one name for both. */
  a?: string;
  /** Extra bend of the knees. */
  low?: number;
  /** Hips forward of the feet, and to the side. */
  lean?: [number, number];
  /** Hip tilt. */
  h?: number;
  jump?: number;
  /** Way the knees of the left and right leg point, when it is not the toes. */
  kn?: Partial<Record<Side, [number, number, number]>>;
  /** Bend forward, bend sideways and twist of the upper body, then turn, nod and tilt of the head. */
  b?: [number, number?, number?];
  hd?: [number, number?, number?];
  set?: Partial<Pose>;
  f?: number;
}

type Arm = { at: [number, number, number]; elbow: [number, number, number]; ha?: number; fo?: number; wr?: number; sh?: number };
/** Outwards, up and forward from the middle of the shoulders. */
export const ARMS: Record<string, Arm> = {
  rest: { at: [0.21, -0.45, 0.03], elbow: [0.6, 0, -0.8], ha: 0 },
  still: { at: [0.175, -0.47, 0.0], elbow: [0.3, 0, -1], ha: 2 },
  loose: { at: [0.3, -0.36, 0.08], elbow: [0.7, 0, -0.7], ha: 0 },
  back: { at: [0.27, -0.38, -0.16], elbow: [0.6, 0.2, -0.8], ha: 0 },
  hip: { at: [0.13, -0.33, 0.03], elbow: [1, 0, -0.35], ha: 2, wr: 25 },
  waist: { at: [0.12, -0.31, 0.06], elbow: [1, 0, -0.3], ha: 1, wr: 40 },
  belt: { at: [0.15, -0.37, 0.07], elbow: [1, 0, -0.35], ha: 2, wr: 15 },
  bentF: { at: [0.2, -0.12, 0.3], elbow: [0.8, -0.6, -0.2], ha: 0 },
  bentB: { at: [0.27, -0.24, 0.02], elbow: [0.6, 0, -1], ha: 0 },
  low: { at: [0.18, -0.3, 0.26], elbow: [0.9, -0.2, -0.4], ha: 0 },
  runF: { at: [0.16, -0.08, 0.3], elbow: [0.6, -0.8, -0.2], ha: 2 },
  runB: { at: [0.26, -0.3, -0.08], elbow: [0.5, 0.2, -1], ha: 2 },
  swF: { at: [0.13, -0.1, 0.42], elbow: [0.8, -0.6, 0], ha: 1 },
  swB: { at: [0.32, -0.32, -0.22], elbow: [0.8, 0.2, -0.6], ha: 1 },
  out: { at: [0.57, -0.02, 0.06], elbow: [0, -0.7, -0.7], ha: 1 },
  outLow: { at: [0.48, -0.2, 0.08], elbow: [0, -0.3, -1], ha: 1, wr: -20 },
  outHi: { at: [0.5, 0.24, 0.06], elbow: [0, -0.4, -1], ha: 1 },
  bow: { at: [0.42, 0.12, 0.1], elbow: [0.5, -1, 0], ha: 1 },
  v: { at: [0.36, 0.4, 0.04], elbow: [0.3, 0.3, -1], ha: 1 },
  up: { at: [0.19, 0.45, 0.03], elbow: [1, 0, 0.1], ha: 1 },
  upBent: { at: [0.3, 0.3, 0.08], elbow: [1, -0.4, 0], ha: 1, wr: 20 },
  crown: { at: [0.08, 0.4, 0.08], elbow: [1, 0.1, 0], ha: 0, wr: 20 },
  first: { at: [0.07, -0.22, 0.3], elbow: [1, 0.15, 0], ha: 0 },
  second: { at: [0.5, -0.07, 0.17], elbow: [0.2, 0.2, -1], ha: 0 },
  low5: { at: [0.1, -0.4, 0.17], elbow: [1, 0.1, -0.2], ha: 0 },
  reach: { at: [0.1, 0.1, 0.48], elbow: [0.7, -0.6, 0], ha: 1 },
  front: { at: [0.13, -0.04, 0.47], elbow: [0.6, -0.8, 0], ha: 1 },
  punch: { at: [0.1, 0.0, 0.47], elbow: [0.6, -0.8, 0], ha: 2 },
  guard: { at: [0.12, 0.0, 0.2], elbow: [0.6, -0.9, 0], ha: 2 },
  lead: { at: [0.47, 0.07, 0.2], elbow: [0.2, -1, -0.3], ha: 0 },
  hold: { at: [0.15, -0.09, 0.32], elbow: [1, -0.1, 0], ha: 0, fo: -30 },
  chest: { at: [0.02, -0.12, 0.2], elbow: [1, -0.1, 0], ha: 1 },
  heart: { at: [-0.05, -0.1, 0.17], elbow: [0.8, -0.6, 0.2], ha: 1 },
  fold: { at: [-0.12, -0.05, 0.24], elbow: [1, 0, 0.2], ha: 0 },
  cross: { at: [-0.1, -0.14, 0.22], elbow: [0.6, -0.8, 0.5], ha: 2 },
  crossUp: { at: [-0.05, 0.34, 0.12], elbow: [1, 0, 0.2], ha: 1 },
  acrossLow: { at: [-0.14, -0.3, 0.28], elbow: [0.8, -0.4, 0.3], ha: 1 },
  across: { at: [-0.14, 0.0, 0.34], elbow: [0.8, -0.4, 0.3], ha: 1 },
  clap: { at: [0.055, -0.04, 0.27], elbow: [1, -0.7, -0.1], ha: 1, wr: -20 },
  clapUp: { at: [0.055, 0.34, 0.16], elbow: [1, 0, 0.1], ha: 1 },
  clapSide: { at: [0.3, 0.12, 0.2], elbow: [0.8, -0.8, 0], ha: 1 },
  snap: { at: [0.34, 0.02, 0.24], elbow: [0.6, -1, 0], ha: 5 },
  pointUp: { at: [0.34, 0.42, 0.08], elbow: [1, 0, -0.3], ha: 3 },
  pointOut: { at: [0.57, 0.04, 0.12], elbow: [0, -1, -0.2], ha: 3 },
  pointF: { at: [0.12, 0.0, 0.47], elbow: [0.6, -0.8, 0], ha: 3 },
  pointDn: { at: [0.44, -0.36, 0.18], elbow: [0.4, 0, -1], ha: 3 },
  pointX: { at: [-0.16, -0.34, 0.3], elbow: [0.8, -0.3, 0.3], ha: 3 },
  hair: { at: [0.11, 0.17, -0.06], elbow: [1, 0.35, 0.1], ha: 0 },
  hat: { at: [0.13, 0.2, 0.12], elbow: [1, 0.1, 0.1], ha: 1 },
  cheek: { at: [0.11, 0.05, 0.13], elbow: [0.7, -0.8, 0.2], ha: 1 },
  face1: { at: [0.06, 0.22, 0.18], elbow: [1, 0.2, 0], ha: 1 },
  face2: { at: [0.06, -0.02, 0.2], elbow: [1, -0.2, 0], ha: 1 },
  elbowOut: { at: [0.15, -0.08, 0.14], elbow: [1, 0.25, -0.1], ha: 2 },
  elbowUp: { at: [0.17, 0.02, 0.12], elbow: [1, 0.6, 0], ha: 2 },
  muscle: { at: [0.36, 0.22, 0.02], elbow: [1, -0.6, 0], ha: 2 },
  lock: { at: [0.28, -0.28, 0.16], elbow: [1, 0.35, -0.1], ha: 2 },
  roll1: { at: [-0.04, 0.03, 0.27], elbow: [1, -0.2, 0], ha: 2 },
  roll2: { at: [-0.04, -0.12, 0.2], elbow: [1, -0.2, 0], ha: 2 },
  waveHi: { at: [0.52, 0.14, 0.08], elbow: [0, -0.6, -0.8], ha: 1, wr: -45 },
  waveMid: { at: [0.5, 0.0, 0.1], elbow: [0, 0.8, -0.5], ha: 1, wr: 40 },
  waveLow: { at: [0.5, -0.14, 0.1], elbow: [0, 0.6, -0.8], ha: 1, wr: 35 },
  hula1: { at: [0.5, -0.05, 0.16], elbow: [0.2, 0.3, -1], ha: 1, wr: -25 },
  hula2: { at: [0.02, -0.06, 0.24], elbow: [1, 0.1, 0], ha: 1, wr: 10 },
  floor: { at: [0.16, -0.5, 0.2], elbow: [1, 0, -0.2], ha: 1 },
  skirt: { at: [0.34, -0.3, 0.14], elbow: [1, 0, -0.3], ha: 2 },
  skirtUp: { at: [0.46, -0.04, 0.12], elbow: [0.6, -0.4, -0.6], ha: 2 },
  slot: { at: [0.11, -0.03, 0.22], elbow: [0.6, -0.9, 0], ha: 1, fo: -50 },
};

interface Print { x: number; z: number; dir: number; heel: number; up: number }
const D = Math.PI / 180;
const MADE: Recipe[] = [];
const seen = new Map<string, string>();
const r1 = (n: number) => Math.round(n * 1000) / 1000;

export class Caller {
  private count = 0;
  private cx = 0;
  private cz = 0;
  private turn = 0;
  private feet: Record<Side, Print> = { L: { x: 9, z: 0, dir: 12, heel: 0, up: 0 }, R: { x: -9, z: 0, dir: -12, heel: 0, up: 0 } };
  private on: Side | "C" = "C";
  constructor(private name: string, private base: Call = {}) {}

  /** Back to standing in the middle, for the start of a phrase that gets mirrored. */
  home(): this {
    this.cx = this.cz = this.turn = 0;
    this.on = "C";
    this.feet = { L: { x: 9, z: 0, dir: 12, heel: 0, up: 0 }, R: { x: -9, z: 0, dir: -12, heel: 0, up: 0 } };
    return this;
  }

  /** One step: how long it lasts and how it arrives, such as "1b", then what the body does. */
  s(time: string, call: Call = {}): string {
    const c = { ...this.base, ...call };
    const by = call.turn ?? 0;
    this.turn += by;
    if (this.turn > 180 && Math.abs(by) < 180) this.turn -= 360;
    if (this.turn < -180 && Math.abs(by) < 180) this.turn += 360;
    const sin = Math.sin(this.turn * D), cos = Math.cos(this.turn * D);
    if (call.go) { this.cx += call.go[0] * cos + call.go[1] * sin; this.cz += call.go[1] * cos - call.go[0] * sin; }
    const world = (x: number, z: number) => ({ x: this.cx + x * cos + z * sin, z: this.cz - x * sin + z * cos });
    this.on = call.on ?? this.on;
    for (const s of ["L", "R"] as Side[]) {
      const k = s === "L" ? 1 : -1, f = this.feet[s], to = call[s];
      if (to) {
        const [x, z, out = 12, heel, up = 0] = to;
        Object.assign(f, world(x, z), { dir: this.turn + k * out, up, heel: heel ?? -1 });
      } else if (by) f.dir += by;
      if (!to && !f.up) f.heel = -1;
    }
    // ---- Hips over the standing foot ----
    const { L, R } = this.feet;
    const dx = R.x - L.x, dz = R.z - L.z, gap = Math.hypot(dx, dz);
    const near = this.on === "C" ? 0.5 : Math.min(0.5, 6.5 / Math.max(gap, 1));
    const w = this.on === "R" ? 1 - near : near;
    const [fwd, side] = c.lean ?? [0, 0];
    // Bent knees push the hips back a little, and the chest comes forward to balance them.
    const sit = Math.max(0, c.low ?? 0) * 0.28;
    const hx = L.x + dx * w + side * cos + (fwd - sit) * sin, hz = L.z + dz * w - side * sin + (fwd - sit) * cos;
    const ask = c.low ?? 0;
    // A few centimetres already bend the knees a lot, so small asks are kept small.
    let low = ask < 0 ? 1 + ask : ask < 14 ? 1 + ask * 0.62 : 9.7 + (ask - 14) * 1.15;
    const feet: Recipe["feet"] = {};
    for (const s of ["L", "R"] as Side[]) {
      const k = s === "L" ? 1 : -1, f = this.feet[s];
      const px = f.x - hx, pz = f.z - hz;
      const lx = px * cos - pz * sin, lz = px * sin + pz * cos;
      const flat = Math.hypot(lx - k * 8.7, lz);
      const free = this.on !== "C" && this.on !== s;
      let heel = f.heel;
      if (heel < 0 && !(call[s] && call[s][3] !== undefined)) heel = f.up ? 20 : free ? Math.min(46, 14 + flat * 0.75 * (lz > 12 ? 0.35 : 1)) : 0;
      f.heel = heel;
      if (!f.up) low = Math.max(low, 86 - Math.sqrt(Math.max(900, 84.6 ** 2 - flat ** 2)) - Math.max(0, Math.sin(heel * D)) * 13 + (c.low !== undefined && c.low <= -3 ? -0.6 : 1));
      let out = k * (((f.dir - this.turn + 540) % 360) - 180);
      if (out > 75) out = 75;
      if (out < -45) out = -45;
      const knee = c.kn?.[s] ?? (f.up > 12 ? ([0.25 + Math.max(0, out) / 90, 0.6, 1] as [number, number, number]) : undefined);
      feet[s] = { x: r1((k * hx + k * lx) / 100), z: r1((hz + lz) / 100), up: f.up / 100, out: Math.round(out), heel: Math.round(heel), ...(knee ? { knee } : {}) };
    }
    const lead = this.on === "L" ? -1 : this.on === "R" ? 1 : 0;
    const tilt = (c.h ?? 6) * lead;
    const [asked = 0, sideways = 0, twist = 0] = c.b ?? [];
    const bend = asked + sit * 2.2;
    const [look = 0, nod = 0, cock = 0] = c.hd ?? [];
    const set: Partial<Pose> = {
      hipP: bend * 0.35, spP: bend * 0.4, chP: bend * 0.25, hdP: nod - bend * 0.5,
      hipS: tilt, spS: -tilt * 0.75 + sideways * 0.55, chS: -tilt * 0.15 + sideways * 0.45, hdS: cock - sideways * 0.3 + tilt * 0.15,
      hipT: -twist * 0.25, spT: twist * 0.45, chT: twist * 0.6, hdT: look - twist * 0.6,
      turn: this.turn, jump: c.jump ?? 0, face: c.f ?? 1, ...c.set,
    };
    const [la = "loose", ra = la] = (c.a ?? "loose").split(" ");
    const arm = (n: string): Arm => {
      const a = ARMS[n];
      if (!a) throw new Error(`No arm called ${n}`);
      return a;
    };
    const l = arm(la), r = arm(ra);
    const hand = (a: Arm): Hand => ({ at: a.at, elbow: a.elbow });
    const after: Partial<Pose> = { LHa: l.ha ?? 0, RHa: r.ha ?? 0, LFo: l.fo ?? 0, RFo: r.fo ?? 0, LWr: l.wr ?? 0, RWr: r.wr ?? 0 };
    const recipe: Omit<Recipe, "name"> = { set, hips: [r1(hx / 100), r1(low / 100), r1(hz / 100)], feet, hands: { L: hand(l), R: hand(r) }, after };
    if (Math.abs(this.turn) > 180) this.turn = ((((this.turn + 180) % 360) + 360) % 360) - 180;
    const key = JSON.stringify(recipe);
    let name = seen.get(key);
    if (!name) {
      name = `${this.name} step ${++this.count}`;
      seen.set(key, name);
      MADE.push({ name, ...recipe });
    }
    return `${name} ${time}`;
  }
}
export const madeSteps = (): Recipe[] => MADE;

/** The other way round: every step with left and right swapped. */
export const flip = (steps: string) => steps.split(" / ").map((s) => {
  const f = s.startsWith("<") ? s.slice(1) : `<${s}`;
  return f.replace(/@(-?\d+)$/, (_, n: string) => `@${-Number(n)}`);
}).join(" / ");
export const both = (steps: string) => `${steps} / ${flip(steps)}`;
export const twice = (steps: string) => `${steps} / ${steps}`;
export const join = (...parts: string[]) => parts.join(" / ");
