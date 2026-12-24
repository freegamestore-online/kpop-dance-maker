import { MathUtils, Quaternion, Vector3 } from "three";
import type { Move } from "../lib/dance";
import type { Pose, Side } from "../lib/pose";
import type { Blend, Rig } from "./rig";

const lerp = MathUtils.lerp;
const UP = new Vector3(0, 1, 0);

/** Blend two standing poses. `t` may run a little past 1 for a springy finish. */
export function blendPoses(a: Blend, b: Blend, t: number, out: Blend): Blend {
  const soft = MathUtils.clamp(t, 0, 1);
  out.x = lerp(a.x, b.x, soft);
  out.z = lerp(a.z, b.z, soft);
  // A finished spin counts as facing its new way, so the next move does not unwind it.
  const from = a === b ? b.turn : MathUtils.euclideanModulo(a.turn + 180, 360) - 180;
  out.turn = lerp(from, b.turn, soft);
  out.y = lerp(a.y, b.y, t);
  out.jump = lerp(a.jump, b.jump, soft);
  out.hips.slerpQuaternions(a.hips, b.hips, t);
  out.spine.slerpQuaternions(a.spine, b.spine, t);
  out.chest.slerpQuaternions(a.chest, b.chest, t);
  out.neck.slerpQuaternions(a.neck, b.neck, t);
  out.head.slerpQuaternions(a.head, b.head, t);
  const spin = Math.abs(b.turn - from) > 40;
  for (const s of ["L", "R"] as Side[]) {
    const p = a.arm[s], q = b.arm[s], o = out.arm[s];
    o.q.slerpQuaternions(p.q, q.q, t);
    o.raise = lerp(p.raise, q.raise, soft);
    o.shrug = lerp(p.shrug, q.shrug, soft);
    o.fwd = lerp(p.fwd, q.fwd, soft);
    o.elbow = MathUtils.clamp(lerp(p.elbow, q.elbow, t), 0, 152);
    o.fore = lerp(p.fore, q.fore, t);
    o.wrist = lerp(p.wrist, q.wrist, t);
    o.wristSide = lerp(p.wristSide, q.wristSide, t);
    o.hand = p.hand.map((v, i) => lerp(v, q.hand[i] ?? v, soft));

    const l = a.leg[s], m = b.leg[s], n = out.leg[s];
    n.q.slerpQuaternions(l.q, m.q, soft);
    n.knee = lerp(l.knee, m.knee, soft);
    n.ankle = lerp(l.ankle, m.ankle, soft);
    n.foot = lerp(l.foot, m.foot, soft);
    n.footTurn = lerp(l.footTurn, m.footTurn, soft);
    n.toe = lerp(l.toe, m.toe, soft);
    let travel = l.pos.distanceTo(m.pos);
    if (spin) {
      // Feet circle with the body instead of cutting straight across it.
      const local = (body: Blend, v: Vector3) => v.clone().sub(new Vector3(body.x, 0, body.z)).applyAxisAngle(UP, -body.turn * MathUtils.DEG2RAD);
      const unturn = (body: Blend, r: Quaternion) => new Quaternion().setFromAxisAngle(UP, -body.turn * MathUtils.DEG2RAD).multiply(r);
      n.pos.copy(local(a, l.pos)).lerp(local(b, m.pos), soft).applyAxisAngle(UP, out.turn * MathUtils.DEG2RAD).add(new Vector3(out.x, 0, out.z));
      n.rot.setFromAxisAngle(UP, out.turn * MathUtils.DEG2RAD).multiply(unturn(a, l.rot).slerp(unturn(b, m.rot), soft));
      travel = 0.18;
    } else {
      n.pos.lerpVectors(l.pos, m.pos, soft);
      n.rot.slerpQuaternions(l.rot, m.rot, soft);
    }
    // A foot that changes place takes a small step rather than sliding.
    if (travel > 0.03 && !slides(a, b, s)) n.pos.y += Math.min(0.09, travel * 0.3) * Math.sin(Math.PI * soft);
  }
  return out;
}

const ahead = (r: Quaternion) => new Vector3(0, 0, 1).applyQuaternion(r);

/** A flat foot drawn straight back while the other is on its toes or in the air slides, as in a moonwalk. */
function slides(from: Blend, to: Blend, s: Side): boolean {
  const a = from.leg[s], o = from.leg[s === "L" ? "R" : "L"];
  const way = to.leg[s].pos.clone().sub(a.pos).setY(0);
  const toes = ahead(a.rot);
  if (way.length() < 0.15 || a.pos.y > 0.16 || Math.abs(toes.y) > 0.2) return false;
  return way.normalize().dot(toes) < -0.8 && (o.pos.y > 0.3 || ahead(o.rot).y < -0.6);
}

const smooth = (t: number) => t * t * (3 - 2 * t);

export interface Cue {
  from: number;
  to: number;
  t: number;
  /** The move being held or arrived at, for the timeline highlight. */
  current: number;
}

export function totalBeats(moves: Move[]): number {
  return moves.reduce((n, m) => n + m.beats, 0);
}

/** Which two moves to blend at `beat`. Every move is reached exactly on its own beat. */
export function cueAt(moves: Move[], beat: number, loop: boolean): Cue {
  const n = moves.length;
  const total = totalBeats(moves);
  if (n < 2 || total <= 0) return { from: 0, to: 0, t: 1, current: 0 };
  let b = loop ? MathUtils.euclideanModulo(beat, total) : MathUtils.clamp(beat, 0, total);
  let i = 0;
  while (i < n - 1 && b >= (moves[i] as Move).beats) {
    b -= (moves[i] as Move).beats;
    i++;
  }
  const here = moves[i] as Move;
  const last = i === n - 1;
  const j = (i + 1) % n;
  const next = moves[j] as Move;
  const d = here.beats;
  const win = next.style === "smooth" ? Math.min(d, 1.6) : next.style === "snap" ? Math.min(d * 0.6, 0.42) : Math.min(d * 0.8, 0.7);
  const left = d - b;
  if (left < win && !(last && !loop)) {
    const t = 1 - left / win;
    return { from: i, to: j, t: next.style === "smooth" ? smooth(t) : next.style === "snap" ? t * t * (1.6 * t - 0.6 + (1 - t) * 1.2) : smooth(t), current: i };
  }
  const prev = (i - 1 + n) % n;
  if (here.style === "smooth" || (i === 0 && beat < total && !(loop && beat >= total))) return { from: i, to: i, t: 1, current: i };
  const amp = here.style === "snap" ? 0.05 : 0.11;
  const over = amp * Math.exp(-b * 5) * Math.sin(b * (here.style === "snap" ? 16 : 11));
  return { from: prev, to: i, t: 1 + over, current: i };
}

/** Remembers the worked-out body position for each pose. */
export class PoseCache {
  private map = new WeakMap<Pose, Blend>();
  constructor(private rig: Rig) {}
  get(p: Pose): Blend {
    let f = this.map.get(p);
    if (!f) {
      f = this.rig.prepare(p);
      this.map.set(p, f);
    }
    return f;
  }
}

/** A soft bounce on every beat, which is what makes a held pose look alive. */
export function groove(f: Blend, beat: number, amount: number): void {
  if (amount <= 0 || f.jump > 0.02) return;
  const phase = beat - Math.floor(beat);
  const dip = (0.5 + 0.5 * Math.cos(phase * Math.PI * 2)) ** 1.5;
  const room = MathUtils.clamp((f.y - 0.45) / 0.3, 0, 1);
  f.y -= dip * 0.028 * amount * room;
  const nod = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), dip * 0.05 * amount);
  f.chest.multiply(nod);
  f.head.multiply(nod);
  for (const s of ["L", "R"] as Side[]) f.arm[s].shrug += dip * 2 * amount;
}

export function copyBlend(f: Blend): Blend {
  const arm = (s: Side) => ({ ...f.arm[s], q: f.arm[s].q.clone(), hand: [...f.arm[s].hand] });
  const leg = (s: Side) => ({ ...f.leg[s], q: f.leg[s].q.clone(), pos: f.leg[s].pos.clone(), rot: f.leg[s].rot.clone() });
  return { ...f, hips: f.hips.clone(), spine: f.spine.clone(), chest: f.chest.clone(), neck: f.neck.clone(), head: f.head.clone(), arm: { L: arm("L"), R: arm("R") }, leg: { L: leg("L"), R: leg("R") } };
}
