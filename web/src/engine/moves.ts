import type { Pose, Side } from "../lib/pose";

export type V3 = [number, number, number];
/** Where a foot stands: side, forward, lift, then the way the toes point and how far the heel is up. */
export interface Foot { x: number; z?: number; up?: number; out?: number; heel?: number; knee?: V3 }
export interface Hand { at: V3; elbow?: V3 }
export const GROUPS = ["Basics", "Arms", "Legs", "Big moves", "K-pop", "Disco and 60s", "Swing and show", "Ballroom and Latin", "Hip-hop and robot"] as const;
export type Group = (typeof GROUPS)[number];

export interface Recipe {
  name: string;
  /** Left out for in-between steps that only make sense inside a sequence. */
  group?: Group;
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

const HIP: Hand = { at: [0.13, -0.33, 0.03], elbow: [1, 0, -0.35] };
const hipFist = (s: Side): Partial<Pose> => ({ [`${s}Ha`]: 2, [`${s}Wr`]: 25 });
const UP: V3 = [0.3, 0, 1];

// ---- K-pop ----
const KPOP: Recipe[] = [
  {
    name: "Flower face", group: "K-pop", set: { hdS: 9, hipS: 8, spS: -6, face: 1 }, hips: [-0.045, 0.02, 0], feet: { L: { x: 0.15, z: 0.04, out: 12, heel: 26 }, R: { x: 0.1, out: 10 } },
    hands: { L: { at: [0.07, 0.03, 0.17], elbow: [0.5, -0.8, 0.3] }, R: { at: [0.07, 0.03, 0.17], elbow: [0.5, -0.8, 0.3] } }, after: { LHa: 1, RHa: 1, LWr: -45, RWr: -45, LFo: 25, RFo: 25 },
  },
  {
    name: "Cheek heart", group: "K-pop", set: { hdS: -12, chS: 5, hipS: -8, face: 2 }, hips: [0.045, 0.02, 0], feet: { L: { x: 0.1, out: 10 }, R: { x: 0.18, z: 0.03, out: 18, heel: 24 } },
    hands: { R: { at: [0.13, 0.12, 0.13], elbow: [0.8, -0.7, 0.1] }, L: { at: [0.13, 0.12, 0.13], elbow: [0.8, -0.7, 0.1] } }, after: { LHa: 5, RHa: 5, LFo: -40, RFo: -40 },
  },
  {
    name: "Blow a kiss", group: "K-pop", set: { hdT: -10, hdP: -4, chT: 6, hipS: 7, face: 2 }, hips: [-0.04, 0.02, 0], feet: { L: { x: 0.17, z: 0.05, out: 20, heel: 24 }, R: { x: 0.1, out: 10 } },
    hands: { R: { at: [0.24, 0.05, 0.38], elbow: [0.6, -0.8, 0] }, L: HIP }, after: { RHa: 1, RFo: 60, RWr: -40, ...hipFist("L") },
  },
  {
    name: "Shh", group: "K-pop", set: { hdS: 6, hdP: 6, chT: 14, hdT: -10, face: 3 }, hips: [-0.03, 0.03, 0], feet: { L: { x: 0.18, out: 22 }, R: { x: 0.14, out: 14 } },
    hands: { R: { at: [0.02, 0.045, 0.2], elbow: [0.7, -0.8, 0.1] }, L: { at: [0.22, -0.4, 0], elbow: [0.7, 0, -0.7] } }, after: { RHa: 3, RFo: -20 },
  },
  {
    name: "Hair sweep", group: "K-pop", set: { hdS: -12, hdT: 14, hdP: -8, spS: 8, hipS: -12, face: 0 }, hips: [0.07, 0.03, 0], feet: { L: { x: 0.13, out: 16 }, R: { x: 0.24, z: 0.04, out: 26, heel: 16 } },
    hands: { R: { at: [0.17, 0.22, -0.02], elbow: [1, 0.2, 0.2] }, L: { at: [0.2, -0.38, 0.06], elbow: [0.8, 0, -0.6] } }, after: { RHa: 1, RWr: 30, LHa: 0 },
  },
  {
    name: "Chest pop", group: "K-pop", set: { hipP: -4, spP: -14, chP: -14, hdP: 14, LSh: 6, RSh: 6, face: 5 }, hips: [0, 0.06, 0.02], feet: { L: { x: 0.24, out: 26 }, R: { x: 0.24, out: 26 } },
    hands: { L: { at: [0.34, -0.3, -0.1], elbow: [0.6, 0, -1] }, R: { at: [0.34, -0.3, -0.1], elbow: [0.6, 0, -1] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Chest in", group: "K-pop", set: { hipP: 4, spP: 16, chP: 16, hdP: -10, LSh: 8, RSh: 8, face: 3 }, hips: [0, 0.1, -0.05], feet: { L: { x: 0.24, out: 26 }, R: { x: 0.24, out: 26 } },
    hands: { L: { at: [0.16, -0.2, 0.24], elbow: [1, 0, 0.1] }, R: { at: [0.16, -0.2, 0.24], elbow: [1, 0, 0.1] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Body roll", group: "K-pop", set: { hipP: -16, spP: 4, chP: 16, hdP: 8, face: 3 }, hips: [0, 0.09, 0.09], feet: { L: { x: 0.2, z: -0.02, out: 22 }, R: { x: 0.2, z: -0.02, out: 22 } },
    hands: { L: { at: [0.2, -0.36, 0.08], elbow: [1, 0, -0.5] }, R: { at: [0.2, -0.36, 0.08], elbow: [1, 0, -0.5] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Head back", set: { hipP: 8, spP: -16, chP: -18, hdP: -22, face: 3 }, hips: [0, 0.03, -0.04], feet: { L: { x: 0.2, z: -0.02, out: 22 }, R: { x: 0.2, z: -0.02, out: 22 } },
    hands: { L: { at: [0.24, -0.4, 0], elbow: [1, 0, -0.5] }, R: { at: [0.24, -0.4, 0], elbow: [1, 0, -0.5] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Frame it", group: "K-pop", set: { hipS: 10, spS: -6, chT: -8, hdT: 12, face: 3 }, hips: [-0.06, 0.04, 0], feet: { L: { x: 0.22, out: 24, heel: 16 }, R: { x: 0.14, out: 16 } },
    hands: { R: { at: [0.02, 0.31, 0.1], elbow: [1, 0.3, 0] }, L: { at: [0.02, 0.0, 0.2], elbow: [1, -0.4, 0] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Finger guns", group: "K-pop", set: { chT: -20, spT: -8, hdT: 6, hdS: -6, hipS: -9, face: 2 }, hips: [0.05, 0.05, 0], feet: { L: { x: 0.16, out: 18 }, R: { x: 0.24, out: 26, heel: 14 } },
    hands: { L: { at: [0.16, -0.04, 0.46], elbow: [0.6, -0.8, 0] }, R: { at: [0.2, -0.16, 0.24], elbow: [0.8, -0.4, -0.3] } }, after: { LHa: 3, RHa: 3 },
  },
  {
    name: "Shoulder brush", group: "K-pop", set: { chT: 12, hdT: 30, hdP: 10, hipS: 9, LSh: 12, face: 3 }, hips: [-0.05, 0.03, 0], feet: { L: { x: 0.2, out: 24, heel: 18 }, R: { x: 0.14, out: 14 } },
    hands: { R: { at: [-0.16, 0.05, 0.15], elbow: [0.4, -0.2, 0.9] }, L: { at: [0.24, -0.4, -0.02], elbow: [0.7, 0, -0.7] } }, after: { RHa: 1, LHa: 0 },
  },
  {
    name: "Power stance", group: "K-pop", set: { hdP: 6, chP: -4, face: 5 }, hips: [0, 0.12, 0], feet: { L: { x: 0.36, out: 34 }, R: { x: 0.36, out: 34 } },
    hands: { L: { at: [0.34, -0.36, 0.02], elbow: [0.8, 0, -0.5] }, R: { at: [0.34, -0.36, 0.02], elbow: [0.8, 0, -0.5] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Drop and point", group: "K-pop", set: { hipP: 12, spP: 12, hdP: -20, chT: 14, hdT: -10, face: 5 }, hips: [0.06, 0.3, -0.03], feet: { L: { x: 0.24, out: 36, knee: [0.7, 0, 1] }, R: { x: 0.5, z: 0.1, out: 30 } },
    hands: { R: { at: [0.1, -0.02, 0.44], elbow: [0.6, -0.8, 0] }, L: { at: [0.2, -0.3, 0.26], elbow: [1, 0.2, 0] } }, after: { RHa: 3, LHa: 0, LWr: 25 },
  },
];

// ---- Everyday building blocks ----
const EXTRA: Recipe[] = [
  {
    name: "Clap", group: "Basics", set: { hdS: 5, face: 1 }, hips: [0, 0.03, 0], feet: { L: { x: 0.14, out: 14 }, R: { x: 0.14, out: 14 } },
    hands: { L: { at: [0.055, -0.04, 0.27], elbow: [1, -0.7, -0.1] }, R: { at: [0.055, -0.04, 0.27], elbow: [1, -0.7, -0.1] } }, after: { LHa: 1, RHa: 1, LWr: -20, RWr: -20 },
  },
  {
    name: "Wave hello", group: "Basics", set: { hdS: -8, hipS: 6, face: 1 }, hips: [-0.03, 0.01, 0], feet: { L: { x: 0.15, out: 16, heel: 18 }, R: { x: 0.1, out: 10 } },
    hands: { R: { at: [0.34, 0.22, 0.1], elbow: [0.7, -1, 0] }, L: HIP }, after: { RHa: 1, RFo: 40, ...hipFist("L") },
  },
  {
    name: "Salute", group: "Basics", set: { hdP: -3, face: 0 }, hips: [0, 0, 0], feet: { L: { x: 0.07, out: 14 }, R: { x: 0.07, out: 14 } },
    hands: { R: { at: [0.16, 0.2, 0.12], elbow: [1, -0.1, 0.1] }, L: { at: [0.19, -0.45, 0.01] } }, after: { RHa: 1, LHa: 0 },
  },
  {
    name: "Step out", group: "Basics", set: { hipS: 6, spS: -4, hdS: 4, face: 0 }, hips: [-0.16, 0.05, 0], feet: { L: { x: 0.18, out: 20, heel: 22 }, R: { x: 0.27, out: 18 } },
    hands: { L: { at: [0.34, -0.26, 0.12], elbow: [0.6, 0, -0.8] }, R: { at: [0.34, -0.26, 0.12], elbow: [0.6, 0, -0.8] } }, after: { LHa: 0, RHa: 0 },
  },
  {
    name: "Arms crossed high", group: "Arms", set: { hdP: -8, hipS: -8, spS: 6, face: 3 }, hips: [0.05, 0.03, 0], feet: { L: { x: 0.13, out: 16 }, R: { x: 0.22, out: 24, heel: 18 } },
    hands: { L: { at: [-0.05, 0.38, 0.1], elbow: [1, 0, 0.2] }, R: { at: [-0.05, 0.36, 0.05], elbow: [1, 0, 0.2] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Victory", group: "Arms", set: { hdP: -10, chP: -6, face: 1 }, hips: [0, 0.03, 0], feet: { L: { x: 0.24, out: 24 }, R: { x: 0.24, out: 24 } },
    hands: { L: { at: [0.42, 0.37, 0.04], elbow: [0, 0.4, -1] }, R: { at: [0.42, 0.37, 0.04], elbow: [0, 0.4, -1] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Both ways", group: "Arms", set: { chS: 6, hdT: 30, hipS: -9, face: 0 }, hips: [0.06, 0.06, 0], feet: { L: { x: 0.24, out: 26 }, R: { x: 0.28, out: 22, heel: 12 } },
    hands: { L: { at: [0.6, 0.06, 0.08], elbow: [0, -1, -0.3] }, R: { at: [-0.12, 0.02, 0.24], elbow: [0.8, -0.2, 0.4] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Behind the head", group: "Arms", set: { hipS: 12, spS: -10, hdS: 6, face: 2 }, hips: [-0.08, 0.03, 0], feet: { L: { x: 0.2, z: 0.03, out: 22, heel: 24 }, R: { x: 0.11, out: 12 } },
    hands: { L: { at: [0.1, 0.18, -0.1], elbow: [1, 0.35, 0.1] }, R: { at: [0.1, 0.18, -0.1], elbow: [1, 0.35, 0.1] } }, after: { LHa: 0, RHa: 0 },
  },
  {
    name: "Reach down", group: "Arms", set: { hipP: 26, spP: 20, chP: 8, hdP: -10, face: 0 }, hips: [0, 0.14, -0.1], feet: { L: { x: 0.24, out: 24 }, R: { x: 0.24, out: 24 } },
    hands: { L: { at: [0.1, -0.46, 0.16], elbow: [1, 0, -0.2] }, R: { at: [0.1, -0.46, 0.16], elbow: [1, 0, -0.2] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Lunge", group: "Legs", set: { spP: 4, hdP: -4, face: 5 }, hips: [0, 0.22, 0.14], feet: { L: { x: 0.12, z: 0.42, out: 6 }, R: { x: 0.12, z: -0.38, out: 14, heel: 44 } },
    hands: { L: { at: [0.13, -0.3, 0.08], elbow: [1, 0, -0.35] }, R: { at: [0.13, -0.3, 0.08], elbow: [1, 0, -0.35] } }, after: { LHa: 2, RHa: 2, LWr: 25, RWr: 25 },
  },
  {
    name: "Tiptoe", group: "Legs", set: { chP: -4, hdP: -6, face: 1 }, hips: [0, -0.075, 0.02], feet: { L: { x: 0.07, out: 14, heel: 46 }, R: { x: 0.07, out: 14, heel: 46 } },
    hands: { L: { at: [0.42, -0.2, 0.08], elbow: [0, 0, -1] }, R: { at: [0.42, -0.2, 0.08], elbow: [0, 0, -1] } }, after: { LHa: 1, RHa: 1, LWr: -40, RWr: -40 },
  },
  {
    name: "Side kick", group: "Legs", set: { hipS: 18, spS: -20, chS: -8, hdS: 8, face: 5 }, hips: [-0.06, 0.02, 0], feet: { R: { x: 0.05, out: 24 }, L: { x: 0.66, z: 0.06, up: 0.42, out: 30, knee: [0.2, 1, 0.6] } },
    hands: { L: { at: [0.44, 0, 0.08], elbow: [0, -0.8, -0.6] }, R: { at: [0.1, -0.06, 0.24], elbow: [0.8, -0.6, 0] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Tuck jump", group: "Big moves", set: { jump: 34, spP: 10, hdP: -6, face: 4, LLd: 80, LLr: 74, LLt: 0, LKn: 110, LAn: 26, RLd: 80, RLr: 74, RLt: 0, RKn: 110, RAn: 26 },
    hands: { L: { at: [0.4, 0.3, 0.12], elbow: [0.3, -1, 0] }, R: { at: [0.4, 0.3, 0.12], elbow: [0.3, -1, 0] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Hero landing", group: "Big moves", set: { hipP: 26, spP: 18, hdP: -34, chT: -8, face: 5 }, hips: [0.02, 0.5, -0.02], feet: { L: { x: 0.2, z: 0.2, out: 24, knee: [0.4, 0.6, 1] }, R: { x: 0.34, z: -0.26, out: 20, heel: 56, knee: [0.6, -0.8, 0.8] } },
    hands: { L: { at: [0.02, -0.46, 0.2], elbow: [1, 0, 0] }, R: { at: [0.44, 0.02, -0.26], elbow: [0, 1, -0.3] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Air guitar", group: "Big moves", set: { spP: -8, chP: -8, hdP: -12, hdS: 10, chT: 8, face: 5 }, hips: [0, 0.16, 0.03], feet: { L: { x: 0.28, z: 0.08, out: 28 }, R: { x: 0.28, z: -0.1, out: 40, heel: 14 } },
    hands: { L: { at: [0.36, -0.06, 0.22], elbow: [0.4, -1, 0] }, R: { at: [0.02, -0.3, 0.16], elbow: [1, 0, -0.3] } }, after: { LHa: 2, RHa: 5 },
  },
];

// ---- Disco and the sixties ----
const twist = (name: string, low: number, lift = false, group?: Group): Recipe => ({
  name, group, set: { hipT: 26, spT: -14, chT: -24, hdT: 10, hipP: 4 + low * 30, spP: low * 24, hdP: -low * 40, spS: lift ? 8 : 0, face: 1 },
  hips: [lift ? -0.09 : 0, 0.07 + low, -low * 0.15],
  feet: lift
    ? { R: { x: 0.12, out: -26, heel: 14, knee: [-0.5, 0, 1] }, L: { x: 0.3, z: 0.1, up: 0.2, out: 40, knee: [0.7, 0.4, 1] } }
    : { L: { x: 0.13, z: 0.03, out: 34, heel: 16, knee: [0.6, 0, 1] }, R: { x: 0.13, z: -0.03, out: -34, heel: 16, knee: [-0.6, 0, 1] } },
  hands: { L: { at: [0.26, -0.16, 0.24], elbow: [0.8, -0.6, -0.4] }, R: { at: [0.26, -0.2, 0.2], elbow: [0.8, -0.6, -0.4] } }, after: { LHa: 2, RHa: 2 },
});
const DISCO: Recipe[] = [
  twist("Twist", 0, false, "Disco and 60s"),
  twist("Twist low", 0.2, false, "Disco and 60s"),
  twist("Twist, leg up", 0, true, "Disco and 60s"),
  {
    name: "Roll arms", group: "Disco and 60s", set: { hipS: -8, spS: 6, hdS: -4, face: 1 }, hips: [0.05, 0.05, 0], feet: { L: { x: 0.16, out: 18 }, R: { x: 0.2, out: 22, heel: 12 } },
    hands: { L: { at: [-0.05, 0.02, 0.27], elbow: [1, -0.2, 0] }, R: { at: [-0.05, -0.12, 0.2], elbow: [1, -0.2, 0] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Elbow pull", group: "Disco and 60s", set: { chT: 18, hipS: -10, hdT: -8, face: 0 }, hips: [0.06, 0.04, 0], feet: { L: { x: 0.18, out: 20 }, R: { x: 0.22, out: 24, heel: 16 } },
    hands: { L: { at: [0.2, 0.0, 0.08], elbow: [1, 0.1, -0.4] }, R: { at: [-0.1, 0, 0.26], elbow: [0.9, 0, 0.2] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Swim", group: "Disco and 60s", set: { chT: 22, spT: 8, hdT: -22, spP: 8, hipS: -7, face: 1 }, hips: [0.04, 0.06, 0], feet: { L: { x: 0.16, out: 18 }, R: { x: 0.2, out: 20, heel: 18 } },
    hands: { R: { at: [0.16, -0.02, 0.44], elbow: [0.6, 0.6, 0] }, L: { at: [0.24, -0.26, -0.1], elbow: [0.6, 0.3, -1] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Monkey", group: "Disco and 60s", set: { spP: 14, chP: 8, hdP: -10, hipS: 5, face: 1 }, hips: [-0.03, 0.09, -0.04], feet: { L: { x: 0.18, out: 20, knee: [0.4, 0, 1] }, R: { x: 0.18, out: 20, knee: [0.4, 0, 1] } },
    hands: { L: { at: [0.24, 0.18, 0.24], elbow: [0.7, -0.8, 0] }, R: { at: [0.16, -0.2, 0.28], elbow: [0.6, -0.8, 0] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Hitchhike", group: "Disco and 60s", set: { hipS: 9, spS: -8, chT: -8, hdT: -30, face: 2 }, hips: [-0.06, 0.03, 0], feet: { L: { x: 0.2, out: 22, heel: 18 }, R: { x: 0.14, out: 16 } },
    hands: { R: { at: [0.34, 0.1, 0.06], elbow: [0.6, -1, 0] }, L: HIP }, after: { RHa: 2, RFo: 50, ...hipFist("L") },
  },
  // Three steps and a touch. The feet are measured from the middle of the stage.
  { name: "Vine 1", set: { hipT: -6, hdT: -16, face: 0 }, hips: [-0.2, 0.05, 0], feet: { R: { x: 0.38, out: 14 }, L: { x: 0.1, out: 12, heel: 20 } }, hands: { L: { at: [0.3, -0.3, 0.12], elbow: [0.6, 0, -0.8] }, R: { at: [0.36, -0.24, 0.1], elbow: [0.6, 0, -0.8] } } },
  { name: "Vine 2", set: { hipT: 16, chT: -12, hdT: -14, face: 0 }, hips: [-0.42, 0.07, -0.03], feet: { R: { x: 0.38, z: 0.04, out: 12, heel: 14 }, L: { x: -0.52, z: -0.16, out: 8 } }, hands: { L: { at: [0.12, -0.3, 0.2], elbow: [0.8, 0, -0.4] }, R: { at: [0.12, -0.3, 0.2], elbow: [0.8, 0, -0.4] } } },
  { name: "Vine 3", set: { hipT: -4, hdT: -12, face: 0 }, hips: [-0.66, 0.05, 0], feet: { R: { x: 0.82, out: 14 }, L: { x: -0.52, z: -0.12, out: 10, heel: 24 } }, hands: { L: { at: [0.3, -0.3, 0.12], elbow: [0.6, 0, -0.8] }, R: { at: [0.36, -0.24, 0.1], elbow: [0.6, 0, -0.8] } } },
  { name: "Vine clap", set: { hipS: 8, spS: -5, hdS: 5, face: 1 }, hips: [-0.8, 0.05, 0], feet: { R: { x: 0.82, out: 14 }, L: { x: -0.68, z: 0.03, out: 16, heel: 30 } }, hands: { L: { at: [0.055, -0.04, 0.27], elbow: [1, -0.7, -0.1] }, R: { at: [0.055, -0.04, 0.27], elbow: [1, -0.7, -0.1] } }, after: { LHa: 1, RHa: 1 } },
];

// ---- Charleston and can-can ----
const swingArms = (front: Side): Partial<Record<Side, Hand>> => {
  const f: Hand = { at: [0.14, -0.1, 0.42], elbow: [0.8, -0.6, 0] }, b: Hand = { at: [0.34, -0.3, -0.24], elbow: [0.8, 0.2, -0.6] };
  return front === "R" ? { R: f, L: b } : { L: f, R: b };
};
const SKIRT: Partial<Record<Side, Hand>> = { L: { at: [0.3, -0.28, 0.16], elbow: [1, 0, -0.3] }, R: { at: [0.3, -0.28, 0.16], elbow: [1, 0, -0.3] } };
const SWING: Recipe[] = [
  {
    name: "Charleston step", group: "Swing and show", set: { chT: 12, spT: 4, hipT: -6, hdT: -10, spP: 4, face: 1 }, hips: [0.03, 0.07, 0.06], feet: { L: { x: 0.07, z: 0.16, out: 32 }, R: { x: 0.08, z: -0.18, out: 34, heel: 26 } },
    hands: swingArms("R"), after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Charleston kick", group: "Swing and show", set: { chT: -12, spT: -4, hipP: -8, spP: 4, hdT: 10, face: 1 }, hips: [0.05, 0.06, 0.06], feet: { L: { x: 0.07, z: 0.16, out: 22 }, R: { x: 0.08, z: 0.66, up: 0.2, heel: 14, out: 10, knee: [0.2, 1, 0.6] } },
    hands: swingArms("L"), after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Charleston back", set: { chT: 12, spT: 4, hipT: -4, hdT: -10, spP: 8, face: 1 }, hips: [-0.02, 0.08, -0.08], feet: { L: { x: 0.07, z: 0.16, out: 26, heel: 10 }, R: { x: 0.08, z: -0.18, out: 32 } },
    hands: swingArms("R"), after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Charleston tap back", group: "Swing and show", set: { chT: -12, spT: -4, hipP: 14, spP: 12, hdP: -14, hdT: 10, face: 1 }, hips: [-0.04, 0.12, -0.1], feet: { R: { x: 0.08, z: -0.18, out: 24 }, L: { x: 0.08, z: -0.62, up: 0.1, heel: 66, out: 6, knee: [0.1, 0, 1] } },
    hands: swingArms("L"), after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Toes in", group: "Swing and show", set: { spP: 8, hdP: -6, face: 1 }, hips: [0, 0.1, -0.02], feet: { L: { x: 0.17, out: -26, heel: 12, knee: [-0.6, 0, 1] }, R: { x: 0.17, out: -26, heel: 12, knee: [-0.6, 0, 1] } },
    hands: { L: { at: [0.36, -0.28, 0.06], elbow: [0.6, 0.4, -0.8] }, R: { at: [0.36, -0.28, 0.06], elbow: [0.6, 0.4, -0.8] } }, after: { LHa: 1, RHa: 1, LWr: -62, RWr: -62 },
  },
  {
    name: "Toes out", set: { spP: 4, hdP: -4, face: 1 }, hips: [0, 0.05, -0.01], feet: { L: { x: 0.1, out: 42, heel: 6 }, R: { x: 0.1, out: 42, heel: 6 } },
    hands: { L: { at: [0.3, -0.34, 0.08], elbow: [0.6, 0.2, -0.8] }, R: { at: [0.3, -0.34, 0.08], elbow: [0.6, 0.2, -0.8] } }, after: { LHa: 1, RHa: 1, LWr: -62, RWr: -62 },
  },
  {
    name: "Knees together", set: { hipP: 34, spP: 18, hdP: -34, face: 4 }, hips: [0, 0.28, -0.14], feet: { L: { x: 0.2, out: -20, knee: [-0.9, 0, 1] }, R: { x: 0.2, out: -20, knee: [-0.9, 0, 1] } },
    hands: { L: { at: [0.06, -0.42, 0.18], elbow: [1, 0, 0] }, R: { at: [0.06, -0.42, 0.18], elbow: [1, 0, 0] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Crossed knees", group: "Swing and show", set: { hipP: 34, spP: 18, hdP: -34, face: 1 }, hips: [0, 0.28, -0.14], feet: { L: { x: 0.2, out: 34, knee: [0.9, 0, 1] }, R: { x: 0.2, out: 34, knee: [0.9, 0, 1] } },
    hands: { L: { at: [-0.15, -0.38, 0.24], elbow: [1, 0, 0.2] }, R: { at: [-0.15, -0.4, 0.17], elbow: [1, 0, 0.2] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Jazz hands", group: "Swing and show", set: { hdS: 6, chP: -4, face: 1 }, hips: [0, 0.08, 0], feet: { L: { x: 0.26, out: 34 }, R: { x: 0.26, out: 34 } },
    hands: { L: { at: [0.4, 0.04, 0.2], elbow: [0.4, -1, -0.2] }, R: { at: [0.4, 0.04, 0.2], elbow: [0.4, -1, -0.2] } }, after: { LHa: 1, RHa: 1, LFo: 50, RFo: 50, LWr: -30, RWr: -30 },
  },
  {
    name: "Knee hop", group: "Swing and show", set: { jump: 4, chP: -4, hdP: -4, face: 1 }, hips: [-0.03, 0.01, 0], feet: { R: { x: 0.05, out: 14 }, L: { x: 0.1, z: 0.14, up: 0.52, heel: 40, out: 10, knee: UP } }, hands: SKIRT, after: { LHa: 2, RHa: 2 },
  },
  { name: "Skirt hold", set: { chP: -4, hdP: -4, face: 1 }, hips: [0, 0.03, 0], feet: { L: { x: 0.06, out: 12 }, R: { x: 0.06, out: 12 } }, hands: SKIRT, after: { LHa: 2, RHa: 2 } },
  {
    name: "Can-can kick", group: "Swing and show", set: { jump: 3, hipP: -14, spP: 6, chP: 4, hdP: 2, face: 1, LLd: 88, LLr: 118, LLt: 4, LKn: 4, LAn: 44, RLr: 3, RLd: -60, RLt: 14, RKn: 4 }, hands: SKIRT, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Leg circle in", set: { chP: -2, face: 1 }, hips: [-0.03, 0.01, 0], feet: { R: { x: 0.05, out: 14 }, L: { x: -0.04, z: 0.26, up: 0.42, heel: 30, knee: [0.5, 0.8, 1] } },
    hands: { L: { at: [0.18, -0.3, 0.26], elbow: [1, 0.2, 0] }, R: { at: [0.44, 0.24, 0.08], elbow: [0.3, -1, 0] } }, after: { LHa: 2, RHa: 1 },
  },
  {
    name: "Leg circle out", group: "Swing and show", set: { chP: -2, face: 1 }, hips: [-0.03, 0.01, 0], feet: { R: { x: 0.05, out: 14 }, L: { x: 0.36, z: 0.26, up: 0.46, heel: 30, knee: [0.2, 0.8, 1] } },
    hands: { L: { at: [0.18, -0.3, 0.26], elbow: [1, 0.2, 0] }, R: { at: [0.44, 0.24, 0.08], elbow: [0.3, -1, 0] } }, after: { LHa: 2, RHa: 1 },
  },
  {
    name: "Splits", group: "Big moves", set: { turn: 55, hdT: -40, chP: -6, hdP: -8, face: 1, LLd: 90, LLr: 88, LLt: 0, LKn: 2, LAn: 40, RLd: -90, RLr: 86, RLt: 0, RKn: 4, RAn: 50 },
    hands: { L: { at: [0.44, 0.36, 0.04], elbow: [0, 0.4, -1] }, R: { at: [0.44, 0.36, 0.04], elbow: [0, 0.4, -1] } }, after: { LHa: 1, RHa: 1 },
  },
];

// ---- Waltz and cha-cha ----
/** The held arms of ballroom dancing: one hand out to the side, one round a partner's back. */
const HOLD: Partial<Record<Side, Hand>> = { L: { at: [0.46, 0.08, 0.2], elbow: [0.2, -1, -0.3] }, R: { at: [0.14, -0.1, 0.32], elbow: [1, -0.1, 0] } };
const box = (name: string, hips: V3, L: Foot, R: Foot, sway = 0): Recipe => ({
  name, set: { chP: -4, hdT: 22, hdS: 4, hdP: -4, spS: sway, face: 0 }, hips, feet: { L: { out: 8, ...L }, R: { out: 8, ...R } }, hands: HOLD, after: { LHa: 0, RHa: 0, RFo: -30 },
});
const cha = (name: string, hips: V3, tilt: number, L: Foot, R: Foot, group?: Group): Recipe => ({
  name, group, set: { hipS: tilt, spS: -tilt * 0.7, hipT: tilt * 0.7, chT: -tilt * 0.6, hdS: tilt * 0.3, face: 0 }, hips, feet: { L: { out: 16, ...L }, R: { out: 16, ...R } },
  hands: { L: { at: [0.3, -0.14, 0.24], elbow: [1, -0.3, -0.3] }, R: { at: [0.3, -0.14, 0.24], elbow: [1, -0.3, -0.3] } }, after: { LHa: 0, RHa: 0 },
});
const BALLROOM: Recipe[] = [
  { ...box("Ballroom hold", [0, 0.01, 0], { x: 0.07 }, { x: 0.07 }), group: "Ballroom and Latin" },
  box("Box 1", [0.03, 0.07, 0.26], { x: 0.08, z: 0.36 }, { x: 0.08, z: 0, heel: 34 }),
  box("Box 2", [-0.2, -0.02, 0.36], { x: 0.08, z: 0.36, heel: 30 }, { x: 0.4, z: 0.36, heel: 18 }, 5),
  box("Box 3", [-0.32, -0.05, 0.36], { x: -0.25, z: 0.36, heel: 34 }, { x: 0.4, z: 0.36, heel: 34 }, 7),
  box("Box 4", [-0.34, 0.07, 0.1], { x: -0.25, z: 0.36, heel: -14 }, { x: 0.4, z: 0 }),
  box("Box 5", [-0.1, -0.02, 0], { x: 0.08, z: 0, heel: 18 }, { x: 0.4, z: 0, heel: 30 }, -5),
  box("Box 6", [0, -0.05, 0], { x: 0.08, z: 0, heel: 34 }, { x: 0.08, z: 0, heel: 34 }, -7),
  {
    name: "Waltz sway", group: "Ballroom and Latin", set: { hipS: -6, spS: 14, chS: 8, hdS: 8, hdT: 26, face: 0 }, hips: [0.2, 0.05, 0], feet: { L: { x: 0.28, out: 18 }, R: { x: 0.2, out: 16, heel: 36 } },
    hands: { L: { at: [0.56, 0.16, 0.08], elbow: [0, -1, -0.3] }, R: { at: [0.5, -0.12, 0.08], elbow: [0, -1, -0.3] } }, after: { LHa: 0, RHa: 0, LWr: -14, RWr: -20 },
  },
  {
    name: "Graceful turn", group: "Ballroom and Latin", set: { turn: 360, chP: -4, hdP: -6, face: 0 }, hips: [0, -0.05, 0], feet: { L: { x: 0.06, out: 10, heel: 34 }, R: { x: 0.06, out: 10, heel: 34 } },
    hands: { L: { at: [0.1, 0.38, 0.12], elbow: [1, 0.1, 0] }, R: { at: [0.1, 0.38, 0.12], elbow: [1, 0.1, 0] } }, after: { LHa: 0, RHa: 0, LWr: 20, RWr: 20 },
  },
  {
    name: "Bow to partner", group: "Ballroom and Latin", set: { hipP: 20, spP: 12, hdP: 12, chT: 6, face: 0 }, hips: [-0.03, 0.05, -0.08], feet: { R: { x: 0.08, z: -0.1, out: 24 }, L: { x: 0.08, z: 0.14, out: 10, heel: -8 } },
    hands: { R: { at: [0.02, -0.18, 0.2], elbow: [1, -0.2, 0.1] }, L: { at: [0.46, -0.14, -0.02], elbow: [0, 0.2, -1] } }, after: { LHa: 1, RHa: 0 },
  },
  cha("Cha-cha rock", [0.05, 0.03, 0.2], -13, { x: 0.05, z: 0.3 }, { x: 0.1, z: 0, heel: 36 }, "Ballroom and Latin"),
  cha("Cha-cha back", [-0.06, 0.03, 0.02], 13, { x: 0.05, z: 0.3, heel: 10 }, { x: 0.1, z: 0 }),
  cha("Cha-cha side", [0.16, 0.04, 0], -13, { x: 0.32 }, { x: 0.1, heel: 24 }, "Ballroom and Latin"),
  cha("Cha-cha close", [0.2, 0.04, 0], 12, { x: 0.32, heel: 24 }, { x: -0.16 }),
  cha("Cha-cha far", [0.42, 0.04, 0], -14, { x: 0.54 }, { x: -0.16, heel: 26 }),
  cha("Cha-cha behind", [0.36, 0.03, -0.14], 13, { x: 0.54, z: 0.02, heel: 8 }, { x: -0.32, z: -0.28 }),
  cha("Cha-cha replace", [0.46, 0.03, 0], -13, { x: 0.54, z: 0.02 }, { x: -0.32, z: -0.28, heel: 40 }),
  cha("Cha-cha home side", [0.16, 0.04, 0], 13, { x: 0.54, heel: 24 }, { x: 0.02 }),
  cha("Cha-cha home close", [0.1, 0.04, 0], -12, { x: 0.2 }, { x: 0.02, heel: 24 }),
  cha("Cha-cha home", [-0.06, 0.04, 0], 14, { x: 0.2, heel: 26 }, { x: 0.18 }),
  {
    name: "Open out", group: "Ballroom and Latin", set: { hipT: 34, spT: 14, chT: 16, hdT: 10, hipS: -6, face: 1 }, hips: [0.12, 0.05, 0.02], feet: { L: { x: 0.12, z: -0.06, out: 70 }, R: { x: -0.32, z: 0.14, out: -62, knee: [-1, 0, 0.6] } },
    hands: { L: { at: [0.5, 0.1, -0.04], elbow: [0, -0.4, -1] }, R: { at: [0.5, 0.06, 0.16], elbow: [0.2, -1, 0] } }, after: { LHa: 1, RHa: 1 },
  },
];

// ---- Hip-hop, robot ----
const STREET: Recipe[] = [
  {
    name: "Running man, up", group: "Hip-hop and robot", set: { spP: 6, hdP: -4, face: 1 }, hips: [0.03, 0.03, 0], feet: { L: { x: 0.08, z: 0, out: 6 }, R: { x: 0.1, z: 0.2, up: 0.36, heel: 6, knee: UP } },
    hands: { L: { at: [0.24, 0.02, 0.24], elbow: [1, 0.1, -0.2] }, R: { at: [0.24, 0.02, 0.24], elbow: [1, 0.1, -0.2] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Running man, down", group: "Hip-hop and robot", set: { spP: 14, hdP: -10, face: 1 }, hips: [0, 0.13, 0.0], feet: { R: { x: 0.09, z: 0.2, out: 6 }, L: { x: 0.09, z: -0.32, out: 6, heel: 44 } },
    hands: { L: { at: [0.18, -0.22, 0.22], elbow: [1, 0.1, -0.4] }, R: { at: [0.18, -0.22, 0.22], elbow: [1, 0.1, -0.4] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Cabbage patch", group: "Hip-hop and robot", set: { spT: 14, chT: 16, spP: 8, hdT: -12, hipS: -9, face: 1 }, hips: [0.09, 0.09, 0], feet: { L: { x: 0.24, out: 22 }, R: { x: 0.24, out: 22, heel: 10 } },
    hands: { L: { at: [0.12, -0.08, 0.38], elbow: [0.8, -0.5, 0] }, R: { at: [-0.02, -0.08, 0.4], elbow: [0.8, -0.5, 0] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Cabbage patch, in", set: { spT: -10, chT: -12, spP: -4, hdT: 10, hipS: 9, face: 1 }, hips: [-0.09, 0.09, 0], feet: { L: { x: 0.24, out: 22, heel: 10 }, R: { x: 0.24, out: 22 } },
    hands: { L: { at: [0.0, -0.12, 0.18], elbow: [1, -0.2, 0] }, R: { at: [0.1, -0.12, 0.18], elbow: [1, -0.2, 0] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Rabbit hop", group: "Hip-hop and robot", set: { spP: -6, chP: -8, hdP: 4, hipP: -4, jump: 3, face: 1 }, hips: [0.04, 0.03, 0], feet: { L: { x: 0.08, z: 0.02, out: 12 }, R: { x: 0.24, z: -0.02, up: 0.24, heel: 30, out: 30, knee: [0.8, 0.4, 1] } },
    hands: { L: { at: [0.34, -0.1, 0.06], elbow: [1, 0.2, -0.3] }, R: { at: [0.34, -0.1, 0.06], elbow: [1, 0.2, -0.3] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Rabbit hop, back", set: { spP: 12, chP: 10, hdP: -6, face: 1 }, hips: [0, 0.1, -0.03], feet: { L: { x: 0.09, z: 0.1, out: 12 }, R: { x: -0.06, z: -0.24, out: 10, heel: 44 } },
    hands: { L: { at: [0.1, -0.12, 0.28], elbow: [1, 0, 0] }, R: { at: [0.1, -0.12, 0.28], elbow: [1, 0, 0] } }, after: { LHa: 2, RHa: 2 },
  },
  {
    name: "Moonwalk", group: "Hip-hop and robot", set: { turn: 90, spP: 5, hdT: -34, hdP: 4, face: 3 }, hips: [0, 0.06, 0.02], feet: { L: { x: 0.07, z: 0.14, out: 4 }, R: { x: 0.07, z: -0.12, out: 4, heel: 52 } },
    hands: { L: { at: [0.2, -0.38, -0.12], elbow: [0.4, 0, -1] }, R: { at: [0.2, -0.32, 0.22], elbow: [0.4, 0, -1] } }, after: { LHa: 0, RHa: 0 },
  },
  {
    name: "Moonwalk, other foot", set: { turn: 90, spP: 5, hdT: -34, hdP: 4, face: 3 }, hips: [0, 0.06, 0.02], feet: { R: { x: 0.07, z: 0.14, out: 4 }, L: { x: 0.07, z: -0.12, out: 4, heel: 52 } },
    hands: { R: { at: [0.2, -0.38, -0.12], elbow: [0.4, 0, -1] }, L: { at: [0.2, -0.32, 0.22], elbow: [0.4, 0, -1] } }, after: { LHa: 0, RHa: 0 },
  },
  {
    name: "Robot arms", group: "Hip-hop and robot", set: { hdT: 0, face: 3 }, hips: [0, 0.01, 0], feet: { L: { x: 0.13, out: 4 }, R: { x: 0.13, out: 4 } },
    hands: { L: { at: [0.42, 0.22, 0.02], elbow: [0.4, -1, 0] }, R: { at: [0.42, -0.24, 0.02], elbow: [0.4, 1, 0] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Robot side", group: "Hip-hop and robot", set: { spT: 20, chT: 24, hdT: 40, face: 3 }, hips: [0, 0.01, 0], feet: { L: { x: 0.13, out: 4 }, R: { x: 0.13, out: 4 } },
    hands: { L: { at: [0.18, -0.24, 0.22], elbow: [0.2, -1, -0.6] }, R: { at: [0.18, -0.24, 0.22], elbow: [0.2, -1, -0.6] } }, after: { LHa: 1, RHa: 1 },
  },
  {
    name: "Robot lean", group: "Hip-hop and robot", set: { hipP: 26, spP: 10, hdP: -4, spS: 6, face: 3 }, hips: [0, 0.02, -0.08], feet: { L: { x: 0.13, out: 4 }, R: { x: 0.13, out: 4 } },
    hands: { L: { at: [0.42, -0.24, 0.02], elbow: [0.4, 1, 0] }, R: { at: [0.42, -0.24, 0.02], elbow: [0.4, 1, 0] } }, after: { LHa: 0, RHa: 0 },
  },
  {
    name: "Robot swing", set: { hipP: 26, spP: 10, hdP: -4, hdS: 12, face: 3 }, hips: [0, 0.02, -0.08], feet: { L: { x: 0.13, out: 4 }, R: { x: 0.13, out: 4 } },
    hands: { L: { at: [0.56, -0.14, 0.02], elbow: [0.1, 1, 0] }, R: { at: [0.28, -0.22, 0.02], elbow: [0.6, 1, 0] } }, after: { LHa: 0, RHa: 0 },
  },
  {
    name: "B-boy stance", group: "Hip-hop and robot", set: { spS: -10, spP: -6, chT: 12, hdP: 10, hdS: 10, hdT: -8, face: 3 }, hips: [-0.08, 0.04, 0], feet: { L: { x: 0.28, z: 0.1, out: 40 }, R: { x: 0.14, out: 26 } },
    hands: { L: { at: [-0.09, -0.16, 0.2], elbow: [0.6, -0.8, 0.5] }, R: { at: [-0.1, -0.1, 0.24], elbow: [0.6, -0.8, 0.5] } }, after: { LFo: -30, RFo: -30 },
  },
];

export const MORE: Recipe[] = [...KPOP, ...EXTRA, ...DISCO, ...SWING, ...BALLROOM, ...STREET];
