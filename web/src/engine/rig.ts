import { Bone, Euler, MathUtils, Matrix4, Object3D, Quaternion, Vector3 } from "three";
import { clampKey, FINGER_KEYS, type Pose, type PoseKey, type Side } from "../lib/pose";

export type BodyType = "f" | "m";

export interface Proportions {
  hipW: number; thigh: number; shin: number; ankle: number;
  spine: number; chest: number; neck: number; head: number;
  clavX: number; clavY: number; shoulder: number; upper: number; fore: number;
}

export const BODY: Record<BodyType, Proportions> = {
  f: { hipW: 0.084, thigh: 0.435, shin: 0.415, ankle: 0.085, spine: 0.09, chest: 0.13, neck: 0.215, head: 0.06, clavX: 0.03, clavY: 0.152, shoulder: 0.15, upper: 0.255, fore: 0.225 },
  m: { hipW: 0.09, thigh: 0.45, shin: 0.43, ankle: 0.085, spine: 0.09, chest: 0.145, neck: 0.24, head: 0.064, clavX: 0.035, clavY: 0.17, shoulder: 0.186, upper: 0.28, fore: 0.25 },
};

const D2R = MathUtils.DEG2RAD;
const R2D = MathUtils.RAD2DEG;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const SIDES: Side[] = ["L", "R"];
export const sgn = (s: Side) => (s === "L" ? 1 : -1);

/** Finger curls in degrees: index, middle, ring and little, thumb, spread. */
const HAND_SHAPES: number[][] = [
  [18, 24, 30, 12, 2],
  [-4, -4, -4, -12, 9],
  [88, 90, 92, 48, 0],
  [0, 90, 92, 46, 0],
  [0, 0, 92, 52, 13],
  [46, 88, 92, 34, 0],
];

/** Everything a frame needs, in a form that blends cleanly between two moves. */
export interface Blend {
  x: number; z: number; turn: number; jump: number; y: number;
  hips: Quaternion; spine: Quaternion; chest: Quaternion; neck: Quaternion; head: Quaternion;
  arm: Record<Side, { q: Quaternion; raise: number; shrug: number; fwd: number; elbow: number; fore: number; wrist: number; wristSide: number; hand: number[] }>;
  leg: Record<Side, { q: Quaternion; knee: number; ankle: number; foot: number; footTurn: number; toe: number; pos: Vector3; rot: Quaternion; /** Standing on this foot, so the hips come down if the leg cannot reach. */ down?: boolean }>;
}

/** Shortest swing of a hanging limb towards a direction, then a twist about its own length. */
export function limbQuat(s: Side, dir: number, raise: number, twist: number): Quaternion {
  const d = dir * D2R;
  const axis = new Vector3(0, -1, 0).cross(new Vector3(sgn(s) * Math.cos(d), 0, Math.sin(d))).normalize();
  return new Quaternion().setFromAxisAngle(axis, raise * D2R).multiply(new Quaternion().setFromAxisAngle(Y, sgn(s) * twist * D2R));
}

export function limbAngles(s: Side, q: Quaternion, prevDir: number): { dir: number; raise: number; twist: number } {
  const twistQ = new Quaternion(0, q.y, 0, q.w);
  if (twistQ.lengthSq() < 1e-8) twistQ.set(0, 0, 0, 1);
  twistQ.normalize();
  let twist = 2 * Math.atan2(twistQ.y, twistQ.w) * R2D;
  twist = MathUtils.euclideanModulo(twist + 180, 360) - 180;
  const v = new Vector3(0, -1, 0).applyQuaternion(q.clone().multiply(twistQ.clone().invert()));
  const raise = Math.acos(MathUtils.clamp(-v.y, -1, 1)) * R2D;
  let dir = Math.hypot(v.x, v.z) < 0.02 ? prevDir : Math.atan2(v.z, v.x * sgn(s)) * R2D;
  if (dir < -120 && prevDir > 60) dir += 360;
  return { dir, raise, twist: twist * sgn(s) };
}

export function torsoQuat(p: number, s: number, t: number): Quaternion {
  return new Quaternion().setFromEuler(new Euler(p * D2R, t * D2R, -s * D2R, "YXZ"));
}
export function torsoAngles(q: Quaternion): { p: number; s: number; t: number } {
  const e = new Euler().setFromQuaternion(q, "YXZ");
  return { p: e.x * R2D, s: -e.z * R2D, t: e.y * R2D };
}

/** World rotation for a limb whose bone runs along -Y and whose hinge is +X. */
function limbBasis(from: Vector3, to: Vector3, hingeForward: Vector3): Quaternion {
  const y = from.clone().sub(to).normalize();
  const x = y.clone().cross(hingeForward);
  if (x.lengthSq() < 1e-8) x.copy(X);
  x.normalize();
  const z = x.clone().cross(y);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
}

/** Middle joint of a two-part limb, bulging towards `pole`. Also shortens `target` when it is out of reach. */
export function solveTwoBone(root: Vector3, target: Vector3, a: number, b: number, pole: Vector3): { mid: Vector3; end: Vector3; bulge: Vector3 } {
  const dir = target.clone().sub(root);
  let d = dir.length();
  if (d < 1e-5) { dir.set(0, -1, 0); d = 1e-5; }
  dir.normalize();
  const reach = MathUtils.clamp(d, Math.max(Math.abs(a - b) + 0.02, 0.27 * (a + b)), (a + b) * 0.9995);
  const cos = MathUtils.clamp((a * a + reach * reach - b * b) / (2 * a * reach), -1, 1);
  const bulge = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (bulge.lengthSq() < 1e-8) bulge.copy(Z).addScaledVector(dir, -dir.z);
  bulge.normalize();
  const mid = root.clone().addScaledVector(dir, a * cos).addScaledVector(bulge, a * Math.sqrt(1 - cos * cos));
  return { mid, end: root.clone().addScaledVector(dir, reach), bulge };
}

export const BONE_NAMES = [
  "root", "hips", "spine", "chest", "neck", "head",
  ...SIDES.flatMap((s) => ["clav", "arm", "fore", "hand", "idx1", "idx2", "mid1", "mid2", "ring1", "ring2", "th1", "th2", "thigh", "shin", "foot", "toe"].map((n) => n + s)),
  "tail0", "tail1", "tail2", "tail3",
];
export const boneIndex = (n: string) => BONE_NAMES.indexOf(n);

const tmpV = new Vector3();

/** How far each finger is curled: the hand shape, plus what was changed by hand. */
const FINGER_RANGE: [number, number][] = [[-20, 100], [-20, 100], [-20, 100], [-25, 60], [-8, 16]];
export function fingerCurl(p: Pose, s: Side, i: number): number {
  const shape = HAND_SHAPES[p[`${s}Ha`]] ?? (HAND_SHAPES[0] as number[]);
  const [lo, hi] = FINGER_RANGE[i] as [number, number];
  return MathUtils.clamp((shape[i] as number) + p[`${s}${FINGER_KEYS[i] as (typeof FINGER_KEYS)[number]}`], lo, hi);
}
export const fingerRange = (i: number): [number, number] => FINGER_RANGE[i] as [number, number];
export function setFinger(p: Pose, s: Side, i: number, curl: number): Pose {
  const shape = HAND_SHAPES[p[`${s}Ha`]] ?? (HAND_SHAPES[0] as number[]);
  const [lo, hi] = fingerRange(i);
  return { ...p, [`${s}${FINGER_KEYS[i]}`]: MathUtils.clamp(curl, lo, hi) - (shape[i] as number) };
}

export class Rig {
  readonly body: Proportions;
  readonly bones: Record<string, Bone> = {};
  readonly list: Bone[];
  readonly root: Bone;
  private readonly toes: Record<Side, number> = { L: 0, R: 0 };

  constructor(readonly type: BodyType) {
    const b = (this.body = BODY[type]);
    for (const n of BONE_NAMES) {
      const bone = new Bone();
      bone.name = n;
      this.bones[n] = bone;
    }
    this.list = BONE_NAMES.map((n) => this.b(n));
    const link = (parent: string, child: string, x: number, y: number, z: number) => {
      this.b(child).position.set(x, y, z);
      this.b(parent).add(this.b(child));
    };
    this.root = this.b("root");
    link("root", "hips", 0, this.standHeight(), 0);
    link("hips", "spine", 0, b.spine, 0);
    link("spine", "chest", 0, b.chest, 0);
    link("chest", "neck", 0, b.neck, -0.01);
    link("neck", "head", 0, b.head, 0.008);
    for (const s of SIDES) {
      const k = sgn(s);
      link("chest", `clav${s}`, k * b.clavX, b.clavY, -0.005);
      link(`clav${s}`, `arm${s}`, k * (b.shoulder - b.clavX), 0, 0);
      link(`arm${s}`, `fore${s}`, 0, -b.upper, 0);
      link(`fore${s}`, `hand${s}`, 0, -b.fore, 0);
      link(`hand${s}`, `idx1${s}`, 0, -0.082, 0.024);
      link(`idx1${s}`, `idx2${s}`, 0, -0.036, 0);
      link(`hand${s}`, `mid1${s}`, 0, -0.086, 0.004);
      link(`mid1${s}`, `mid2${s}`, 0, -0.04, 0);
      link(`hand${s}`, `ring1${s}`, 0, -0.082, -0.019);
      link(`ring1${s}`, `ring2${s}`, 0, -0.035, 0);
      link(`hand${s}`, `th1${s}`, -k * 0.006, -0.03, 0.03);
      link(`th1${s}`, `th2${s}`, 0, -0.036, 0);
      link("hips", `thigh${s}`, k * b.hipW, 0, 0);
      link(`thigh${s}`, `shin${s}`, 0, -b.thigh, 0);
      link(`shin${s}`, `foot${s}`, 0, -b.shin, 0);
      link(`foot${s}`, `toe${s}`, 0, -0.055, 0.1);
    }
    link("head", "tail0", 0, 0.222, -0.112);
    link("tail0", "tail1", 0, -0.1, 0);
    link("tail1", "tail2", 0, -0.11, 0);
    link("tail2", "tail3", 0, -0.11, 0);
    this.root.updateMatrixWorld(true);
  }

  b(name: string): Bone {
    return this.bones[name] as Bone;
  }
  standHeight(): number {
    return this.body.thigh + this.body.shin + this.body.ankle;
  }
  world(name: string, out = new Vector3()): Vector3 {
    return out.setFromMatrixPosition(this.b(name).matrixWorld);
  }
  worldQ(name: string): Quaternion {
    return this.b(name).getWorldQuaternion(new Quaternion());
  }

  /** Turn a pose into blendable values, standing on the floor. */
  prepare(p: Pose): Blend {
    const arm = (s: Side) => ({
      q: limbQuat(s, p[`${s}Ad`], p[`${s}Ar`], p[`${s}At`]),
      raise: p[`${s}Ar`], shrug: p[`${s}Sh`], fwd: p[`${s}Sf`], elbow: p[`${s}El`], fore: p[`${s}Fo`], wrist: p[`${s}Wr`], wristSide: p[`${s}Ws`],
      hand: FINGER_KEYS.map((_, i) => fingerCurl(p, s, i)),
    });
    const leg = (s: Side) => ({
      q: limbQuat(s, p[`${s}Ld`], p[`${s}Lr`], p[`${s}Lt`]),
      knee: p[`${s}Kn`], ankle: p[`${s}An`], foot: p[`${s}Fs`], footTurn: p[`${s}Ft`], toe: p[`${s}To`], pos: new Vector3(), rot: new Quaternion(),
    });
    const f: Blend = {
      x: p.x / 100, z: p.z / 100, turn: p.turn, jump: p.jump / 100, y: this.standHeight(),
      hips: torsoQuat(p.tipP, p.tipS, 0).multiply(torsoQuat(p.hipP, p.hipS, p.hipT)),
      spine: torsoQuat(p.spP, p.spS, p.spT),
      chest: torsoQuat(p.chP, p.chS, p.chT),
      neck: torsoQuat(p.nkP, p.nkS, p.nkT),
      head: torsoQuat(p.hdP, p.hdS, p.hdT),
      arm: { L: arm("L"), R: arm("R") },
      leg: { L: leg("L"), R: leg("R") },
    };
    this.apply(f);
    f.y += f.jump - this.lowest();
    this.b("hips").position.y = f.y;
    this.root.updateMatrixWorld(true);
    for (const s of SIDES) {
      this.world(`foot${s}`, f.leg[s].pos);
      f.leg[s].rot.copy(this.worldQ(`foot${s}`));
    }
    return f;
  }

  /** Set every joint straight from a blend, with no foot planting. */
  apply(f: Blend): void {
    this.root.position.set(f.x, 0, f.z);
    this.root.quaternion.setFromAxisAngle(Y, f.turn * D2R);
    this.b("hips").position.y = f.y;
    this.b("hips").quaternion.copy(f.hips);
    this.b("spine").quaternion.copy(f.spine);
    this.b("chest").quaternion.copy(f.chest);
    const id = new Quaternion();
    // The neck does some of the turning for the head, on top of its own pose.
    const share = id.clone().slerp(f.head, 0.42);
    this.b("neck").quaternion.copy(f.neck).multiply(share);
    this.b("head").quaternion.copy(share).invert().multiply(f.head);
    for (const s of SIDES) {
      const k = sgn(s);
      const a = f.arm[s];
      const lift = a.shrug + Math.max(0, a.raise - 55) * 0.24;
      const clav = this.b(`clav${s}`).quaternion.setFromAxisAngle(Y, -k * a.fwd * D2R).multiply(new Quaternion().setFromAxisAngle(Z, k * lift * D2R));
      this.b(`arm${s}`).quaternion.copy(clav).invert().multiply(a.q);
      this.b(`fore${s}`).quaternion.setFromAxisAngle(X, -a.elbow * D2R).multiply(new Quaternion().setFromAxisAngle(Y, k * a.fore * D2R));
      this.b(`hand${s}`).quaternion.setFromEuler(new Euler(a.wristSide * D2R, 0, -k * a.wrist * D2R));
      this.setHand(s, a.hand);
      const l = f.leg[s];
      this.b(`thigh${s}`).quaternion.copy(l.q);
      this.b(`shin${s}`).quaternion.setFromAxisAngle(X, l.knee * D2R);
      this.b(`foot${s}`).quaternion.setFromEuler(new Euler(l.ankle * D2R, k * l.footTurn * D2R, k * l.foot * D2R));
      this.toes[s] = l.toe;
      this.b(`toe${s}`).quaternion.setFromAxisAngle(X, -l.toe * D2R);
    }
    this.root.updateMatrixWorld(true);
  }

  private setHand(s: Side, h: number[]): void {
    const k = sgn(s);
    const [idx = 0, mid = 0, ring = 0, thumb = 0, spread = 0] = h;
    const bend = (n: string, deg: number, side = 0) => this.b(n + s).quaternion.setFromEuler(new Euler(-side * D2R, 0, -k * deg * D2R));
    bend("idx1", idx, spread); bend("idx2", idx * 0.95);
    bend("mid1", mid, -spread * 0.3); bend("mid2", mid * 0.95);
    bend("ring1", ring, -spread); bend("ring2", ring * 0.95);
    this.b(`th1${s}`).quaternion.setFromEuler(new Euler((-38 + thumb * 0.5) * D2R, 0, -k * thumb * 0.75 * D2R));
    this.b(`th2${s}`).quaternion.setFromEuler(new Euler(thumb * 0.5 * D2R, 0, -k * thumb * 0.5 * D2R));
  }

  /** Height of the lowest part of the body, so the dancer always stands, sits or kneels on the floor. */
  lowest(): number {
    let low = Infinity;
    const point = (bone: string, x: number, y: number, z: number, r = 0) => {
      low = Math.min(low, tmpV.set(x, y, z).applyMatrix4(this.b(bone).matrixWorld).y - r);
    };
    for (const s of SIDES) {
      point(`foot${s}`, 0, -this.body.ankle, -0.055);
      point(`foot${s}`, 0, -this.body.ankle, 0.1);
      point(`foot${s}`, 0, -this.body.ankle + 0.012, 0.165);
      point(`shin${s}`, 0, 0, 0.02, 0.05);
      point(`hand${s}`, 0, -0.08, 0, 0.025);
      point(`fore${s}`, 0, 0, 0, 0.035);
    }
    point("hips", 0, -0.02, -0.03, 0.1);
    point("head", 0, 0.13, 0, 0.13);
    point("spine", 0, 0.02, 0, 0.1);
    point("chest", 0, 0.08, 0, 0.11);
    for (const s of SIDES) {
      point(`arm${s}`, 0, 0, 0, 0.05);
      point(`shin${s}`, 0, -0.2, -0.01, 0.045);
    }
    return low;
  }

  /** Put both legs exactly on `f.leg[s].pos/rot` by bending hips and knees. */
  plantFeet(f: Blend): void {
    const reach = (this.body.thigh + this.body.shin) * 0.997;
    let low = 0;
    for (const s of SIDES) {
      if (!f.leg[s].down) continue;
      const hip = this.world(`thigh${s}`), at = f.leg[s].pos;
      const flat = Math.hypot(hip.x - at.x, hip.z - at.z);
      low = Math.max(low, hip.y - at.y - Math.sqrt(Math.max(0.09, reach * reach - flat * flat)));
    }
    if (low > 0) {
      this.b("hips").position.y -= Math.min(low, 0.16);
      this.root.updateMatrixWorld(true);
    }
    for (const s of SIDES) this.placeFoot(s, f.leg[s].pos, f.leg[s].rot);
    this.root.updateMatrixWorld(true);
  }

  placeFoot(s: Side, pos: Vector3, rot: Quaternion | null, pole?: Vector3): void {
    const thigh = this.b(`thigh${s}`);
    const shin = this.b(`shin${s}`);
    const foot = this.b(`foot${s}`);
    const hip = this.world(`thigh${s}`);
    // Knees point where the blended thigh and shin already point.
    const hint = pole ?? new Vector3(0, 0, 1).applyQuaternion(this.worldQ(`thigh${s}`)).add(new Vector3(0, 0, 0.35).applyQuaternion(this.worldQ(`shin${s}`)));
    const footQ = rot ?? this.worldQ(`foot${s}`);
    const r = solveTwoBone(hip, pos, this.body.thigh, this.body.shin, hint);
    const hipsInv = this.worldQ("hips").invert();
    const tq = limbBasis(hip, r.mid, r.bulge);
    const sq = limbBasis(r.mid, r.end, r.bulge);
    thigh.quaternion.copy(hipsInv).multiply(tq);
    shin.quaternion.copy(tq).invert().multiply(sq);
    foot.quaternion.copy(sq).invert().multiply(footQ);
    thigh.updateMatrixWorld(true);
  }

  /** Keep the soles off the floor's underside and roll onto the toes when a heel is up. */
  bendToes(): void {
    for (const s of SIDES) {
      const m = this.b(`foot${s}`).matrixWorld;
      const heel = tmpV.set(0, -this.body.ankle, -0.05).applyMatrix4(m).y;
      const ball = tmpV.set(0, -this.body.ankle, 0.1).applyMatrix4(m).y;
      const pitch = Math.asin(MathUtils.clamp((heel - ball) / 0.15, -1, 1));
      const near = MathUtils.clamp(1 - ball / 0.06, 0, 1);
      this.b(`toe${s}`).quaternion.setFromAxisAngle(X, -Math.max(0, pitch) * near * 0.9 - this.toes[s] * D2R);
    }
    this.root.updateMatrixWorld(true);
  }

  // ---- Reading a dragged body back into slider numbers ----

  readLeg(p: Pose, s: Side): Pose {
    const out = { ...p };
    const a = limbAngles(s, this.b(`thigh${s}`).quaternion, p[`${s}Ld`]);
    const set = (k: PoseKey, v: number) => { out[k] = clampKey(k, v); };
    set(`${s}Ld`, a.dir); set(`${s}Lr`, a.raise); set(`${s}Lt`, a.twist);
    set(`${s}Kn`, 2 * Math.atan2(this.b(`shin${s}`).quaternion.x, this.b(`shin${s}`).quaternion.w) * R2D);
    const e = new Euler().setFromQuaternion(this.b(`foot${s}`).quaternion, "XYZ");
    set(`${s}An`, e.x * R2D); set(`${s}Ft`, e.y * R2D * sgn(s)); set(`${s}Fs`, e.z * R2D * sgn(s));
    return out;
  }

  /** Drag a hand: bend shoulder and elbow so the wrist reaches `target`. */
  reachHand(p: Pose, s: Side, target: Vector3, pole?: Vector3): Pose {
    let out = p;
    for (let i = 0; i < 3; i++) {
      this.prepare(out);
      const sh = this.world(`arm${s}`);
      const chestQ = this.worldQ("chest");
      const elbow = this.world(`fore${s}`);
      const wrist = this.world(`hand${s}`);
      const line = wrist.clone().sub(sh).normalize();
      const now = elbow.clone().sub(sh);
      now.addScaledVector(line, -now.dot(line));
      const natural = new Vector3(sgn(s) * 0.7, -0.7, -0.35).applyQuaternion(chestQ);
      const hint = pole ? pole.clone() : now.lengthSq() < 0.0009 ? natural : now.normalize().multiplyScalar(1).addScaledVector(natural, 0.06);
      const r = solveTwoBone(sh, target, this.body.upper, this.body.fore, hint);
      const fwd = r.bulge.clone().negate();
      const aq = limbBasis(sh, r.mid, fwd);
      const a = limbAngles(s, chestQ.clone().invert().multiply(aq), out[`${s}Ad`]);
      const el = Math.acos(MathUtils.clamp(r.mid.clone().sub(sh).normalize().dot(r.end.clone().sub(r.mid).normalize()), -1, 1)) * R2D;
      out = { ...out };
      const set = (k: PoseKey, v: number) => { out[k] = clampKey(k, v); };
      set(`${s}Ad`, a.dir); set(`${s}Ar`, a.raise); set(`${s}At`, a.twist); set(`${s}El`, el);
    }
    return out;
  }

  /** Drag a foot: bend hip and knee so the ankle reaches `target`, keeping the foot's own angle. */
  reachFoot(p: Pose, s: Side, target: Vector3, pole?: Vector3): Pose {
    const f = this.prepare(p);
    const rot = f.leg[s].rot.clone();
    const t = target.clone();
    this.placeFoot(s, t, rot, pole);
    this.root.updateMatrixWorld(true);
    return this.readLeg(p, s);
  }

  /** Point the first part of a limb (upper arm or thigh) at `target`. */
  aimLimb(p: Pose, kind: "arm" | "thigh", s: Side, target: Vector3): Pose {
    this.prepare(p);
    const from = this.world(`${kind}${s}`);
    const child = this.world(`${kind === "arm" ? "fore" : "shin"}${s}`);
    const turn = new Quaternion().setFromUnitVectors(child.sub(from).normalize(), target.clone().sub(from).normalize());
    const q = turn.multiply(this.worldQ(`${kind}${s}`));
    const parent = this.worldQ(kind === "arm" ? "chest" : "hips").invert();
    const [d, r, t] = kind === "arm" ? (["Ad", "Ar", "At"] as const) : (["Ld", "Lr", "Lt"] as const);
    const a = limbAngles(s, parent.multiply(q), p[`${s}${d}`]);
    return { ...p, [`${s}${d}`]: clampKey(`${s}${d}`, a.dir), [`${s}${r}`]: clampKey(`${s}${r}`, a.raise), [`${s}${t}`]: clampKey(`${s}${t}`, a.twist) };
  }

  /** Lean the waist, chest or hips so the bone's far end moves towards `target`. */
  aimTorso(p: Pose, bone: "hips" | "spine" | "chest", target: Vector3): Pose {
    this.prepare(p);
    const next = bone === "hips" ? "chest" : bone === "spine" ? "neck" : "head";
    const from = this.world(bone);
    const turn = new Quaternion().setFromUnitVectors(this.world(next).sub(from).normalize(), target.clone().sub(from).normalize());
    const q = (this.b(bone).parent as Object3D).getWorldQuaternion(new Quaternion()).invert().multiply(turn).multiply(this.worldQ(bone));
    if (bone === "hips") q.premultiply(torsoQuat(p.tipP, p.tipS, 0).invert());
    const a = torsoAngles(q);
    const k = bone === "hips" ? "hip" : bone === "spine" ? "sp" : "ch";
    return { ...p, [`${k}P`]: clampKey(`${k}P`, a.p), [`${k}S`]: clampKey(`${k}S`, a.s) };
  }

  /**
   * Move the hips by `delta` while the feet stay where they are, so the knees
   * bend or the weight shifts. Feet that were off the floor travel with the body.
   */
  shiftHips(p: Pose, delta: Vector3): Pose {
    const f = this.prepare(p);
    const y = Math.max(0.16, Math.min(f.y + delta.y, this.standHeight() + 0.06));
    let out: Pose = { ...p, x: clampKey("x", p.x + delta.x * 100), z: clampKey("z", p.z + delta.z * 100) };
    f.x = out.x / 100; f.z = out.z / 100; f.y = y;
    this.apply(f);
    for (const s of SIDES) {
      if (p.jump > 1) continue;
      this.placeFoot(s, f.leg[s].pos, f.leg[s].rot);
      out = this.readLeg(out, s);
    }
    return out;
  }

  /** How far the hips sit below standing tall, in centimetres. */
  lowOf(p: Pose): number {
    const f = this.prepare(p);
    return Math.max(0, Math.round((this.standHeight() - (f.y - f.jump)) * 100));
  }
  setLow(p: Pose, cm: number): Pose {
    const f = this.prepare(p);
    const y = this.standHeight() - cm / 100 + f.jump;
    if (p.jump <= 1) return this.shiftHips(p, new Vector3(0, y - f.y, 0));
    return this.setLow({ ...p, jump: 0 }, cm);
  }

  /** Tilt or twist the hips while both feet stay planted, sinking a little if a leg can't reach. */
  tiltHips(p: Pose, key: "hipP" | "hipS" | "hipT", v: number): Pose {
    let out: Pose = { ...p, [key]: clampKey(key, v) };
    if (p.jump > 1) return out;
    const was = this.prepare(p);
    const f = this.prepare(out);
    const len = (this.body.thigh + this.body.shin) * 0.998;
    f.y = was.y;
    for (let i = 0; i < 24; i++) {
      this.apply(f);
      if (SIDES.every((s) => this.world(`thigh${s}`).distanceTo(was.leg[s].pos) <= len)) break;
      f.y -= 0.005;
    }
    for (const s of SIDES) {
      this.placeFoot(s, was.leg[s].pos, was.leg[s].rot);
      out = this.readLeg(out, s);
    }
    return out;
  }
}
