import type { PoseKey, Side } from "./pose";

export type JointId =
  | "body" | "hips" | "waist" | "chest" | "neck" | "head"
  | `${Side}shoulder` | `${Side}elbow` | `${Side}hand` | `${Side}fingers` | `${Side}leg` | `${Side}knee` | `${Side}foot`;

/** `low` is worked out from the legs: how far the hips have dropped, in centimetres. */
export type SliderKey = PoseKey | "low";

export interface SliderDef {
  key: SliderKey;
  label: string;
  /** What each end of the slider does. */
  ends: [string, string];
  /** The colour of the ring on stage that does the same. */
  ring?: "bend" | "side" | "twist";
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
      { key: k("Ar"), label: "Raise", ends: ["down", "up"], ring: "side" },
      { key: k("Ad"), label: "Swing", ends: ["behind", "front"], ring: "bend" },
      { key: k("At"), label: "Twist", ends: ["in", "out"], ring: "twist" },
      { key: k("Sh"), label: "Shrug", ends: ["down", "up"] },
      { key: k("Sf"), label: "Push", ends: ["back", "forward"] },
    ] },
    { id: `${s}elbow`, label: `${n} elbow`, bone: `fore${s}`, sliders: [
      { key: k("El"), label: "Bend", ends: ["straight", "bent"], ring: "bend" },
      { key: k("Fo"), label: "Turn palm", ends: ["in", "out"], ring: "twist" },
    ] },
    { id: `${s}hand`, label: `${n} hand`, bone: `hand${s}`, picker: "hand", sliders: [
      { key: k("Wr"), label: "Bend wrist", ends: ["back", "in"], ring: "bend" },
      { key: k("Ws"), label: "Tilt wrist", ends: ["thumb side", "little finger side"], ring: "side" },
      { key: k("Fo"), label: "Turn palm", ends: ["in", "out"], ring: "twist" },
    ] },
    { id: `${s}fingers`, label: `${n} fingers`, bone: `hand${s}`, sliders: [
      { key: k("Th"), label: "Thumb", ends: ["out", "in"] },
      { key: k("Fi"), label: "Index", ends: ["straight", "curled"] },
      { key: k("Fm"), label: "Middle", ends: ["straight", "curled"] },
      { key: k("Fr"), label: "Others", ends: ["straight", "curled"] },
      { key: k("Fz"), label: "Spread", ends: ["together", "apart"] },
    ] },
    { id: `${s}leg`, label: `${n} hip joint`, bone: `thigh${s}`, sliders: [
      { key: k("Lr"), label: "Lift leg", ends: ["down", "up"], ring: "side" },
      { key: k("Ld"), label: "Swing leg", ends: ["behind", "front"], ring: "bend" },
      { key: k("Lt"), label: "Turn out", ends: ["in", "out"], ring: "twist" },
    ] },
    { id: `${s}knee`, label: `${n} knee`, bone: `shin${s}`, sliders: [
      { key: k("Kn"), label: "Bend", ends: ["straight", "bent"], ring: "bend" },
      { key: k("Lt"), label: "Turn leg", ends: ["in", "out"], ring: "twist" },
    ] },
    { id: `${s}foot`, label: `${n} foot`, bone: `foot${s}`, sliders: [
      { key: k("An"), label: "Point", ends: ["up", "down"], ring: "bend" },
      { key: k("Fs"), label: "Roll", ends: ["in", "out"], ring: "side" },
      { key: k("Ft"), label: "Turn", ends: ["in", "out"], ring: "twist" },
      { key: k("To"), label: "Toes", ends: ["curled", "up"] },
    ] },
  ];
};

const RIGHT_LEFT: [string, string] = ["right", "left"];
const trunk = (k: "hip" | "sp" | "ch" | "nk" | "hd", bend: string, lean: string, twist: string): SliderDef[] => [
  { key: `${k}T`, label: twist, ends: RIGHT_LEFT, ring: "twist" },
  { key: `${k}P`, label: bend, ends: ["back", "forward"], ring: "bend" },
  { key: `${k}S`, label: lean, ends: RIGHT_LEFT, ring: "side" },
];

export const JOINTS: Joint[] = [
  { id: "head", label: "Head", bone: "head", picker: "face", sliders: trunk("hd", "Nod", "Tilt", "Turn") },
  { id: "neck", label: "Neck", bone: "neck", sliders: trunk("nk", "Bend", "Lean", "Twist") },
  { id: "chest", label: "Chest", bone: "chest", sliders: trunk("ch", "Bend", "Lean", "Twist") },
  { id: "waist", label: "Waist", bone: "spine", sliders: trunk("sp", "Bend", "Lean", "Twist") },
  { id: "hips", label: "Hips", bone: "hips", sliders: [{ key: "low", label: "Drop low", ends: ["tall", "low"] }, ...trunk("hip", "Tip", "Hip pop", "Twist")] },
  { id: "body", label: "Whole body", bone: "root", sliders: [
    { key: "turn", label: "Turn", ends: RIGHT_LEFT, ring: "twist" },
    { key: "tipP", label: "Tip over", ends: ["back", "forward"], ring: "bend" },
    { key: "tipS", label: "Tip side", ends: RIGHT_LEFT, ring: "side" },
    { key: "x", label: "Across", ends: RIGHT_LEFT },
    { key: "z", label: "Forward", ends: ["back", "forward"] },
    { key: "jump", label: "Jump", ends: ["floor", "high"] },
  ] },
  ...side("L"),
  ...side("R"),
];

export const jointById = (id: JointId): Joint => JOINTS.find((j) => j.id === id) ?? (JOINTS[0] as Joint);
