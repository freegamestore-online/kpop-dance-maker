import { Euler, MathUtils, Quaternion, Vector3 } from "three";
import type { JointId } from "../lib/joints";
import { clampKey, FINGER_KEYS, type Pose, type PoseKey, type Side } from "../lib/pose";
import { limbAngles, type Rig, sgn, torsoAngles, torsoQuat } from "./rig";

/**
 * Locks. A locked hand, foot or head keeps its place on stage while the rest of
 * the body moves, and the limb bends to allow it. Any other locked joint keeps
 * its own angle, so a pull goes through it to the next free joint.
 */
export type Locks = ReadonlySet<JointId>;
const SIDES: Side[] = ["L", "R"];
const R2D = MathUtils.RAD2DEG, D2R = MathUtils.DEG2RAD;

const LIMB: Record<string, string[]> = {
  shoulder: ["Ad", "Ar", "At", "Sh", "Sf"], elbow: ["El", "Fo"], hand: ["Wr", "Ws", "Fo"], fingers: ["Ha", ...FINGER_KEYS],
  leg: ["Ld", "Lr", "Lt"], knee: ["Kn"], foot: ["An", "Fs", "Ft", "To"],
};
const TRUNK: Record<string, PoseKey[]> = {
  head: ["hdP", "hdS", "hdT"], neck: ["nkP", "nkS", "nkT"], chest: ["chP", "chS", "chT"], waist: ["spP", "spS", "spT"],
  hips: ["hipP", "hipS", "hipT"], body: ["x", "z", "turn", "jump", "tipP", "tipS"],
};
/** The numbers that belong to a joint. */
export function keysOf(id: JointId): PoseKey[] {
  return TRUNK[id] ?? (LIMB[id.slice(1)] ?? []).map((k) => `${id[0]}${k}` as PoseKey);
}
export function lockedKeys(locks: Locks): Set<string> {
  const out = new Set<string>();
  for (const id of locks) for (const k of keysOf(id)) out.add(k);
  if (locks.has("hips")) out.add("low");
  return out;
}

const placed = (id: JointId) => id === "head" || id.endsWith("hand") || id.endsWith("foot");

export interface Pin { pos: Vector3; rot: Quaternion }
export type Pins = Partial<Record<JointId, Pin>>;

/** Where the locked hands, feet and head are now. */
export function pinsOf(rig: Rig, p: Pose, locks: Locks, keep: Pins = {}): Pins {
  const out: Pins = {};
  let ready = false;
  for (const id of locks) {
    if (!placed(id)) continue;
    const had = keep[id];
    if (had) { out[id] = had; continue; }
    if (!ready) { rig.prepare(p); ready = true; }
    const bone = id === "head" ? "head" : id.slice(1) + id[0];
    out[id] = { pos: rig.world(bone), rot: rig.worldQ(bone) };
  }
  return out;
}

const set = (p: Pose, v: Partial<Record<PoseKey, number>>): Pose => {
  const out = { ...p };
  for (const k in v) out[k as PoseKey] = clampKey(k as PoseKey, v[k as PoseKey] as number);
  return out;
};

/** Swing a whole stiff limb so that its end points at `target`. */
function swing(rig: Rig, p: Pose, s: Side, kind: "arm" | "thigh", target: Vector3): Pose {
  let out = p;
  const [d, r, t] = (kind === "arm" ? ["Ad", "Ar", "At"] : ["Ld", "Lr", "Lt"]).map((k) => `${s}${k}`) as [PoseKey, PoseKey, PoseKey];
  for (let i = 0; i < 2; i++) {
    rig.prepare(out);
    const from = rig.world(`${kind}${s}`);
    const end = rig.world(`${kind === "arm" ? "hand" : "foot"}${s}`);
    const turn = new Quaternion().setFromUnitVectors(end.sub(from).normalize(), target.clone().sub(from).normalize());
    const local = rig.worldQ(kind === "arm" ? "chest" : "hips").invert().multiply(turn).multiply(rig.worldQ(`${kind}${s}`));
    const a = limbAngles(s, local, out[d]);
    out = set(out, { [d]: a.dir, [r]: a.raise, [t]: a.twist });
  }
  return out;
}

/** Only the elbow or knee is free, so it bends as near to `target` as it can. */
function hinge(rig: Rig, p: Pose, s: Side, kind: "arm" | "thigh", target: Vector3): Pose {
  rig.prepare(p);
  const at = rig.world(`${kind === "arm" ? "fore" : "shin"}${s}`);
  const to = target.clone().sub(at).applyQuaternion(rig.worldQ(`${kind}${s}`).invert());
  const deg = Math.atan2(kind === "arm" ? to.z : -to.z, -to.y) * R2D;
  return set(p, { [`${s}${kind === "arm" ? "El" : "Kn"}`]: deg < -90 ? 150 : deg });
}

/** Bring a hand to `target` with whichever arm joints are free. */
export function reachArm(rig: Rig, p: Pose, s: Side, target: Vector3, locks: Locks, pole?: Vector3): Pose {
  const shoulder = locks.has(`${s}shoulder`), elbow = locks.has(`${s}elbow`);
  if (shoulder && elbow) return p;
  if (shoulder) return hinge(rig, p, s, "arm", target);
  if (elbow) return swing(rig, p, s, "arm", target);
  return rig.reachHand(p, s, target, pole);
}

export function reachLeg(rig: Rig, p: Pose, s: Side, target: Vector3, locks: Locks, pole?: Vector3): Pose {
  const hip = locks.has(`${s}leg`), knee = locks.has(`${s}knee`);
  if (hip && knee) return p;
  if (hip) return hinge(rig, p, s, "thigh", target);
  if (knee) return swing(rig, p, s, "thigh", target);
  return rig.reachFoot(p, s, target, pole);
}

function holdFeet(rig: Rig, before: Pose, p: Pose, locks: Locks, pins: Pins, moving: JointId): Pose {
  const held = SIDES.filter((s) => pins[`${s}foot`] && moving !== `${s}foot`);
  if (!held.length || p.jump > 1) return p;
  const y = moving === "body" ? rig.prepare(before).y : null;
  const f = rig.prepare(p);
  if (y !== null) { f.y = y; rig.apply(f); }
  const other = SIDES.filter((s) => !held.includes(s)).map((s) => ({ s, pos: rig.world(`foot${s}`), rot: rig.worldQ(`foot${s}`) }));
  const len = (rig.body.thigh + rig.body.shin) * 0.998;
  let sunk = false;
  // Bend down until the locked feet can stay where they are.
  for (let i = 0; i < 70; i++) {
    if (held.every((s) => rig.world(`thigh${s}`).distanceTo((pins[`${s}foot`] as Pin).pos) <= len) || f.y < 0.2) break;
    f.y -= 0.008;
    rig.apply(f);
    sunk = true;
  }
  let out = p;
  for (const s of held) {
    if (locks.has(`${s}leg`) || locks.has(`${s}knee`)) continue;
    const pin = pins[`${s}foot`] as Pin;
    rig.placeFoot(s, pin.pos, pin.rot);
    out = rig.readLeg(out, s);
  }
  if (sunk) for (const o of other) {
    if (locks.has(`${o.s}leg`) || locks.has(`${o.s}knee`)) continue;
    rig.placeFoot(o.s, o.pos, o.rot);
    out = rig.readLeg(out, o.s);
  }
  return out;
}

function holdHead(rig: Rig, p: Pose, pin: Pin): Pose {
  rig.prepare(p);
  const a = torsoAngles(rig.worldQ("chest").multiply(torsoQuat(p.nkP, p.nkS, p.nkT)).invert().multiply(pin.rot));
  return set(p, { hdP: a.p, hdS: a.s, hdT: a.t });
}

function holdHand(rig: Rig, p: Pose, s: Side, pin: Pin, locks: Locks): Pose {
  const out = reachArm(rig, p, s, pin.pos, locks);
  rig.prepare(out);
  const k = sgn(s), stiff = locks.has(`${s}elbow`);
  const base = rig.worldQ(`arm${s}`).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -out[`${s}El`] * D2R));
  if (stiff) base.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), k * out[`${s}Fo`] * D2R));
  const e = new Euler().setFromQuaternion(base.invert().multiply(pin.rot), stiff ? "XZY" : "YXZ");
  return set(out, { [`${s}Ws`]: e.x * R2D, [`${s}Wr`]: -k * e.z * R2D, ...(stiff ? {} : { [`${s}Fo`]: k * e.y * R2D }) });
}

/** Put every locked joint back after `moving` was moved from `before` to `next`. */
export function keepLocks(rig: Rig, before: Pose, next: Pose, moving: JointId, locks: Locks, pins: Pins): Pose {
  if (!locks.size) return next;
  let out = { ...next };
  for (const id of locks) {
    if (id === moving) continue;
    // Moving the hips steps the body along with them.
    const carried = id === "body" && (moving === "hips" || moving.endsWith("leg"));
    for (const k of keysOf(id)) if (!carried || (k !== "x" && k !== "z")) out[k] = before[k];
  }
  out = holdFeet(rig, before, out, locks, pins, moving);
  if (pins.head && moving !== "head") out = holdHead(rig, out, pins.head);
  for (const s of SIDES) {
    const pin = pins[`${s}hand`];
    if (pin && moving !== `${s}hand`) out = holdHand(rig, out, s, pin, locks);
  }
  return out;
}

/** Whether the locked hands and feet really stayed. When they can't, the move is refused. */
export function kept(rig: Rig, p: Pose, moving: JointId, pins: Pins): boolean {
  rig.prepare(p);
  return Object.entries(pins).every(([id, pin]) => id === moving || id === "head" || (id.endsWith("foot") && p.jump > 1) || rig.world(id.slice(1) + id[0]).distanceTo(pin.pos) < 0.04);
}

/** Bend the wrist so that the fingers point at `target`. */
export function aimHand(rig: Rig, p: Pose, s: Side, target: Vector3): Pose {
  rig.prepare(p);
  const d = target.clone().sub(rig.world(`hand${s}`)).normalize().applyQuaternion(rig.worldQ(`fore${s}`).invert());
  return set(p, { [`${s}Wr`]: -sgn(s) * Math.asin(MathUtils.clamp(d.x, -1, 1)) * R2D, [`${s}Ws`]: Math.atan2(-d.z, Math.max(0.05, -d.y)) * R2D });
}
