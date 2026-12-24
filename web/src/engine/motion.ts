import { MathUtils, Quaternion, Vector3 } from "three";
import type { Move, MoveStyle } from "../lib/dance";
import type { Side } from "../lib/pose";
import { type Blend, sgn } from "./rig";
import { copyBlend, type PoseCache } from "./sampler";

/**
 * Turns a list of poses into dancing. Between two poses a real body does not
 * move as one piece: the weight goes over one foot before the other leaves the
 * floor, feet step one after the other, hips lead, arms and hands follow, and
 * a movement that goes on in the same direction does not stop on the way.
 */

const { clamp, lerp, DEG2RAD } = MathUtils;
const SIDES: Side[] = ["L", "R"];
const UP = new Vector3(0, 1, 0);
const X = new Vector3(1, 0, 0);
const ease = (t: number) => t * t * (3 - 2 * t);
const soft = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const part = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const hump = (t: number) => Math.sin(Math.PI * clamp(t, 0, 1));

interface Feel { window: (d: number) => number; bounce: number; lag: number; over: number; speed: number }
const FEEL: Record<MoveStyle, Feel> = {
  smooth: { window: (d) => Math.min(d, 2.2), bounce: 0.15, lag: 1, over: 0, speed: 8 },
  snap: { window: (d) => Math.min(d * 0.66, 0.5), bounce: 0.8, lag: 0.6, over: 0.045, speed: 15 },
  bounce: { window: (d) => (d <= 1 ? d : Math.min(d * 0.8, 1.2)), bounce: 1.35, lag: 0.9, over: 0.08, speed: 10 },
  hard: { window: (d) => Math.min(d * 0.5, 0.34), bounce: 0, lag: 0, over: 0.025, speed: 34 },
};

interface Key { move: Move; body: Blend; start: number; end: number; feel: Feel; free: Record<Side, boolean> }
interface Span { a: Key; b: Key; before: Key | null; after: Key | null; u: number; since: number; left: number; win: number; current: number }

/** The flowing curve from 0 to `d`, with the speeds it had before and will have after. */
const flow = (d: number, m0: number, m1: number, u: number) => {
  const u2 = u * u, u3 = u2 * u;
  return d * (3 * u2 - 2 * u3) + m0 * (u3 - 2 * u2 + u) + m1 * (u3 - u2);
};
/** A speed for passing through a point: none when the direction turns round there. */
const through = (before: number, after: number) => (before * after <= 0 ? 0 : (2 * before * after) / (before + after));

const shortTurn = (a: number, b: number): number => {
  const from = MathUtils.euclideanModulo(a + 180, 360) - 180;
  let d = b - from;
  // Up to half a turn goes the short way. A whole spin is written as more than that, and stays one.
  if (Math.abs(b) <= 180 && Math.abs(d) > 180) d -= Math.sign(d) * 360;
  return d;
};

const spare = new Quaternion();
const log = (a: Quaternion, b: Quaternion, out: Vector3): Vector3 => {
  spare.copy(a).invert().multiply(b);
  if (spare.w < 0) spare.set(-spare.x, -spare.y, -spare.z, -spare.w);
  const s = Math.hypot(spare.x, spare.y, spare.z);
  const k = s < 1e-6 ? 2 : (2 * Math.atan2(s, spare.w)) / s;
  return out.set(spare.x * k, spare.y * k, spare.z * k);
};
const axis = new Vector3();
const exp = (v: Vector3, out: Quaternion): Quaternion => {
  const n = v.length();
  return n < 1e-7 ? out.identity() : out.setFromAxisAngle(axis.copy(v).divideScalar(n), n);
};
const v0 = new Vector3(), v1 = new Vector3(), v2 = new Vector3();

export interface Frame { body: Blend; face: number; current: number }

export class Motion {
  private keys: Key[] = [];
  private total = 0;
  private from: Move[] | null = null;
  constructor(private cache: PoseCache) {}

  private read(moves: Move[]): void {
    if (this.from === moves && this.keys.length === moves.length) return;
    this.from = moves;
    let at = 0;
    this.keys = moves.map((move) => {
      const body = this.cache.get(move.pose);
      const start = at;
      at += move.beats;
      const height = (s: Side) => sole(body, s) - body.jump;
      return { move, body, start, end: at, feel: FEEL[move.style], free: { L: height("L") > 0.045, R: height("R") > 0.045 } };
    });
    this.total = at;
  }

  private span(beat: number, loop: boolean): Span {
    const n = this.keys.length;
    let b = loop ? MathUtils.euclideanModulo(beat, this.total) : clamp(beat, 0, this.total);
    let i = 0;
    while (i < n - 1 && b >= (this.keys[i] as Key).end) i++;
    const a = this.keys[i] as Key;
    b -= a.start;
    const wrap = (k: number) => (loop || (k >= 0 && k < n) ? (this.keys[(k + n) % n] as Key) : null);
    const next = wrap(i + 1);
    const d = a.move.beats;
    const win = next ? next.feel.window(d) : 0;
    const left = d - b;
    return { a, b: next ?? a, before: wrap(i - 1), after: wrap(i + 2), u: next && win ? clamp(1 - left / win, 0, 1) : 0, since: b, left, win: win || 1, current: i };
  }

  /** The body at `beat`. `alive` is how much it bounces with the music. */
  at(moves: Move[], beat: number, loop: boolean, bpm: number, alive: number): Frame {
    this.read(moves);
    const n = this.keys.length;
    if (n < 2 || this.total <= 0) {
      const k = this.keys[0] as Key;
      const body = copyBlend(k.body);
      pulse(body, beat, k.feel.bounce * alive, 0);
      return { body, face: k.move.pose.face, current: 0 };
    }
    const s = this.span(beat, loop);
    const out = copyBlend(s.a.body);
    // The middle of the body starts a movement a moment early, so that the hands finish it on the beat.
    const lead = lerp(s.a.feel.lag, s.b.feel.lag, s.u);
    const early = (by: number) => (lead ? this.span(beat + by * lead, loop) : s);
    const torso = early(0.05), chest = early(0.03), arms = early(0.012), hands = early(-0.02), head = early(0.035);

    turnFlow(torso, (k) => k.spine, out.spine);
    turnFlow(chest, (k) => k.chest, out.chest);
    turnFlow(head, (k) => k.neck, out.neck);
    turnFlow(head, (k) => k.head, out.head);
    for (const side of SIDES) {
      const o = out.arm[side];
      const num = (sp: Span, f: (q: Blend["arm"]["L"]) => number) => numFlow(sp, (k) => f(k.arm[side]));
      turnFlow(arms, (k) => k.arm[side].q, o.q);
      o.raise = num(arms, (q) => q.raise);
      o.shrug = num(torso, (q) => q.shrug);
      o.fwd = num(torso, (q) => q.fwd);
      o.elbow = clamp(num(hands, (q) => q.elbow), 0, 152);
      o.fore = num(hands, (q) => q.fore);
      o.wrist = num(hands, (q) => q.wrist);
      o.wristSide = num(hands, (q) => q.wristSide);
      o.hand = o.hand.map((_, i) => numFlow(hands, (k) => k.arm[side].hand[i] ?? 0));
      const l = out.leg[side];
      turnFlow(s, (k) => k.leg[side].q, l.q);
      for (const key of ["knee", "ankle", "foot", "footTurn", "toe"] as const) l[key] = numFlow(s, (k) => k.leg[side][key]);
    }
    turnFlow(s, (k) => k.hips, out.hips);
    out.x = numFlow(s, (k) => k.x);
    out.z = numFlow(s, (k) => k.z);
    out.y = numFlow(s, (k) => k.y - k.jump);
    const dTurn = shortTurn(s.a.body.turn, s.b.body.turn);
    const tIn = s.before ? shortTurn(s.before.body.turn, s.a.body.turn) : 0;
    const tOut = s.after ? shortTurn(s.b.body.turn, s.after.body.turn) : 0;
    const from = MathUtils.euclideanModulo(s.a.body.turn + 180, 360) - 180;
    out.turn = from + curve(s, tIn, dTurn, tOut);

    this.legs(s, out, dTurn, bpm);
    const lively = lerp(s.a.feel.bounce, s.b.feel.bounce, s.u) * alive;
    pulse(out, beat, lively * (1 - clamp(out.jump / 0.04, 0, 1)), alive);
    return { body: out, face: (s.u >= 0.5 ? s.b : s.a).move.pose.face, current: s.current };
  }

  /** Steps, hops and turns, and the weight that goes with them. */
  private legs(s: Span, out: Blend, dTurn: number, bpm: number): void {
    const a = s.a.body, b = s.b.body, u = s.u;
    // ---- Jumps ----
    const secs = 60 / bpm;
    const rise = (h: number) => Math.max(0.2, Math.sqrt((2 * h) / 9.8) / secs);
    let hop = 0, crouch = 0, lift = 1, air = false;
    if (b.jump > 0.015) {
      const w = Math.min(rise(b.jump), s.win * 0.72);
      const t = part(s.left, w, 0);
      air = t > 0;
      hop = lerp(a.jump, b.jump, 1 - (1 - t) ** 2);
      lift = t;
      if (a.jump < 0.015) crouch = hump(part(s.win - s.left, Math.max(0, s.win - w - 0.5), s.win - w * 0.8)) * Math.min(0.13, b.jump * 0.45);
    } else if (a.jump > 0.015) {
      const w = Math.min(rise(a.jump), a === b ? 1 : s.left + s.since);
      const t = clamp(s.since / w, 0, 1);
      hop = a.jump * (1 - t * t);
      air = t < 1;
      lift = -t;
      crouch = hump(part(s.since, w * 0.9, w + 0.55)) * Math.min(0.12, a.jump * 0.4);
    }
    out.jump = hop;

    // ---- Which foot moves when ----
    const spin = Math.abs(dTurn) > 100;
    const way: Record<Side, number> = { L: 0, R: 0 };
    for (const side of SIDES) way[side] = Math.hypot(b.leg[side].pos.x - a.leg[side].pos.x, b.leg[side].pos.z - a.leg[side].pos.z);
    const steps = (side: Side) => way[side] > 0.035 && !s.a.free[side] && !s.b.free[side] && !this.slides(s, side) && !pivots(s, side, way[side]);
    const two = steps("L") && steps("R") && !spin && !air && b.jump < 0.015 && a.jump < 0.015;
    // The foot on the side they travel to goes first.
    const gx = b.x - a.x, gz = b.z - a.z;
    const lead: Side = (a.leg.L.pos.x - a.leg.R.pos.x) * gx + (a.leg.L.pos.z - a.leg.R.pos.z) * gz >= 0 ? "L" : "R";
    const sway = new Vector3();
    for (const side of SIDES) {
      const l = a.leg[side], m = b.leg[side], o = out.leg[side];
      const drop = (k: Blend, leg: Blend["leg"]["L"]) => leg.pos.y - k.jump;
      if (spin) {
        // Feet circle with the body, stepping round in turn.
        const local = (body: Blend, v: Vector3) => v.clone().sub(v0.set(body.x, 0, body.z)).applyAxisAngle(UP, -body.turn * DEG2RAD);
        const flat = (body: Blend, r: Quaternion) => new Quaternion().setFromAxisAngle(UP, -body.turn * DEG2RAD).multiply(r);
        const t = ease(u);
        const la = local(a, l.pos), lb = local(b, m.pos);
        // Heels come in under the body, as they do in a real spin.
        const near = 1 - 0.45 * hump(u) * clamp(Math.abs(dTurn) / 300, 0, 1);
        o.pos.lerpVectors(la, lb, t);
        o.pos.x *= near; o.pos.z *= near;
        const height = lerp(drop(a, l), drop(b, m), t);
        o.pos.applyAxisAngle(UP, out.turn * DEG2RAD).add(v0.set(out.x, 0, out.z));
        const beats = Math.max(1, Math.round(Math.abs(dTurn) / 180));
        const phase = Math.sin(Math.PI * 2 * beats * u) * (side === lead ? 1 : -1);
        o.pos.y = height + hop + Math.max(0, phase) * 0.045 + 0.02 * hump(u);
        o.rot.setFromAxisAngle(UP, out.turn * DEG2RAD).multiply(flat(a, l.rot).slerp(flat(b, m.rot), t));
        o.rot.multiply(spare.setFromAxisAngle(X, 0.42 * hump(u)));
        o.down = false;
        continue;
      }
      const jumpy = b.jump > 0.015 || a.jump > 0.015;
      const freeA = s.a.free[side], freeB = s.b.free[side];
      if (freeA || freeB) {
        // A foot in the air keeps going, and only stops where it stands.
        const keep = (k: Key | null, q: Key, back: boolean) => (k && q.free[side] ? v1.copy(back ? q.body.leg[side].pos : k.body.leg[side].pos).sub(back ? k.body.leg[side].pos : q.body.leg[side].pos).clone() : new Vector3());
        const d = m.pos.clone().sub(l.pos);
        d.y = drop(b, m) - drop(a, l);
        const m0 = passing(s, true, keep(s.before, s.a, true), d), m1 = passing(s, false, d, keep(s.after, s.b, false));
        o.pos.set(l.pos.x + flow(d.x, m0.x, m1.x, u), drop(a, l) + flow(d.y, m0.y, m1.y, u), l.pos.z + flow(d.z, m0.z, m1.z, u));
        o.pos.y = Math.max(o.pos.y, Math.min(drop(a, l), drop(b, m)) - 0.005) + hop;
        // Off the floor quickly at the start and only down again at the end, so it never scrapes.
        if (!freeA || !freeB) o.pos.y += 0.05 * hump(u) * clamp(way[side] / 0.3, 0, 1);
        o.rot.slerpQuaternions(l.rot, m.rot, ease(u));
        o.down = false;
        if (!jumpy) sway.add(this.pull(s, side, 0.35 * hump(u)));
        continue;
      }
      const turnOnSpot = pivots(s, side, way[side]);
      if (steps(side) && !(jumpy && a.jump < 0.015 && b.jump > 0.015)) {
        let t0 = 0.06, t1 = 0.92;
        if (two) [t0, t1] = side === lead ? [0, 0.56] : [0.44, 1];
        let t = part(u, t0, t1);
        if (jumpy) t = lift < 0 ? clamp(-lift * 1.05, 0, 1) : lift;
        const w = soft(t);
        o.pos.lerpVectors(l.pos, m.pos, w);
        const high = jumpy ? 0 : Math.min(0.075, 0.018 + way[side] * 0.13) * hump(t ** 0.85);
        o.pos.y = lerp(drop(a, l), drop(b, m), w) + high + hop;
        o.rot.slerpQuaternions(l.rot, m.rot, w);
        if (!jumpy) {
          // Peel off from the heel, and going forward come down on it.
          v1.copy(m.pos).sub(l.pos).normalize();
          const ahead = v1.dot(v2.set(0, 0, 1).applyQuaternion(l.rot));
          const size = clamp(way[side] / 0.35, 0, 1);
          const tip = 0.5 * size * hump(part(t, 0, 0.5)) - 0.26 * size * Math.max(0, ahead) * hump(part(t, 0.5, 1));
          o.rot.multiply(spare.setFromAxisAngle(X, tip));
          sway.add(this.pull(s, side, 0.5 * hump(t) * clamp(way[side] / 0.18, 0, 1)));
          crouch += 0.012 * hump(part(u, t1 - 0.12, 1)) * size;
        }
        o.down = t <= 0 || t >= 1;
      } else if (jumpy && b.jump > 0.015 && !air) {
        o.pos.copy(l.pos);
        o.pos.y = drop(a, l);
        o.rot.copy(l.rot);
        o.down = true;
      } else {
        const t = jumpy && lift > 0 ? ease(lift) : ease(u);
        o.pos.lerpVectors(l.pos, m.pos, t);
        o.pos.y = lerp(drop(a, l), drop(b, m), t) + hop + (turnOnSpot ? 0.008 * hump(u) : 0);
        o.rot.slerpQuaternions(l.rot, m.rot, t);
        o.down = !air;
      }
    }
    out.x += sway.x;
    out.z += sway.z;
    out.y += hop - Math.min(crouch, Math.max(0, out.y - 0.4));
    // Settle after a sharp arrival, down first and then up.
    if (u <= 0 && s.a.feel.over && a.jump < 0.015) out.y -= s.a.feel.over * 0.16 * Math.exp(-s.since * 5) * Math.sin(s.since * s.a.feel.speed);
  }

  /** How far the hips go over the foot that stays down while `side` is off the floor. */
  private pull(s: Span, side: Side, amount: number): Vector3 {
    const other: Side = side === "L" ? "R" : "L";
    const stand = s.a.body.leg[other].pos;
    const u = ease(s.u);
    const x = stand.x - sgn(other) * 0.03 - lerp(s.a.body.x, s.b.body.x, u);
    const z = stand.z - lerp(s.a.body.z, s.b.body.z, u);
    const gap = Math.hypot(x, z);
    if (gap < 1e-4) return new Vector3();
    const k = (amount * Math.min(gap, 0.24)) / gap;
    return new Vector3(x * k, 0, z * k);
  }

  /** A flat foot drawn straight back while the other is on its toes or in the air slides, as in a moonwalk. */
  private slides(s: Span, side: Side): boolean {
    const a = s.a.body.leg[side], other: Side = side === "L" ? "R" : "L", o = s.a.body.leg[other];
    const way = s.b.body.leg[side].pos.clone().sub(a.pos).setY(0);
    const toes = new Vector3(0, 0, 1).applyQuaternion(a.rot);
    if (way.length() < 0.15 || s.a.free[side] || Math.abs(toes.y) > 0.2) return false;
    return way.normalize().dot(toes) < -0.8 && (s.a.free[other] || new Vector3(0, 0, 1).applyQuaternion(o.rot).y < -0.6);
  }
}

/** Lowest point of a shoe above the floor. */
function sole(f: Blend, s: Side): number {
  const l = f.leg[s];
  let low = Infinity;
  for (const z of [-0.055, 0.1]) low = Math.min(low, new Vector3(0, -0.085, z).applyQuaternion(l.rot).y + l.pos.y);
  return low;
}

/** Turning on the heel or the ball of the foot moves the ankle, but it is not a step. */
function pivots(s: Span, side: Side, way: number): boolean {
  if (way > 0.16) return false;
  const a = s.a.body.leg[side], b = s.b.body.leg[side];
  for (const z of [0.1, -0.05]) {
    const p = v1.set(0, -0.085, z).applyQuaternion(a.rot).add(a.pos).setY(0);
    const q = v2.set(0, -0.085, z).applyQuaternion(b.rot).add(b.pos).setY(0);
    if (p.distanceTo(q) < 0.045) return true;
  }
  return false;
}

/** Speed at the start or the end of a span, in units of that span, from the spans on each side. */
function passing(s: Span, start: boolean, before: Vector3, after: Vector3): Vector3 {
  const [ka, kb] = speedScale(s, start);
  if (!ka || !kb) return new Vector3();
  const f = (p: number, q: number) => through(p * ka, q * kb);
  return new Vector3(f(before.x, after.x), f(before.y, after.y), f(before.z, after.z));
}
function speedScale(s: Span, start: boolean): [number, number] {
  const mid = start ? s.a : s.b, next = start ? s.b : s.after;
  if (!next || (start && !s.before)) return [0, 0];
  const prev = start ? (s.before as Key) : s.a;
  const w0 = mid.feel.window(prev.move.beats), w1 = next.feel.window(mid.move.beats);
  // A pose that is held, or hit hard, is a stop.
  if (mid.move.beats - w1 > 0.02 || mid.move.style === "snap" || mid.move.style === "hard" || next.move.style === "hard") return [0, 0];
  return [s.win / w0, s.win / w1];
}
/** From 0 to `d` over the span, plus a springy finish after it. */
function curve(s: Span, before: number, d: number, after: number): number {
  const style = s.b.move.style;
  if (s.u <= 0) {
    const f = s.a.feel;
    // Still settling from the move before.
    return f.over && s.before && s.left > s.win ? before * f.over * Math.exp(-s.since * 5) * Math.sin(s.since * f.speed) : 0;
  }
  if (style === "hard") return d * clamp(s.u * 1.02, 0, 1);
  if (style === "snap") {
    const t = s.u;
    // Gathers speed and then stops dead on the beat.
    return d * soft(t ** 1.12);
  }
  const [a0, a1] = speedScale(s, true), [b0, b1] = speedScale(s, false);
  return flow(d, a0 && a1 ? through(before * a0, d * a1) : 0, b0 && b1 ? through(d * b0, after * b1) : 0, s.u);
}
function numFlow(s: Span, f: (k: Blend) => number): number {
  const a = f(s.a.body), b = f(s.b.body);
  return a + curve(s, s.before ? a - f(s.before.body) : 0, b - a, s.after ? f(s.after.body) - b : 0);
}
const inn = new Vector3(), mid = new Vector3(), aft = new Vector3();
function turnFlow(s: Span, f: (k: Blend) => Quaternion, out: Quaternion): void {
  const a = f(s.a.body), b = f(s.b.body);
  if (s.before) log(f(s.before.body), a, inn); else inn.set(0, 0, 0);
  log(a, b, mid);
  if (s.after) log(b, f(s.after.body), aft); else aft.set(0, 0, 0);
  v0.set(curve(s, inn.x, mid.x, aft.x), curve(s, inn.y, mid.y, aft.y), curve(s, inn.z, mid.z, aft.z));
  exp(v0, spare);
  out.copy(a).multiply(spare);
}

const wob = new Quaternion();
/** The beat in the body: knees give on every count, and the chest and head answer it. */
function pulse(f: Blend, beat: number, amount: number, alive: number): void {
  const phase = beat - Math.floor(beat);
  if (amount > 0) {
    const dip = (0.5 + 0.5 * Math.cos((phase - 0.06) * Math.PI * 2)) ** 1.4;
    const room = clamp((f.y - 0.45) / 0.3, 0, 1);
    f.y -= dip * 0.034 * amount * room;
    f.chest.multiply(wob.setFromAxisAngle(X, dip * 0.055 * amount));
    f.head.multiply(wob.setFromAxisAngle(X, (0.5 + 0.5 * Math.cos((phase - 0.14) * Math.PI * 2)) * 0.075 * amount));
    // A small roll from side to side, once over two counts.
    const side = Math.sin((beat + 0.25) * Math.PI) * 0.03 * amount;
    f.spine.multiply(wob.setFromAxisAngle(Z, side));
    f.head.multiply(wob.setFromAxisAngle(Z, -side));
    for (const s of SIDES) {
      f.arm[s].shrug += dip * 2.6 * amount;
      f.arm[s].elbow = clamp(f.arm[s].elbow + dip * 3.5 * amount, 0, 152);
    }
  }
  if (alive > 0 && amount > 0) {
    // Breath, so that nothing is ever quite still.
    const air = Math.sin(beat * 0.9) * 0.012 * alive;
    f.chest.multiply(wob.setFromAxisAngle(X, -air));
    for (const s of SIDES) f.arm[s].shrug += air * 60;
  }
}
const Z = new Vector3(0, 0, 1);
