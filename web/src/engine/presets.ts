import { Euler, MathUtils, Quaternion, Vector3 } from "three";
import { type Dance, makeMove, type MoveStyle, newDance } from "../lib/dance";
import { clampKey, mirrorPose, type Pose, type PoseKey, REST, roundPose, type Side } from "../lib/pose";
import { BODY, type BodyType, Rig, sgn } from "./rig";

type V3 = [number, number, number];
/** Where a foot stands: side, forward, lift, then the way the toes point and how far the heel is up. */
interface Foot { x: number; z?: number; up?: number; out?: number; heel?: number; knee?: V3 }
interface Hand { at: V3; elbow?: V3 }
interface Recipe {
  name: string;
  group: "Basics" | "Arms" | "Legs" | "Big moves";
  /** Straight joint values. */
  set?: Partial<Pose>;
  /** Hips: sideways, down, forward, in metres. */
  hips?: V3;
  feet?: Partial<Record<Side, Foot>>;
  /** Wrists, in metres from the middle of the shoulders: outwards, up, forward. */
  hands?: Partial<Record<Side, Hand>>;
  /** Set after the hands are placed: hand shapes and wrist turns. */
  after?: Partial<Pose>;
}

const RECIPES: Recipe[] = [
  { name: "Ready", group: "Basics", feet: { L: { x: 0.13, out: 12 }, R: { x: 0.13, out: 12 } } },
  {
    name: "Hip pop", group: "Basics", set: { hipS: -13, spS: 9, chS: 7, hdS: -7, hipT: -8, face: 0 }, hips: [0.075, 0.025, 0],
    feet: { L: { x: 0.12, out: 18 }, R: { x: 0.2, z: 0.05, out: 24, heel: 28 } },
    hands: { L: { at: [0.13, -0.33, 0.03], elbow: [1, 0, -0.35] }, R: { at: [0.27, -0.32, 0.12], elbow: [0.6, -0.4, -0.8] } }, after: { LHa: 2, RHa: 1, LWr: 25 },
  },
  {
    name: "Finger heart", group: "Basics", set: { hdS: 10, spS: -6, hipS: 7, face: 2 }, hips: [-0.045, 0.02, 0],
    feet: { L: { x: 0.18, z: 0.04, out: 22, heel: 24 }, R: { x: 0.11, out: 10 } },
    hands: { R: { at: [0.1, 0.03, 0.27], elbow: [0.55, -0.9, 0] }, L: { at: [0.13, -0.33, 0.04], elbow: [1, 0, -0.4] } }, after: { RHa: 5, RFo: -50, LHa: 2, LWr: 25 },
  },
  {
    name: "Peace", group: "Basics", set: { hdS: -10, spS: 8, chT: -10, face: 1 }, hips: [0.05, 0.01, 0],
    feet: { L: { x: 0.1, out: 10 }, R: { x: 0.19, z: 0.04, out: 24, heel: 22 } },
    hands: { L: { at: [0.16, 0.14, 0.2], elbow: [0.7, -0.8, -0.1] }, R: { at: [0.13, -0.33, 0.04], elbow: [1, 0, -0.4] } }, after: { LHa: 4, LFo: -70, RHa: 2, RWr: 25 },
  },
  {
    name: "Cool cross", group: "Basics", set: { chP: -5, hdP: 8, hdT: 12, face: 3 }, hips: [0, 0.03, 0],
    feet: { L: { x: 0.2, out: 24 }, R: { x: 0.2, out: 24 } },
    hands: { L: { at: [-0.09, -0.16, 0.2], elbow: [0.6, -0.8, 0.5] }, R: { at: [-0.1, -0.1, 0.24], elbow: [0.6, -0.8, 0.5] } }, after: { LHa: 0, RHa: 0, LFo: -30, RFo: -30 },
  },
  {
    name: "Bow", group: "Basics", set: { hipP: 34, spP: 24, chP: 14, hdP: 14, face: 0 }, hips: [0, 0.01, -0.07],
    feet: { L: { x: 0.06, out: 6 }, R: { x: 0.06, out: 6 } }, hands: { L: { at: [0.13, -0.42, 0.14] }, R: { at: [0.13, -0.42, 0.14] } }, after: { LHa: 0, RHa: 0 },
  },

  {
    name: "Point up", group: "Arms", set: { hipS: 11, spS: -4, chS: -5, chT: 10, hdT: -26, hdP: -12, face: 1 }, hips: [-0.06, 0.02, 0],
    feet: { L: { x: 0.21, z: 0.03, out: 26, heel: 26 }, R: { x: 0.12, out: 14 } },
    hands: { R: { at: [0.27, 0.42, 0.06], elbow: [1, 0, -0.3] }, L: { at: [0.13, -0.33, 0.03], elbow: [1, 0, -0.35] } }, after: { RHa: 3, LHa: 2, LWr: 25 },
  },
  {
    name: "Point down", group: "Arms", set: { hipS: -11, spS: 8, chT: 24, spT: 8, hdT: 14, hdP: 10, face: 0 }, hips: [0.05, 0.05, 0],
    feet: { L: { x: 0.18, out: 18 }, R: { x: 0.22, out: 26, heel: 20 } },
    hands: { R: { at: [-0.16, -0.36, 0.22], elbow: [0.6, -0.5, 0.4] }, L: { at: [0.13, -0.33, 0.0], elbow: [1, 0, -0.5] } }, after: { RHa: 3, LHa: 2, LWr: 25 },
  },
  {
    name: "Wings", group: "Arms", set: { chP: -6, hdP: -6, face: 1 }, hips: [0, 0.04, 0], feet: { L: { x: 0.24, out: 28 }, R: { x: 0.24, out: 28 } },
    hands: { L: { at: [0.62, 0.1, 0.05], elbow: [0, 0.3, -1] }, R: { at: [0.62, 0.1, 0.05], elbow: [0, 0.3, -1] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Big heart", group: "Arms", set: { face: 1, hdS: 6 }, hips: [0, 0.02, 0], feet: { L: { x: 0.09, out: 10 }, R: { x: 0.09, out: 10 } },
    hands: { L: { at: [0.06, 0.41, 0.06], elbow: [1, 0.2, 0] }, R: { at: [0.06, 0.41, 0.06], elbow: [1, 0.2, 0] } }, after: { LHa: 0, RHa: 0, LWr: -35, RWr: -35, LFo: 60, RFo: 60 },
  },
  {
    name: "Arm wave", group: "Arms", set: { chS: 8, spS: 6, hdT: 34, hdS: 6, face: 0 }, hips: [0.03, 0.03, 0], feet: { L: { x: 0.19, out: 22 }, R: { x: 0.17, out: 20 } },
    hands: { L: { at: [0.5, 0.18, 0.05], elbow: [0, -1, -0.2] }, R: { at: [0.5, -0.13, 0.05], elbow: [0, 1, -0.2] } }, after: { LHa: 1, RHa: 1, LWr: -35, RWr: 38 },
  },
  {
    name: "Cat paws", group: "Arms", set: { hdS: 12, spS: -8, hipS: 8, face: 2 }, hips: [-0.04, 0.04, 0], feet: { L: { x: 0.14, z: 0.03, out: -4, heel: 22 }, R: { x: 0.1, out: 0 } },
    hands: { L: { at: [0.12, 0.06, 0.2], elbow: [0.8, -0.7, 0] }, R: { at: [0.12, -0.05, 0.24], elbow: [0.8, -0.7, 0] } }, after: { LHa: 2, RHa: 2, LWr: 45, RWr: 45, LFo: 40, RFo: 40 },
  },
  {
    name: "Punch", group: "Arms", set: { spT: 14, chT: 26, hdT: -26, face: 5 }, hips: [0, 0.07, 0.04], feet: { R: { x: 0.14, z: -0.18, out: 34, heel: 24 }, L: { x: 0.14, z: 0.16, out: 6 } },
    hands: { R: { at: [0.02, -0.02, 0.6], elbow: [0.6, -0.8, 0] }, L: { at: [0.1, -0.08, 0.14], elbow: [0.6, -0.8, -0.4] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Shoulders", group: "Arms", set: { hipS: 9, chT: -14, hdT: 30, hdP: 8, face: 3, LSh: 14 }, hips: [-0.05, 0.02, 0], feet: { L: { x: 0.2, out: 24, heel: 20 }, R: { x: 0.13, out: 14 } },
    hands: { R: { at: [-0.13, 0.03, 0.17], elbow: [0.5, -0.5, 0.8] }, L: { at: [0.22, -0.4, 0.02], elbow: [0.7, 0, -0.7] } }, after: { RHa: 1, LHa: 0 },
  },

  {
    name: "Knee up", group: "Legs", set: { spT: 16, chT: 14, hdT: -20, spP: 6, face: 1 }, hips: [-0.06, 0.01, 0], feet: { R: { x: 0.05, out: 8 }, L: { x: 0.12, z: 0.18, up: 0.42, heel: 30, knee: [0.3, 0.3, 1] } },
    hands: { R: { at: [0.02, -0.08, 0.34], elbow: [0.8, -0.6, 0] }, L: { at: [0.3, -0.2, -0.16], elbow: [0.6, 0, -1] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Side slide", group: "Legs", set: { hipS: -10, spS: 18, chS: 12, hdS: 6, hdT: -30, face: 0 }, hips: [0.17, 0.19, 0], feet: { L: { x: 0.28, out: 34 }, R: { x: 0.52, out: 20 } },
    hands: { R: { at: [0.5, 0.2, 0.08], elbow: [0, -1, 0] }, L: { at: [0.2, -0.36, 0.16], elbow: [1, 0, -0.4] } }, after: { RHa: 1, LHa: 0, LWr: 20 },
  },
  {
    name: "Low bounce", group: "Legs", set: { hipP: 20, spP: 14, hdP: -18, face: 3 }, hips: [0, 0.27, -0.05], feet: { L: { x: 0.26, out: 38, knee: [0.7, 0, 1] }, R: { x: 0.26, out: 38, knee: [0.7, 0, 1] } },
    hands: { L: { at: [0.2, -0.36, 0.33], elbow: [1, 0.2, 0] }, R: { at: [0.2, -0.36, 0.33], elbow: [1, 0.2, 0] } }, after: { LHa: 0, RHa: 0, LWr: 25, RWr: 25 },
  },
  {
    name: "Cross step", group: "Legs", set: { hipT: 14, hipS: -6, chT: -18, hdT: 8, face: 0 }, hips: [0.02, 0.05, 0], feet: { L: { x: 0.02, z: -0.09, out: 10 }, R: { x: -0.13, z: 0.13, out: 12 } },
    hands: { L: { at: [0.46, -0.14, 0.12], elbow: [0, -0.6, -1] }, R: { at: [0.06, -0.14, 0.26], elbow: [0.9, -0.5, 0] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Kick", group: "Legs", set: { hipP: -12, spP: 14, hdP: 4, face: 5 }, hips: [-0.05, 0.02, -0.03], feet: { R: { x: 0.05, out: 14 }, L: { x: 0.1, z: 0.66, up: 0.5, heel: -20, knee: [0, 1, 0.3] } },
    hands: { R: { at: [0.16, -0.1, 0.36], elbow: [0.8, -0.6, 0] }, L: { at: [0.42, -0.16, -0.1], elbow: [0.3, 0, -1] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "One knee", group: "Legs", set: { spP: 6, hdP: -4, hdT: 10, face: 3 }, hips: [0, 0.45, 0], feet: { L: { x: 0.14, z: 0.3, out: 10, knee: [0.2, 1, 1] }, R: { x: 0.12, z: -0.36, out: 0, heel: 62, knee: [0.1, -1, 0.6] } },
    hands: { L: { at: [0.02, -0.26, 0.34], elbow: [1, 0, 0.2] }, R: { at: [0.42, 0.24, 0.1], elbow: [0.3, -1, 0] } }, after: { RHa: 1, LHa: 0 },
  },

  {
    name: "Star jump", group: "Big moves", set: { jump: 32, chP: -8, hdP: -8, face: 1, LLd: 0, LLr: 40, LLt: 20, LKn: 6, LAn: 30, RLd: 0, RLr: 40, RLt: 20, RKn: 6, RAn: 30 },
    hands: { L: { at: [0.46, 0.36, 0.05], elbow: [0, 0.4, -1] }, R: { at: [0.46, 0.36, 0.05], elbow: [0, 0.4, -1] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Spin", group: "Big moves", set: { turn: 360, face: 0, hdP: -4 }, hips: [0, 0.03, 0], feet: { L: { x: 0.09, out: 12 }, R: { x: 0.09, out: 12 } },
    hands: { L: { at: [0.02, -0.12, 0.26], elbow: [1, -0.2, 0.1] }, R: { at: [0.02, -0.06, 0.24], elbow: [1, -0.2, 0.1] } }, after: { LHa: 0, RHa: 0 },
  },
  {
    name: "Look back", group: "Big moves", set: { turn: 150, hipS: 10, chT: -26, spT: -14, hdT: -62, face: 2 }, hips: [-0.05, 0.02, 0], feet: { L: { x: 0.18, z: 0.03, out: 20, heel: 26 }, R: { x: 0.11, out: 12 } },
    hands: { L: { at: [0.13, -0.33, 0.03], elbow: [1, 0, -0.35] }, R: { at: [0.34, -0.3, 0.06], elbow: [0.5, 0, -0.9] } }, after: { LHa: 2, LWr: 25, RHa: 1 },
  },
  {
    name: "Final pose", group: "Big moves", set: { hipS: -12, spS: 14, chS: 6, hdT: 28, hdP: -10, face: 3 }, hips: [0.08, 0.1, 0], feet: { L: { x: 0.2, out: 30 }, R: { x: 0.36, z: 0.05, out: 28, heel: 12 } },
    hands: { L: { at: [0.42, 0.34, 0.04], elbow: [0.4, -1, -0.2] }, R: { at: [0.03, 0.0, 0.26], elbow: [1, -0.5, 0] } }, after: { LHa: 3, RHa: 1 },
  },
];

function cook(rig: Rig, r: Recipe): Pose {
  const b = BODY[rig.type];
  const size = (b.upper + b.fore) / (BODY.f.upper + BODY.f.fore);
  const legs = rig.standHeight() / 0.935;
  let p: Pose = { ...REST, ...r.set };
  if (r.feet) {
    // Work facing forward; the turn is put back at the end.
    const turn = p.turn;
    p.turn = 0;
    const f = rig.prepare(p);
    const [hx, down, hz] = r.hips ?? [0, 0, 0];
    f.x = 0; f.z = 0;
    f.y = rig.standHeight() - 0.012 - down * legs;
    rig.apply(f);
    for (const s of ["L", "R"] as Side[]) {
      const t = r.feet[s];
      if (!t) continue;
      const heel = (t.heel ?? 0) * MathUtils.DEG2RAD;
      const out = (t.out ?? 0) * MathUtils.DEG2RAD * sgn(s);
      const rot = new Quaternion().setFromEuler(new Euler(heel, out, 0, "YXZ"));
      const pos = new Vector3(sgn(s) * t.x - hx, b.ankle / legs + (t.up ?? 0), (t.z ?? 0) - hz).multiplyScalar(legs);
      if (!t.up) {
        // Heel up means turning about the ball of the foot, which stays down.
        const ball = new Vector3(0, -b.ankle, 0.1);
        pos.add(ball.clone().applyAxisAngle(new Vector3(0, 1, 0), out)).sub(ball.applyQuaternion(rot));
      }
      const knee = t.knee ? new Vector3(t.knee[0] * sgn(s), t.knee[1], t.knee[2]) : new Vector3(Math.sin(out), 0, Math.cos(out));
      rig.placeFoot(s, pos, rot, knee);
      rig.root.updateMatrixWorld(true);
      p = rig.readLeg(p, s);
    }
    p.x = hx * 100;
    p.z = hz * 100;
    p.turn = turn;
  }
  for (const s of ["L", "R"] as Side[]) {
    const h = r.hands?.[s];
    if (!h) continue;
    const turn = p.turn, x = p.x, z = p.z;
    const still = { ...p, turn: 0, x: 0, z: 0, jump: 0 };
    rig.prepare(still);
    const mid = rig.world("armL").add(rig.world("armR")).multiplyScalar(0.5);
    // Follow the chest, so a twist or lean carries the arms with it.
    const q = rig.worldQ("chest");
    const k = sgn(s);
    const at = new Vector3(h.at[0] * k, h.at[1], h.at[2]).multiplyScalar(size).applyQuaternion(q).add(mid);
    const pole = h.elbow ? new Vector3(h.elbow[0] * k, h.elbow[1], h.elbow[2]).applyQuaternion(q) : undefined;
    p = { ...rig.reachHand(still, s, at, pole), turn, x, z, jump: p.jump };
  }
  for (const [k, v] of Object.entries(r.after ?? {})) p[k as PoseKey] = clampKey(k as PoseKey, v);
  return roundPose(p);
}

export interface Preset {
  name: string;
  group: Recipe["group"];
  pose: Pose;
}

const made: Partial<Record<BodyType, Preset[]>> = {};

/** The ready-made moves, worked out for this dancer's own proportions. */
export function presets(type: BodyType): Preset[] {
  return (made[type] ??= (() => {
    const rig = new Rig(type);
    return RECIPES.map((r) => ({ name: r.name, group: r.group, pose: cook(rig, r) }));
  })());
}

export function presetPose(type: BodyType, name: string): Pose {
  const p = presets(type).find((x) => x.name === name);
  return { ...(p?.pose ?? REST) };
}

/** A finished routine to watch, copy or change. */
export function exampleDance(type: BodyType): Dance {
  const d = newDance(type, "Example dance");
  const m = (name: string, beats: number, style: MoveStyle, flip = false) => {
    const pose = presetPose(type, name);
    return makeMove(flip ? mirrorPose(pose) : pose, beats, style);
  };
  d.crew = 3;
  d.moves = [
    m("Ready", 1, "smooth"),
    m("Hip pop", 1, "snap"), m("Hip pop", 1, "snap", true), m("Hip pop", 0.5, "snap"), m("Hip pop", 0.5, "snap", true),
    m("Point up", 1, "snap"), m("Point down", 1, "snap"), m("Point up", 1, "snap", true), m("Point down", 1, "snap", true),
    m("Arm wave", 1, "smooth"), m("Arm wave", 1, "smooth", true), m("Spin", 2, "smooth"),
    m("Low bounce", 1, "bounce"), m("Knee up", 1, "bounce"), m("Low bounce", 1, "bounce"), m("Knee up", 1, "bounce", true),
    m("Side slide", 1, "smooth"), m("Side slide", 1, "smooth", true), m("Star jump", 1, "bounce"), m("Cool cross", 1, "snap"),
    m("Finger heart", 2, "snap"), m("Final pose", 2, "snap"),
  ];
  return d;
}
