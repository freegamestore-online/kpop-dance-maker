import { MathUtils, Quaternion, Vector3 } from "three";
import type { JointId } from "../lib/joints";
import { clampKey, type Pose, type PoseKey, type Side } from "../lib/pose";
import { fingerCurl, fingerRange, limbAngles, limbQuat, type Rig, setFinger, sgn, torsoQuat } from "./rig";

const D2R = MathUtils.DEG2RAD;
const X = () => new Vector3(1, 0, 0);
const Y = () => new Vector3(0, 1, 0);
const Z = () => new Vector3(0, 0, 1);
const about = (axis: Vector3, deg: number) => new Quaternion().setFromAxisAngle(axis, deg * D2R);

export type RingName = "bend" | "side" | "twist";

/** One way a joint can turn: an axis in the world, and what turning about it does to the pose. */
export interface Ring {
  name: RingName;
  axis: Vector3;
  /** Turn by this many degrees, starting from the pose the ring was made from. Stops where a real joint stops. */
  turn(deg: number): Pose;
}

const add = (p: Pose, k: PoseKey, deg: number): Pose => ({ ...p, [k]: clampKey(k, p[k] + deg) });

/** Every direction the joint can turn in, read from the pose `rig` is showing. */
export function rings(rig: Rig, p: Pose, id: JointId): Ring[] {
  const parent = (bone: string) => {
    const b = rig.b(bone).parent;
    return b ? b.getWorldQuaternion(new Quaternion()) : new Quaternion();
  };
  const torso = (frame: Quaternion, k: string, set: (key: PoseKey, deg: number) => Pose = (key, deg) => add(p, key, deg)): Ring[] => {
    const [kp, ks, kt] = [`${k}P`, `${k}S`, `${k}T`] as [PoseKey, PoseKey, PoseKey];
    const t = frame.clone().multiply(torsoQuat(0, 0, p[kt]));
    const tp = frame.clone().multiply(torsoQuat(p[kp], 0, p[kt]));
    return [
      { name: "bend", axis: X().applyQuaternion(t), turn: (d) => set(kp, d) },
      { name: "side", axis: Z().negate().applyQuaternion(tp), turn: (d) => set(ks, d) },
      { name: "twist", axis: Y().applyQuaternion(frame), turn: (d) => set(kt, d) },
    ];
  };
  if (id === "body") {
    const t = rig.worldQ("root");
    return [
      { name: "bend", axis: X().applyQuaternion(t), turn: (d) => add(p, "tipP", d) },
      { name: "side", axis: Z().negate().applyQuaternion(t.clone().multiply(torsoQuat(p.tipP, 0, 0))), turn: (d) => add(p, "tipS", d) },
      { name: "twist", axis: Y(), turn: (d) => add(p, "turn", d) },
    ];
  }
  if (id === "hips") return torso(rig.worldQ("root").multiply(torsoQuat(p.tipP, p.tipS, 0)), "hip", (key, d) => rig.tiltHips(p, key as "hipP", p[key] + d));
  if (id === "waist") return torso(parent("spine"), "sp");
  if (id === "chest") return torso(parent("chest"), "ch");
  if (id === "neck") return torso(parent("neck"), "nk");
  if (id === "head") return torso(rig.worldQ("chest").multiply(torsoQuat(p.nkP, p.nkS, p.nkT)), "hd");

  const s = id[0] as Side, part = id.slice(1), k = sgn(s);
  const key = (n: string) => `${s}${n}` as PoseKey;

  if (part === "shoulder" || part === "leg") {
    const [d, r, t] = part === "shoulder" ? [key("Ad"), key("Ar"), key("At")] : [key("Ld"), key("Lr"), key("Lt")];
    const frame = rig.worldQ(part === "shoulder" ? "chest" : "hips");
    const q = limbQuat(s, p[d], p[r], p[t]);
    // A ball joint: turn it freely, then read the result back.
    const ball = (axis: Vector3, deg: number): Pose => {
      let out = p;
      const steps = Math.max(1, Math.ceil(Math.abs(deg) / 12));
      for (let i = 1; i <= steps; i++) {
        const a = limbAngles(s, about(axis, (deg * i) / steps).multiply(q), out[d]);
        out = { ...out, [d]: clampKey(d, a.dir), [r]: clampKey(r, a.raise), [t]: clampKey(t, a.twist) };
      }
      return out;
    };
    return [
      { name: "bend", axis: X().negate().applyQuaternion(frame), turn: (deg) => ball(X().negate(), deg) },
      { name: "side", axis: Z().multiplyScalar(k).applyQuaternion(frame), turn: (deg) => ball(Z().multiplyScalar(k), deg) },
      { name: "twist", axis: Y().multiplyScalar(k).applyQuaternion(frame.clone().multiply(q)), turn: (deg) => add(p, t, deg) },
    ];
  }
  const length = (bone: string) => Y().multiplyScalar(k).applyQuaternion(rig.worldQ(bone));
  if (part === "elbow") return [
    { name: "bend", axis: X().negate().applyQuaternion(rig.worldQ(`arm${s}`)), turn: (d) => add(p, key("El"), d) },
    { name: "twist", axis: length(`fore${s}`), turn: (d) => add(p, key("Fo"), d) },
  ];
  if (part === "hand") {
    const fore = rig.worldQ(`fore${s}`);
    return [
      { name: "bend", axis: Z().multiplyScalar(-k).applyQuaternion(fore.clone().multiply(about(X(), p[key("Ws")]))), turn: (d) => add(p, key("Wr"), d) },
      { name: "side", axis: X().applyQuaternion(fore), turn: (d) => add(p, key("Ws"), d) },
      { name: "twist", axis: length(`fore${s}`), turn: (d) => add(p, key("Fo"), d) },
    ];
  }
  if (part === "fingers") return [{
    name: "bend", axis: Z().multiplyScalar(-k).applyQuaternion(rig.worldQ(`hand${s}`)),
    turn: (deg) => [0, 1, 2].reduce((out, i) => setFinger(out, s, i, MathUtils.clamp(fingerCurl(p, s, i) + deg, ...fingerRange(i))), p),
  }];
  if (part === "knee") return [
    { name: "bend", axis: X().applyQuaternion(rig.worldQ(`thigh${s}`)), turn: (d) => add(p, key("Kn"), d) },
    { name: "twist", axis: length(`thigh${s}`), turn: (d) => add(p, key("Lt"), d) },
  ];
  const shin = rig.worldQ(`shin${s}`);
  const pointed = shin.clone().multiply(about(X(), p[key("An")]));
  return [
    { name: "bend", axis: X().applyQuaternion(shin), turn: (d) => add(p, key("An"), d) },
    { name: "side", axis: Z().multiplyScalar(k).applyQuaternion(pointed.clone().multiply(about(Y(), k * p[key("Ft")]))), turn: (d) => add(p, key("Fs"), d) },
    { name: "twist", axis: Y().multiplyScalar(k).applyQuaternion(pointed), turn: (d) => add(p, key("Ft"), d) },
  ];
}

/** What two turning fingers do to the joint one of them is holding: the turn that dragging can't make. */
export function twistOf(rig: Rig, p: Pose, id: JointId): Ring | undefined {
  const all = rings(rig, p, id === "Lelbow" ? "Lshoulder" : id === "Relbow" ? "Rshoulder" : id === "Lfingers" ? "Lhand" : id === "Rfingers" ? "Rhand" : id);
  return all.find((r) => r.name === (id === "head" ? "side" : "twist"));
}
