import type { PoseKey, Side } from "./pose";

export type JointId =
  | "body" | "hips" | "waist" | "chest" | "head"
  | `${Side}shoulder` | `${Side}elbow` | `${Side}hand` | `${Side}leg` | `${Side}knee` | `${Side}foot`;

/** `low` is worked out from the legs: how far the hips have dropped, in centimetres. */
export type SliderKey = PoseKey | "low";

export interface SliderDef {
  key: SliderKey;
  label: string;
  /** What each end of the slider does. */
  ends: [string, string];
}

export interface Joint {
  id: JointId;
  label: string;
  bone: string;
  sliders: SliderDef[];
  picker?: "face" | "hand";
}

const side = (s: Side): Joint[] => {
  const n = s === "L" ? "Left" : "Right";
  const k = (x: string) => `${s}${x}` as PoseKey;
  return [
    { id: `${s}shoulder`, label: `${n} shoulder`, bone: `arm${s}`, sliders: [
      { key: k("Ar"), label: "Raise arm", ends: ["down", "up"] },
      { key: k("Ad"), label: "Swing arm", ends: ["behind", "front"] },
      { key: k("At"), label: "Twist arm", ends: ["in", "out"] },
      { key: k("Sh"), label: "Shrug", ends: ["down", "up"] },
    ] },
    { id: `${s}elbow`, label: `${n} elbow`, bone: `fore${s}`, sliders: [
      { key: k("El"), label: "Bend", ends: ["straight", "bent"] },
      { key: k("Fo"), label: "Turn palm", ends: ["in", "out"] },
    ] },
    { id: `${s}hand`, label: `${n} hand`, bone: `hand${s}`, picker: "hand", sliders: [
      { key: k("Wr"), label: "Bend wrist", ends: ["back", "in"] },
      { key: k("Ws"), label: "Tilt wrist", ends: ["one way", "other"] },
    ] },
    { id: `${s}leg`, label: `${n} hip joint`, bone: `thigh${s}`, sliders: [
      { key: k("Lr"), label: "Lift leg", ends: ["down", "up"] },
      { key: k("Ld"), label: "Swing leg", ends: ["behind", "front"] },
      { key: k("Lt"), label: "Turn out", ends: ["in", "out"] },
    ] },
    { id: `${s}knee`, label: `${n} knee`, bone: `shin${s}`, sliders: [{ key: k("Kn"), label: "Bend", ends: ["straight", "bent"] }] },
    { id: `${s}foot`, label: `${n} foot`, bone: `foot${s}`, sliders: [
      { key: k("An"), label: "Point toes", ends: ["up", "down"] },
      { key: k("Fs"), label: "Roll", ends: ["in", "out"] },
    ] },
  ];
};

export const JOINTS: Joint[] = [
  { id: "head", label: "Head", bone: "head", picker: "face", sliders: [
    { key: "hdT", label: "Turn", ends: ["right", "left"] },
    { key: "hdP", label: "Nod", ends: ["up", "down"] },
    { key: "hdS", label: "Tilt", ends: ["right", "left"] },
  ] },
  { id: "chest", label: "Chest", bone: "chest", sliders: [
    { key: "chP", label: "Bend", ends: ["back", "forward"] },
    { key: "chS", label: "Lean", ends: ["right", "left"] },
    { key: "chT", label: "Twist", ends: ["right", "left"] },
  ] },
  { id: "waist", label: "Waist", bone: "spine", sliders: [
    { key: "spP", label: "Bend", ends: ["back", "forward"] },
    { key: "spS", label: "Lean", ends: ["right", "left"] },
    { key: "spT", label: "Twist", ends: ["right", "left"] },
  ] },
  { id: "hips", label: "Hips", bone: "hips", sliders: [
    { key: "low", label: "Drop low", ends: ["tall", "low"] },
    { key: "hipS", label: "Hip pop", ends: ["left up", "right up"] },
    { key: "hipT", label: "Twist", ends: ["right", "left"] },
    { key: "hipP", label: "Tip", ends: ["back", "forward"] },
  ] },
  { id: "body", label: "Whole body", bone: "root", sliders: [
    { key: "turn", label: "Turn or spin", ends: ["right", "left"] },
    { key: "jump", label: "Jump", ends: ["floor", "high"] },
    { key: "x", label: "Step sideways", ends: ["right", "left"] },
    { key: "z", label: "Step", ends: ["back", "forward"] },
  ] },
  ...side("L"),
  ...side("R"),
];

export const jointById = (id: JointId): Joint => JOINTS.find((j) => j.id === id) ?? (JOINTS[0] as Joint);
