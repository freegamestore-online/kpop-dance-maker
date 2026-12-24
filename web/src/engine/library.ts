import { type Dance, makeMove, type Move, type MoveStyle, newDance } from "../lib/dance";
import type { Look } from "../lib/looks";
import { mirrorPose, type Pose } from "../lib/pose";
import { presetPose } from "./presets";
import type { BodyType } from "./rig";

/**
 * Sequences and whole dances, written as steps separated by " / ". One step is a
 * move's name, its beats and how it arrives: s smooth, p snap, b bounce.
 * "<" in front swaps left and right, and "@-80" shifts the spot by centimetres.
 */
export interface Routine {
  name: string;
  note: string;
  group: string;
  bpm: number;
  track: number;
  crew: 1 | 3 | 5;
  steps: string;
}

const STEP = /^(<)?(.+?) (0\.5|1|2|4)([spb])(?:@(-?\d+))?$/;
const STYLE: Record<string, MoveStyle> = { s: "smooth", p: "snap", b: "bounce" };

export function readSteps(type: BodyType, steps: string): Move[] {
  return steps.split(" / ").map((raw) => {
    const m = STEP.exec(raw.trim());
    if (!m) throw new Error(`Cannot read the step "${raw}"`);
    const base = presetPose(type, m[2] as string);
    const pose: Pose = m[1] ? mirrorPose(base) : { ...base };
    pose.x += Number(m[5] ?? 0);
    return makeMove(pose, Number(m[3]), STYLE[m[4] as string]);
  });
}

/** The other way round: every step with left and right swapped. */
const flip = (steps: string) => steps.split(" / ").map((s) => {
  const f = s.startsWith("<") ? s.slice(1) : `<${s}`;
  return f.replace(/@(-?\d+)$/, (_, n: string) => `@${-Number(n)}`);
}).join(" / ");
const both = (steps: string) => `${steps} / ${flip(steps)}`;
const twice = (steps: string) => `${steps} / ${steps}`;
const join = (...parts: string[]) => parts.join(" / ");

// ---- Building blocks, each a whole number of counts ----
const S = {
  hearts: "Finger heart 1p / <Finger heart 1p / Cheek heart 1p / Big heart 1s",
  cute: "Flower face 1p / <Flower face 1p / Cat paws 1p / <Cat paws 1p / Hip pop 0.5p / <Hip pop 0.5p / Peace 1p / Blow a kiss 2s",
  roll: "Head back 1s / Chest pop 1s / Body roll 1s / Chest in 1s",
  pops: "Chest in 0.5p / Chest pop 0.5p / Chest in 0.5p / Chest pop 0.5p / Shoulders 1p / <Shoulders 1p",
  drop: "Power stance 1p / Point up 1p / Drop and point 2p",
  swagger: "Shoulder brush 1p / <Shoulder brush 1p / Finger guns 1p / <Finger guns 1p",
  frames: "Frame it 1p / <Frame it 1p / Behind the head 1s / Hair sweep 1s",
  wave: "Arm wave 1s / <Arm wave 1s / Wings 1s / Arms crossed high 1p",
  slide: "Side slide 1s / Step out 1p / <Side slide 1s / <Step out 1p",
  spinPose: "Spin 2s / Final pose 2p",
  jump: "Low bounce 1b / Star jump 1b / Low bounce 1b / Tuck jump 1b",

  point: "Point up 1p / Point down 1p / Point up 1p / Point down 1p",
  rollClap: "Roll arms 0.5s / <Roll arms 0.5s / Roll arms 0.5s / <Roll arms 0.5s / Clap 1p / Hip pop 1p",
  vine: "Vine 1 1b / Vine 2 1b / Vine 3 1b / Vine clap 1p / <Vine 1 1b@-80 / <Vine 2 1b@-80 / <Vine 3 1b@-80 / <Vine clap 1p@-80",
  pull: "Elbow pull 1p / <Elbow pull 1p / Elbow pull 0.5p / <Elbow pull 0.5p / Victory 1p",
  twist: "Twist 1b / <Twist 1b / Twist 1b / <Twist 1b",
  twistLow: "Twist 1b / <Twist 1b / Twist low 1b / <Twist low 1b / Twist low 1b / <Twist low 1b / Twist 1b / <Twist 1b",
  twistLeg: "Twist, leg up 1b / <Twist 1b / Twist, leg up 1b / <Twist 1b",
  swim: "Swim 1s / <Swim 1s / Swim 1s / <Swim 1s",
  monkey: "Monkey 1b / <Monkey 1b / Monkey 1b / <Monkey 1b",
  hitch: "Hitchhike 1p / Clap 1p / <Hitchhike 1p / Clap 1p",

  charleston: "Charleston kick 1b / Charleston back 1b / Charleston tap back 1b / Charleston step 1b",
  toes: "Toes out 0.5s / Toes in 0.5s / Toes out 0.5s / Toes in 0.5s",
  knees: "Knees together 0.5p / Crossed knees 0.5p / Knees together 0.5p / <Crossed knees 0.5p",
  cancan: "Knee hop 1b / Skirt hold 1b / Can-can kick 1b / Skirt hold 1b",
  legCircle: "Leg circle in 0.5s / Leg circle out 0.5s / Leg circle in 0.5s / Leg circle out 0.5s",

  box: "Box 1 1s / Box 2 1s / Box 3 1s / Box 4 1s / Box 5 1s / Box 6 1s",
  sway: "Waltz sway 2s / Ballroom hold 1s / <Waltz sway 2s / Ballroom hold 1s",
  waltzTurn: "Graceful turn 2s / Ballroom hold 1s / Bow to partner 2s / Ballroom hold 1s",
  cha: "Cha-cha home 1s / Cha-cha rock 1s / Cha-cha back 1s / Cha-cha side 0.5s / Cha-cha close 0.5s / Cha-cha far 1s / Cha-cha behind 1s / Cha-cha replace 1s / Cha-cha home side 0.5s / Cha-cha home close 0.5s",
  newYorker: "Cha-cha home 1s / Open out 1s / Cha-cha home 1s / Hip pop 0.5s / <Hip pop 0.5s",

  running: "Running man, up 0.5b / Running man, down 0.5b / <Running man, up 0.5b / <Running man, down 0.5b",
  cabbage: "Cabbage patch 0.5s / Cabbage patch, in 0.5s / Cabbage patch 0.5s / Cabbage patch, in 0.5s / <Cabbage patch 0.5s / <Cabbage patch, in 0.5s / <Cabbage patch 0.5s / <Cabbage patch, in 0.5s",
  rabbit: "Rabbit hop 0.5b / Rabbit hop, back 0.5b / <Rabbit hop 0.5b / <Rabbit hop, back 0.5b",
  moonwalk: "Moonwalk 1s@78 / Moonwalk, other foot 1s@52 / Moonwalk 1s@26 / Moonwalk, other foot 1s / Moonwalk 1s@-26 / Moonwalk, other foot 1s@-52 / Moonwalk 1s@-78",
  robot: "Robot arms 1p / <Robot arms 1p / Robot side 1p / <Robot side 1p",
  robotLean: "Robot lean 1p / Robot swing 0.5s / <Robot swing 0.5s / Robot swing 0.5s / <Robot swing 0.5s / Robot arms 1p",
};

export const SEQUENCES: Routine[] = [
  { name: "Heart to heart", note: "Four hearts in a row", group: "K-pop", bpm: 116, track: 0, crew: 1, steps: S.hearts },
  { name: "Cute combo", note: "Flower face, paws and a kiss", group: "K-pop", bpm: 116, track: 0, crew: 1, steps: S.cute },
  { name: "Body roll", note: "From the head down to the hips", group: "K-pop", bpm: 100, track: 1, crew: 1, steps: S.roll },
  { name: "Chest pops", note: "Sharp and small", group: "K-pop", bpm: 116, track: 1, crew: 1, steps: S.pops },
  { name: "Drop it", note: "Stand tall, then hit the floor", group: "K-pop", bpm: 130, track: 1, crew: 1, steps: S.drop },
  { name: "Swagger", note: "Brush it off, then point", group: "K-pop", bpm: 116, track: 2, crew: 1, steps: S.swagger },
  { name: "Frame and sweep", note: "Hands round the face", group: "K-pop", bpm: 116, track: 2, crew: 1, steps: S.frames },
  { name: "Wave and wings", note: "Smooth arms, sharp finish", group: "K-pop", bpm: 112, track: 0, crew: 1, steps: S.wave },
  { name: "Slide across", note: "Side to side with a step", group: "K-pop", bpm: 116, track: 1, crew: 1, steps: S.slide },
  { name: "Jump and jump", note: "Two big jumps", group: "K-pop", bpm: 120, track: 0, crew: 1, steps: S.jump },
  { name: "Spin and pose", note: "An ending for any dance", group: "K-pop", bpm: 116, track: 0, crew: 1, steps: S.spinPose },

  { name: "Disco point", note: "Finger to the sky, finger to the floor", group: "Disco and 60s", bpm: 120, track: 2, crew: 1, steps: both(S.point) },
  { name: "Roll and clap", note: "Rolling fists, then a clap", group: "Disco and 60s", bpm: 120, track: 2, crew: 1, steps: both(S.rollClap) },
  { name: "Grapevine", note: "Three steps and a clap, both ways", group: "Disco and 60s", bpm: 120, track: 2, crew: 1, steps: S.vine },
  { name: "Elbow pulls", note: "Pull, pull, arms up", group: "Disco and 60s", bpm: 120, track: 2, crew: 1, steps: S.pull },
  { name: "Twist down and up", note: "Swivel lower, then back up", group: "Disco and 60s", bpm: 152, track: 7, crew: 1, steps: S.twistLow },
  { name: "Go-go party", note: "The swim and the monkey", group: "Disco and 60s", bpm: 152, track: 7, crew: 1, steps: join(S.swim, S.monkey) },

  { name: "Charleston basic", note: "Kick front, step back, tap back, step", group: "Swing and show", bpm: 128, track: 4, crew: 1, steps: twice(S.charleston) },
  { name: "Bee's knees", note: "Hands cross over the knees", group: "Swing and show", bpm: 116, track: 4, crew: 1, steps: twice(S.knees) },
  { name: "High kicks", note: "Knee, down, kick, down", group: "Swing and show", bpm: 150, track: 8, crew: 1, steps: both(S.cancan) },

  { name: "Waltz box", note: "Six steps in a square, three to the bar", group: "Ballroom and Latin", bpm: 96, track: 5, crew: 1, steps: twice(S.box) },
  { name: "Waltz sway and turn", note: "Sway each way, turn and bow", group: "Ballroom and Latin", bpm: 96, track: 5, crew: 1, steps: join(S.sway, S.waltzTurn) },
  { name: "Cha-cha basic", note: "Rock, back, cha-cha-cha", group: "Ballroom and Latin", bpm: 112, track: 6, crew: 1, steps: S.cha },
  { name: "New Yorker", note: "Open out to each side", group: "Ballroom and Latin", bpm: 112, track: 6, crew: 1, steps: both(S.newYorker) },

  { name: "Running man", note: "Knee up, slide back", group: "Hip-hop and robot", bpm: 104, track: 9, crew: 1, steps: twice(S.running) },
  { name: "Cabbage patch", note: "Stir the pot, both ways", group: "Hip-hop and robot", bpm: 104, track: 9, crew: 1, steps: S.cabbage },
  { name: "Roger Rabbit", note: "Hop and cross behind", group: "Hip-hop and robot", bpm: 104, track: 9, crew: 1, steps: twice(S.rabbit) },
  { name: "Moonwalk glide", note: "Slide backwards across the stage", group: "Hip-hop and robot", bpm: 100, track: 9, crew: 1, steps: `${S.moonwalk} / B-boy stance 1p@-78` },
  { name: "Robot", note: "Hard stops and swinging arms", group: "Hip-hop and robot", bpm: 110, track: 9, crew: 1, steps: join(S.robot, S.robotLean) },
];

export const DANCES: Routine[] = [
  {
    name: "The Charleston", note: "1920s jazz clubs", group: "Famous dances", bpm: 128, track: 4, crew: 3,
    steps: join(twice(S.charleston), S.toes, S.toes, flip(twice(S.charleston)), S.knees, S.knees, "Jazz hands 1p / Spin 2s / Jazz hands 1p", S.charleston, "Clap 1p / Jazz hands 1p / Final pose 2p"),
  },
  {
    name: "The Waltz", note: "Ballroom, three beats to the bar", group: "Famous dances", bpm: 96, track: 5, crew: 1,
    steps: join("Bow to partner 2s / Ballroom hold 1s", twice(S.box), S.sway, S.waltzTurn, S.box, "Waltz sway 2s / Ballroom hold 1s"),
  },
  {
    name: "Disco Fever", note: "1970s dance floor", group: "Famous dances", bpm: 120, track: 2, crew: 5,
    steps: join(both(S.point), S.vine, both(S.rollClap), S.pull, "Spin 2s / Point up 2p"),
  },
  {
    name: "The Twist", note: "1960s craze", group: "Famous dances", bpm: 152, track: 7, crew: 3,
    steps: join(S.twist, S.twistLow, both(S.twistLeg), S.swim, S.hitch, S.monkey, S.twistLow, "Clap 1p / Clap 1p / Victory 2p"),
  },
  {
    name: "The Cha-cha", note: "Cuban ballroom, 1950s", group: "Famous dances", bpm: 112, track: 6, crew: 1,
    steps: join(twice(S.cha), both(S.newYorker), S.cha, "Cha-cha home 1s / Spin 2s / Open out 1p"),
  },
  {
    name: "The Can-can", note: "Paris cabaret, high kicks", group: "Famous dances", bpm: 150, track: 8, crew: 5,
    steps: join(both(S.cancan), S.legCircle, S.legCircle, flip(S.legCircle), flip(S.legCircle), both(S.cancan), "Skirt hold 1b / Spin 2s / Star jump 1b / Splits 4p"),
  },
  {
    name: "Old-school hip-hop", note: "1980s and 90s party steps", group: "Famous dances", bpm: 104, track: 9, crew: 3,
    steps: join(twice(S.running), S.cabbage, twice(S.rabbit), S.moonwalk, "B-boy stance 1p@-78 / Low bounce 1b / Shoulders 1p / <Shoulders 1p / B-boy stance 1p"),
  },
  {
    name: "The Robot", note: "Street dance classic, 1970s", group: "Famous dances", bpm: 110, track: 9, crew: 3,
    steps: join(S.robot, S.robotLean, flip(S.robot), "Moonwalk 1s@26 / Moonwalk, other foot 1s / Moonwalk 1s@-26 / Robot side 1p@-26", S.robotLean, "Robot lean 2p / Robot arms 2p"),
  },

  {
    name: "Candy Parade", note: "Cute and bright", group: "K-pop style", bpm: 118, track: 0, crew: 5,
    steps: join("Wave hello 2p", S.hearts, S.cute, S.wave, S.jump, both("Hip pop 0.5p / <Hip pop 0.5p / Flower face 1p"), "Clap 1p / Clap 1p", S.spinPose),
  },
  {
    name: "Shadow Crew", note: "Dark and powerful", group: "K-pop style", bpm: 140, track: 1, crew: 5,
    steps: join("Power stance 2p", S.pops, both("Punch 1p / Cool cross 1p"), S.roll, S.drop, "Lunge 1p / <Lunge 1p / Kick 1b / <Kick 1b", S.swagger, "Hero landing 2p / Arms crossed high 1p / Drop and point 1p / Power stance 2p"),
  },
  {
    name: "Neon Rooftop", note: "Smooth and cool", group: "K-pop style", bpm: 114, track: 2, crew: 3,
    steps: join("Look back 2s", S.frames, S.slide, both("Behind the head 1s / Hair sweep 1s"), S.swagger, "Body roll 1s / Shh 1p", S.point, S.wave, S.spinPose),
  },
  {
    name: "Practice Room", note: "A bit of everything", group: "K-pop style", bpm: 116, track: 0, crew: 3,
    steps: "Ready 1s / Hip pop 1p / <Hip pop 1p / Hip pop 0.5p / <Hip pop 0.5p / Point up 1p / Point down 1p / <Point up 1p / <Point down 1p / Arm wave 1s / <Arm wave 1s / Spin 2s / Low bounce 1b / Knee up 1b / Low bounce 1b / <Knee up 1b / Side slide 1s / <Side slide 1s / Star jump 1b / Cool cross 1p / Finger heart 2p / Final pose 2p",
  },
];

/** A routine as a dance of its own, ready to play or to copy. */
export function routineDance(r: Routine, type: BodyType, look?: Look): Dance {
  const d = newDance(type, r.name);
  return { ...d, look: look ? { ...look } : d.look, bpm: r.bpm, track: r.track, crew: r.crew, moves: readSteps(type, r.steps) };
}
