import {
  CanvasTexture, Color, DirectionalLight, HemisphereLight, MathUtils, PCFSoftShadowMap, PerspectiveCamera, Plane, Raycaster, Scene, Sprite, SpriteMaterial, Vector2, Vector3,
  WebGLRenderer, WebGLRenderTarget,
} from "three";
import type { Dance } from "../lib/dance";
import { type Joint, type JointId, JOINTS, type SliderKey } from "../lib/joints";
import { DEFAULT_LOOK, HAIRS, type Look } from "../lib/looks";
import { clampKey, FINGER_KEYS, legKeys, type Pose, type PoseKey, REST, roundPose, type Side } from "../lib/pose";
import { Dancer } from "./dancer";
import { aimHand, keepLocks, kept, type Pins, pinsOf, reachArm, reachLeg } from "./hold";
import type { Music } from "./music";
import { presetPose } from "./presets";
import { type Blend, type BodyType, fingerCurl, setFinger } from "./rig";
import { RingView } from "./ringView";
import { Motion } from "./motion";
import { blendPoses, copyBlend, cueAt, groove, PoseCache, totalBeats } from "./sampler";
import { Stage } from "./stage";
import { type RingName, rings, twistOf } from "./turn";

export type Mode = "pick" | "edit" | "play";
export type View = "front" | "side" | "back";

export interface StudioEvents {
  /** The dragged pose. `done` is true when the finger lifts. */
  pose(p: Pose, done: boolean): void;
  select(j: JointId): void;
  pick(type: BodyType): void;
  /** The joints that are locked now. */
  locks(ids: JointId[]): void;
  /** A short word of help. */
  note(text: string): void;
  /** Sent when the move being danced changes. -1 while counting in. */
  cue(index: number, count: number): void;
  ended(): void;
}

const FORMATION: Record<number, [number, number][]> = {
  1: [[0, 0]],
  3: [[0, 0.3], [-0.98, -0.42], [0.98, -0.42]],
  5: [[0, 0.45], [-0.92, -0.05], [0.92, -0.05], [-1.72, -0.75], [1.72, -0.75]],
};
const FOV = 26;
const lookKey = (t: BodyType, l: Look) => `${t}${l.skin}${l.hair}${l.outfit}`;
const crewLook = (l: Look, i: number): Look => ({ ...l, hair: i === 0 ? l.hair : (l.hair + i * 2) % HAIRS.length });

function dot(fill: string, ring: string): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    g.beginPath();
    g.arc(32, 32, 24, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = 7;
    g.strokeStyle = ring;
    g.stroke();
  }
  return new CanvasTexture(c);
}

/** Same shape for every lock: a blue square with a padlock. */
function padlock(ring: string): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (g) {
    g.beginPath();
    g.roundRect(6, 6, 52, 52, 12);
    g.fillStyle = "#1668e3";
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = ring;
    g.stroke();
    g.strokeStyle = g.fillStyle = "#ffffff";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(32, 28, 8, Math.PI, 0);
    g.stroke();
    g.beginPath();
    g.roundRect(19, 28, 26, 19, 4);
    g.fill();
  }
  return new CanvasTexture(c);
}

/** A finger or the mouse holding something. */
interface Grab {
  id: number;
  joint: JointId | null;
  x0: number; y0: number; x: number; y: number;
  moved: boolean;
  /** A locked joint: it can be unlocked with a long press, but not moved. */
  stuck: boolean;
  plane: Plane; off: Vector3; at: Vector3;
  start: Pose;
  ring?: { name: RingName; turn: (deg: number) => Pose; mid: { x: number; y: number }; round: number; along: { x: number; y: number }; last: number; deg: number };
}

/** With two fingers down: posing two joints, turning one, moving the camera, or not clear yet. */
type Gesture = "pose" | "ask" | "twist" | "camera";

/** Joints nearer the middle of the body move first, so hands and feet end up under their fingers. */
const ORDER = ["body", "hips", "leg", "waist", "chest", "neck", "head", "shoulder", "elbow", "knee", "hand", "foot", "fingers"];
const rank = (j: JointId | null) => ORDER.findIndex((n) => (j ?? "").endsWith(n));
const wrapDeg = (d: number) => MathUtils.euclideanModulo(d + 180, 360) - 180;

interface Member { dancer: Dancer; key: string; cache: PoseCache; motion: Motion }

/** Owns the canvas: both dancers, the joint handles, the cameras and the show. */
export class Studio {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.05, 60);
  private readonly stage: Stage;
  private readonly crew: Member[] = [];
  private readonly pair: Partial<Record<BodyType, Member>> = {};
  private mode: Mode = "pick";
  private dance: Dance | null = null;

  // Editing
  private pose: Pose = REST;
  private from: Blend | null = null;
  private to: Blend | null = null;
  private mixT = 1;
  private joint: JointId = "Rhand";
  private readonly handles = new Map<JointId, Sprite>();
  private readonly dots: Record<"idle" | "on" | "lock" | "lockOn", CanvasTexture>;
  private readonly rings = new RingView();
  private hover: RingName | null = null;
  private readonly locks = new Set<JointId>();
  private pins: Pins = {};
  /** The pose that `pins` belong to. Any other pose came from elsewhere, so they are taken again. */
  private pinned: Pose | null = null;

  // Camera
  private yaw = 0;
  private pitch = 6;
  private zoom = 1;
  private yawGoal: number | null = null;
  private readonly aim = new Vector3(0, 0.9, 0);
  private autoCam = true;
  private touched = false;

  // Pointers
  private readonly fingers = new Map<number, { x: number; y: number }>();
  private readonly grabs = new Map<number, Grab>();
  private gesture: Gesture = "pose";
  private twist = { angle: 0, spread: 0, x: 0, y: 0, sign: 0 };
  private dirty = false;
  private press = 0;
  private pinch = 0;

  // Playing
  private loop = true;
  private lastCue = -9;
  private pausedAt: number | null = null;
  private finished = false;

  private w = 1;
  private h = 1;
  private raf = 0;
  private last = 0;
  private awake = 0;
  private idleBeat = 0;
  private slow = 0;
  private lost = false;
  private covered = false;
  private skipped = 0;
  private readonly watch: ResizeObserver;

  // Thumbnails
  private readonly thumbs = new Map<string, string>();
  private readonly jobs: { key: string; type: BodyType; look: Look; pose: Pose; done: ((url: string) => void)[] }[] = [];
  private booth: { scene: Scene; cam: PerspectiveCamera; target: WebGLRenderTarget; dancer: Partial<Record<BodyType, { d: Dancer; key: string }>> } | null = null;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly host: HTMLElement, private readonly music: Music, private readonly on: StudioEvents) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.stage = new Stage(this.scene);
    this.scene.background = this.stage.background;
    this.dots = { idle: dot("rgba(255,255,255,0.92)", "#7a2fd6"), on: dot("#ff3d8f", "#ffffff"), lock: padlock("#ffffff"), lockOn: padlock("#ff3d8f") };
    this.scene.add(this.rings.group);
    for (const j of JOINTS) {
      const s = new Sprite(new SpriteMaterial({ map: this.dots.idle, depthTest: false, transparent: true }));
      s.renderOrder = 10;
      s.visible = false;
      this.handles.set(j.id, s);
      this.scene.add(s);
    }
    canvas.addEventListener("pointerdown", this.down);
    canvas.addEventListener("pointermove", this.move);
    canvas.addEventListener("pointerup", this.up);
    canvas.addEventListener("pointercancel", this.up);
    canvas.addEventListener("wheel", this.wheel, { passive: false });
    canvas.addEventListener("contextmenu", this.noMenu);
    canvas.addEventListener("webglcontextlost", this.gone);
    canvas.addEventListener("webglcontextrestored", this.back);
    this.watch = new ResizeObserver(() => this.resize());
    this.watch.observe(host);
    this.resize();
    this.setupPair();
    this.raf = requestAnimationFrame(this.frame);
  }

  // ---- What the page asks for ----

  setDark(d: boolean): void {
    this.stage.setDark(d);
    this.wake();
  }

  setMode(mode: Mode): void {
    if (this.mode === mode) return;
    const was = this.mode;
    this.mode = mode;
    this.touched = false;
    this.letGo();
    if (mode === "pick") {
      this.unlockAll();
      this.setupPair();
      this.yaw = 0; this.pitch = 6; this.zoom = 1;
    } else {
      for (const t of ["f", "m"] as const) {
        const m = this.pair[t];
        if (m) { this.scene.remove(m.dancer.group); m.dancer.dispose(); delete this.pair[t]; }
      }
    }
    this.stage.go(mode === "play" ? "show" : "studio", was === "pick");
    this.arrange();
    if (mode === "edit") {
      this.yaw = 0; this.pitch = 6; this.zoom = 1;
      this.setPose(this.pose, true);
    }
    this.lastCue = -9;
    this.wake();
  }

  setDance(d: Dance): void {
    this.dance = d;
    this.arrange();
    this.wake();
  }

  /** Show a pose in the editor, gliding over from the one on screen. */
  setPose(p: Pose, now = false): void {
    this.pose = p;
    const lead = this.crew[0];
    if (!lead || this.mode !== "edit") return;
    const next = lead.dancer.rig.prepare(p);
    if (now || !this.to) {
      this.from = this.to = next;
      this.mixT = 1;
    } else {
      this.from = this.mixT >= 1 ? this.to : blendPoses(this.from ?? this.to, this.to, this.ease(), copyBlend(this.to));
      this.to = next;
      this.mixT = 0;
    }
    this.wake();
  }

  setJoint(j: JointId): void {
    this.joint = j;
    this.wake();
  }

  setView(v: View): void {
    this.yawGoal = v === "front" ? 0 : v === "side" ? 90 : 180;
    this.pitch = 6;
    this.wake();
  }

  setAutoCamera(on: boolean): void {
    this.autoCam = on;
    this.touched = false;
    if (!on) { this.yaw = 0; this.pitch = 5; this.zoom = 1; }
  }

  cover(on: boolean): void {
    this.covered = on;
    this.wake();
  }

  setLoop(on: boolean): void {
    this.loop = on;
  }

  /** Slider value for a joint, including the worked-out "drop low" and finger curls. */
  read(p: Pose, key: SliderKey): number {
    if (key === "low") return this.crew[0]?.dancer.rig.lowOf(p) ?? 0;
    const finger = FINGER_KEYS.findIndex((k) => key.slice(1) === k);
    return finger < 0 ? p[key] : fingerCurl(p, key[0] as Side, finger);
  }

  /** Move one slider. Hips and "drop low" keep the feet where they are, and locked joints stay. */
  slide(p: Pose, key: SliderKey, v: number, joint: JointId): Pose {
    const rig = this.crew[0]?.dancer.rig;
    if (!rig) return key === "low" ? p : { ...p, [key]: clampKey(key, v) };
    const from = this.read(p, key);
    const make = (t: number): Pose => {
      const to = from + (v - from) * t;
      const finger = FINGER_KEYS.findIndex((k) => key.slice(1) === k);
      if (key === "low") return rig.setLow(p, to);
      if (finger >= 0) return setFinger(p, key[0] as Side, finger, to);
      if (key === "hipP" || key === "hipS" || key === "hipT") return rig.tiltHips(p, key, to);
      return { ...p, [key]: clampKey(key as PoseKey, to) };
    };
    const next = this.attempt(p, joint, make);
    if (!next) return p;
    this.pinned = next;
    return next;
  }

  // ---- Locks ----

  toggleLock(id: JointId): void {
    const rig = this.crew[0]?.dancer.rig;
    if (!rig) return;
    if (!this.locks.delete(id)) this.locks.add(id);
    this.pins = pinsOf(rig, this.pose, this.locks, this.pinned === this.pose ? this.pins : {});
    this.pinned = this.pose;
    this.on.locks([...this.locks]);
    this.wake();
  }
  unlockAll(): void {
    if (!this.locks.size) return;
    this.locks.clear();
    this.pins = {};
    this.on.locks([]);
    this.wake();
  }

  /** Make a change, put the locked joints back, and go less far when that can't be done. */
  private attempt(from: Pose, joint: JointId, make: (t: number) => Pose | null): Pose | null {
    const rig = (this.crew[0] as Member).dancer.rig;
    if (!this.locks.size) return make(1);
    if (this.pinned !== from) { this.pins = pinsOf(rig, from, this.locks); this.pinned = from; }
    for (const t of [1, 0.5, 0.2]) {
      const raw = make(t);
      if (!raw) return null;
      const next = keepLocks(rig, from, raw, joint, this.locks, this.pins);
      if (kept(rig, next, joint, this.pins)) return next;
    }
    return null;
  }

  play(fromBeat = 0, countIn = 4): void {
    const d = this.dance;
    if (!d) return;
    this.finished = false;
    this.pausedAt = null;
    this.lastCue = -9;
    this.music.start(d.bpm, d.track, fromBeat, countIn);
    this.wake();
  }
  pause(): void {
    if (this.pausedAt !== null || !this.music.isPlaying) return;
    this.pausedAt = this.music.beat();
    this.music.stop();
  }
  resume(): void {
    if (this.pausedAt === null) return;
    const at = Math.max(0, this.pausedAt);
    this.play(at, 0);
  }
  get paused(): boolean {
    return this.pausedAt !== null;
  }
  stop(): void {
    this.pausedAt = null;
    this.music.stop();
  }
  party(): void {
    this.stage.party();
  }

  video(fps = 30): MediaStream | null {
    const c = this.canvas as HTMLCanvasElement & { captureStream?: (f: number) => MediaStream };
    return c.captureStream ? c.captureStream(fps) : null;
  }

  thumb(type: BodyType, look: Look, pose: Pose): string | Promise<string> {
    const key = lookKey(type, look) + JSON.stringify(roundPose({ ...pose, x: 0, z: 0 }));
    const hit = this.thumbs.get(key);
    if (hit) return hit;
    return new Promise((done) => {
      const waiting = this.jobs.find((j) => j.key === key);
      if (waiting) waiting.done.push(done);
      else this.jobs.push({ key, type, look, pose, done: [done] });
    });
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.watch.disconnect();
    const c = this.canvas;
    c.removeEventListener("pointerdown", this.down);
    c.removeEventListener("pointermove", this.move);
    c.removeEventListener("pointerup", this.up);
    c.removeEventListener("pointercancel", this.up);
    c.removeEventListener("wheel", this.wheel);
    c.removeEventListener("contextmenu", this.noMenu);
    clearTimeout(this.press);
    c.removeEventListener("webglcontextlost", this.gone);
    c.removeEventListener("webglcontextrestored", this.back);
    for (const m of [...this.crew, ...Object.values(this.pair)]) m.dancer.dispose();
    for (const b of Object.values(this.booth?.dancer ?? {})) b.d.dispose();
    this.booth?.target.dispose();
    this.stage.dispose();
    for (const t of Object.values(this.dots)) t.dispose();
    this.rings.dispose();
    this.renderer.dispose();
  }

  // ---- Who is on stage ----

  private member(type: BodyType, look: Look): Member {
    const dancer = new Dancer(type, look);
    this.scene.add(dancer.group);
    const cache = new PoseCache(dancer.rig);
    return { dancer, key: lookKey(type, look), cache, motion: new Motion(cache) };
  }

  private setupPair(): void {
    for (const t of ["f", "m"] as const) {
      if (this.pair[t]) continue;
      const m = (this.pair[t] = this.member(t, DEFAULT_LOOK[t]));
      this.stand(m, t === "f" ? -0.56 : 0.5, 0);
    }
  }

  private arrange(): void {
    const d = this.dance;
    const want = !d || this.mode === "pick" ? 0 : this.mode === "play" ? d.crew : 1;
    while (this.crew.length > want) {
      const m = this.crew.pop() as Member;
      this.scene.remove(m.dancer.group);
      m.dancer.dispose();
    }
    if (!d) return;
    for (let i = 0; i < want; i++) {
      const look = crewLook(d.look, i);
      const key = lookKey(d.dancer, look);
      const have = this.crew[i];
      if (have && have.dancer.type !== d.dancer) {
        this.scene.remove(have.dancer.group);
        have.dancer.dispose();
        this.crew[i] = this.member(d.dancer, look);
        if (i === 0) { this.to = this.from = null; this.pinned = null; }
      } else if (!have) this.crew[i] = this.member(d.dancer, look);
      else if (have.key !== key) {
        have.dancer.setLook(look);
        have.key = key;
      }
      const [x, z] = (this.mode === "play" ? FORMATION[d.crew] : FORMATION[1])?.[i] ?? [0, 0];
      this.stand(this.crew[i] as Member, x, z);
    }
  }

  /** Give a dancer a spot. Remembered poses hold foot positions on the floor, so they start again. */
  private stand(m: Member, x: number, z: number): void {
    const g = m.dancer.group;
    if (g.position.x === x && g.position.z === z) return;
    g.position.set(x, 0, z);
    g.updateMatrixWorld(true);
    m.cache = new PoseCache(m.dancer.rig);
    m.motion = new Motion(m.cache);
    m.dancer.settle();
    if (m === this.crew[0]) this.to = this.from = null;
  }

  // ---- Frame ----

  private wake(): void {
    this.awake = performance.now() + 700;
  }
  private gone = (e: Event) => { e.preventDefault(); this.lost = true; };
  private back = () => { this.lost = false; this.wake(); };

  private resize(): void {
    const r = this.host.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.wake();
    if (this.last) this.draw(0);
  }

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    if (this.lost || document.hidden) return;
    if (this.covered && this.mode !== "play") { this.hurry(now); return; }
    const busy = this.mode !== "edit" || now < this.awake || this.fingers.size > 0;
    if (!busy && now - this.last < 110) {
      this.develop();
      return;
    }
    const dt = Math.min(0.1, (now - this.last) / 1000 || 0.016);
    this.last = now;
    this.draw(dt);
    if (this.mode !== "play") this.develop();
    else {
      this.tune(dt);
      // A picture now and then, so the strip under a show fills in without a hitch.
      if (++this.skipped >= 6) { this.skipped = 0; this.develop(); }
    }
  };

  /** While a sheet covers the stage, the time goes to its pictures instead. */
  private hurry(now: number): void {
    const end = performance.now() + 10;
    while (this.jobs.length && performance.now() < end) this.develop();
    if (now - this.last > 250) { this.last = now; this.draw(0.016); }
  }

  /** Give up sharpness before smoothness on slower phones. */
  private tune(dt: number): void {
    this.slow = this.slow * 0.96 + dt * 0.04;
    if (this.slow > 0.034 && this.renderer.getPixelRatio() > 1) {
      this.renderer.setPixelRatio(Math.max(1, this.renderer.getPixelRatio() - 0.5));
      this.renderer.setSize(this.w, this.h, false);
      this.slow = 0.016;
    } else if (this.slow > 0.045 && this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.enabled = false;
      this.renderer.shadowMap.needsUpdate = true;
      this.slow = 0.016;
    }
  }

  private ease(): number {
    const t = MathUtils.clamp(this.mixT, 0, 1);
    return t * t * (3 - 2 * t);
  }

  private draw(dt: number): void {
    let beat = 0;
    if (this.mode === "pick") beat = this.drawPair(dt);
    else if (this.mode === "edit") this.drawEdit(dt);
    else beat = this.drawShow(dt);
    this.stage.update(beat, dt, this.music.isPlaying);
    this.aimCamera(beat, dt);
    this.placeHandles();
    this.renderer.render(this.scene, this.camera);
  }

  private drawPair(dt: number): number {
    this.idleBeat += dt * 1.75;
    const names = ["Ready", "Hip pop", "Ready", "Peace", "Finger heart", "Ready", "Wings", "Cool cross"];
    const step = Math.floor(this.idleBeat / 2);
    const t = MathUtils.clamp(((this.idleBeat / 2) % 1) * 3.2, 0, 1);
    for (const type of ["f", "m"] as const) {
      const m = this.pair[type];
      if (!m) continue;
      const off = type === "f" ? 0 : 3;
      const at = (n: number) => {
        const name = names[(n + off) % names.length] as string;
        return m.cache.get(this.stock(type, name));
      };
      const f = blendPoses(at(step + names.length - 1), at(step + names.length), t * t * (3 - 2 * t), copyBlend(at(0)));
      groove(f, this.idleBeat, 0.8);
      const name = names[(step + off) % names.length];
      m.dancer.show(f, name === "Peace" ? 2 : name === "Finger heart" ? 1 : 0, dt);
    }
    return this.idleBeat;
  }
  private readonly stockPoses = new Map<string, Pose>();
  private stock(type: BodyType, name: string): Pose {
    const k = type + name;
    let p = this.stockPoses.get(k);
    if (!p) this.stockPoses.set(k, (p = presetPose(type, name)));
    return p;
  }

  private drawEdit(dt: number): void {
    const lead = this.crew[0];
    if (!lead) return;
    if (!this.to) this.setPose(this.pose, true);
    if (!this.to || !this.from) return;
    if (this.mixT < 1) {
      this.mixT = Math.min(1, this.mixT + dt / 0.28);
      this.wake();
    }
    const f = this.mixT >= 1 ? this.to : blendPoses(this.from, this.to, this.ease(), copyBlend(this.to));
    lead.dancer.show(f, this.pose.face, dt, this.mixT < 1);
  }

  private drawShow(dt: number): number {
    const d = this.dance;
    if (!d) return 0;
    const total = totalBeats(d.moves);
    let beat = this.pausedAt ?? (this.music.isPlaying ? this.music.beat() : this.finished ? total : 0);
    if (!this.loop && beat >= total && this.music.isPlaying) {
      this.music.stop();
      this.finished = true;
      this.stage.party();
      this.on.ended();
      beat = total;
    }
    const counting = beat < 0;
    const cue = cueAt(d.moves, Math.max(0, beat), this.loop && !counting);
    const tag = counting ? -1 : cue.current;
    const count = counting ? Math.min(4, Math.floor(beat + 4) + 1) : 0;
    const sent = counting ? -10 - count : tag;
    if (sent !== this.lastCue) {
      this.lastCue = sent;
      this.on.cue(tag, count);
    }
    if (!d.moves.length) return beat;
    const alive = this.music.isPlaying ? 1 : 0;
    this.crew.forEach((m) => {
      const f = m.motion.at(d.moves, Math.max(0, beat), this.loop && !counting, d.bpm, alive);
      m.dancer.show(f.body, f.face, dt);
    });
    return beat;
  }

  // ---- Camera ----

  /** How wide the pose is on screen, so stretched arms stay in the picture. */
  private span(): number {
    const lead = this.crew[0];
    if (!lead) return 1.5;
    const side = new Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
    const mid = this.pose.x / 100 * side.x + this.pose.z / 100 * side.z;
    let far = 0;
    for (const n of ["handL", "handR", "footL", "footR"]) far = Math.max(far, Math.abs(lead.dancer.rig.world(n).dot(side) - mid));
    return Math.max(1.5, far * 2 + 0.42);
  }
  private reach = 1.5;

  private fit(wide: number, tall: number): number {
    const half = Math.tan((FOV / 2) * MathUtils.DEG2RAD);
    return Math.max(tall / 2 / half, wide / 2 / (half * this.camera.aspect));
  }

  private aimCamera(beat: number, dt: number): void {
    const goal = new Vector3(0, 0.92, 0);
    let dist: number, yaw = this.yaw, pitch = this.pitch;
    // Room for the title above the pair, and for the buttons below them on a tall screen.
    const top = this.mode === "pick" ? 58 : 0, foot = this.mode === "pick" && this.camera.aspect < 1 ? 70 : this.mode === "pick" ? 6 : 0;
    this.camera.setViewOffset(this.w, this.h, 0, (foot - top) / 2, this.w, this.h);
    if (this.mode === "pick") {
      dist = this.fit(2.2, (1.95 * this.h) / Math.max(80, this.h - top - foot));
      goal.y = 0.9;
    } else if (this.mode === "edit") {
      if (!this.holding()) this.reach += (this.span() - this.reach) * (dt === 0 ? 1 : Math.min(1, dt * 6));
      dist = this.fit(this.reach, 2.25) * this.zoom;
      const lead = this.crew[0];
      goal.x = this.pose.x / 100;
      goal.z = this.pose.z / 100;
      goal.y = 0.96;
      if (this.zoom < 0.85 && lead) goal.lerp(this.spot(this.joint), MathUtils.clamp((0.85 - this.zoom) * 2.6, 0, 0.9));
      if (this.holding()) goal.copy(this.aim);
      if (this.yawGoal !== null) {
        const left = MathUtils.euclideanModulo(this.yawGoal - this.yaw + 180, 360) - 180;
        if (Math.abs(left) < 0.6) { this.yaw = this.yawGoal; this.yawGoal = null; }
        else this.yaw += left * Math.min(1, dt * 9);
        this.wake();
        yaw = this.yaw;
      }
    } else {
      const crew = this.dance?.crew ?? 1;
      const wide = crew === 1 ? 1.9 : crew === 3 ? 3.1 : 4.6;
      const narrow = this.camera.aspect < 0.9;
      dist = this.fit(narrow ? wide * 0.94 : wide, 2.45);
      const lead = this.crew[0]?.dancer.rig.root.position;
      // Steps are half the dance, so the picture travels with the dancer and keeps the feet in it.
      goal.set((lead?.x ?? 0) * 0.82, 0.96, (lead?.z ?? 0) * 0.88);
      if (this.autoCam && !this.touched) {
        // A new shot every eight beats, always moving a little.
        const shot = Math.floor(Math.max(0, beat) / 8) % 5;
        const k = (Math.max(0, beat) % 8) / 8;
        if (shot === 0) { yaw = -6 + 12 * k; pitch = 5; dist *= 1.05 - 0.08 * k; }
        else if (shot === 1) { yaw = 34 - 20 * k; pitch = 3; dist *= 0.95; }
        else if (shot === 2) { yaw = 0; pitch = 2; dist *= 0.92 - 0.07 * k; }
        else if (shot === 3) { yaw = -34 + 24 * k; pitch = 4; dist *= 0.96; }
        else { yaw = 10 - 20 * k; pitch = 16 - 9 * k; dist *= 1.08; }
      } else dist *= this.zoom;
    }
    const jump = this.mode === "play" && this.autoCam;
    this.aim.lerp(goal, jump ? 1 - Math.exp(-dt * 10) : dt === 0 ? 1 : 1 - Math.exp(-dt * 9));
    if (this.aim.distanceToSquared(goal) > 1e-5) this.wake2();
    const y = yaw * MathUtils.DEG2RAD, p = pitch * MathUtils.DEG2RAD;
    this.camera.position.set(this.aim.x + dist * Math.sin(y) * Math.cos(p), Math.max(0.12, this.aim.y + dist * Math.sin(p)), this.aim.z + dist * Math.cos(y) * Math.cos(p));
    this.camera.lookAt(this.aim);
    this.camera.updateMatrixWorld();
  }
  private wake2(): void {
    this.awake = Math.max(this.awake, performance.now() + 60);
  }

  // ---- Joint handles ----

  private spot(id: JointId): Vector3 {
    const lead = this.crew[0];
    if (!lead) return new Vector3(0, 1, 0);
    const j = JOINTS.find((x) => x.id === id) as Joint;
    const bone = lead.dancer.rig.b(j.bone);
    const v = new Vector3();
    if (id === "head") v.set(0, 0.34, 0);
    else if (id === "chest") v.set(0, 0.1, 0);
    else if (id === "hips") v.set(0, -0.01, 0);
    else if (id === "body") v.set(0, 0.01, 0.3);
    else if (id === "neck") v.set(0, 0.03, 0);
    else if (id.endsWith("hand")) v.set(0, -0.055, 0);
    else if (id.endsWith("fingers")) v.set(0, -0.15, 0);
    else if (id.endsWith("leg")) v.set(id[0] === "L" ? 0.055 : -0.055, -0.07, 0);
    else if (id.endsWith("foot")) v.set(0, -0.02, 0.05);
    return v.applyMatrix4(bone.matrixWorld);
  }

  /** Finger dots only show when they are wanted, or they would crowd the hands. */
  private showsDot(id: JointId): boolean {
    return !id.endsWith("fingers") || this.zoom < 0.7 || (this.joint[0] === id[0] && /(hand|fingers)$/.test(this.joint));
  }
  private pixels(px: number, at: Vector3): number {
    return (px / this.h) * 2 * at.distanceTo(this.camera.position) * Math.tan((FOV / 2) * MathUtils.DEG2RAD);
  }

  private placeHandles(): void {
    const show = this.mode === "edit" && this.crew.length > 0;
    const small = this.h < 260 ? 0.85 : 1;
    for (const [id, s] of this.handles) {
      s.visible = show && this.showsDot(id);
      if (!s.visible) continue;
      s.position.copy(this.spot(id));
      const on = id === this.joint, locked = this.locks.has(id);
      s.material.map = this.dots[locked ? (on ? "lockOn" : "lock") : on ? "on" : "idle"];
      s.material.opacity = on || locked ? 1 : 0.82;
      s.scale.setScalar(this.pixels((on ? 25 : id === "body" || locked ? 20 : 15) * small, s.position));
    }
    const held = [...this.grabs.values()].filter((g) => g.joint);
    const turning = held.find((g) => g.ring)?.ring?.name ?? null;
    if (!show || this.locks.has(this.joint) || (!turning && held.some((g) => g.moved)) || this.gesture === "twist") { this.rings.hide(); return; }
    const rig = (this.crew[0] as Member).dancer.rig;
    const mid = this.joint === "head" ? new Vector3(0, 0.12, 0).applyMatrix4(rig.b("head").matrixWorld) : this.spot(this.joint);
    const all = rings(rig, this.pose, this.joint);
    this.rings.show(turning ? all.filter((r) => r.name === turning) : all, mid, this.pixels(Math.min(50, this.h * 0.15), mid), this.camera, turning ?? this.hover);
  }

  private screen(v: Vector3): { x: number; y: number } {
    const p = v.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h };
  }

  /** For tests and help: where a joint's handle is, in canvas pixels. */
  where(id: JointId): { x: number; y: number } {
    return this.screen(this.spot(id));
  }

  private nearest(x: number, y: number, within = 30): JointId | null {
    let best: JointId | null = null, bestD = within;
    for (const j of JOINTS) {
      if (!this.showsDot(j.id)) continue;
      const p = this.spot(j.id);
      const s = this.screen(p);
      let d = Math.hypot(s.x - x, s.y - y);
      if (d > within) continue;
      // Where handles overlap, prefer the one in front, and the one already chosen.
      d += (p.distanceTo(this.camera.position) - this.camera.position.distanceTo(this.aim)) * 12;
      if (j.id === this.joint) d -= 5;
      if (d < bestD) { bestD = d; best = j.id; }
    }
    return best;
  }

  // ---- Pointers ----

  private point(e: { clientX: number; clientY: number }): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * this.w, y: ((e.clientY - r.top) / r.height) * this.h };
  }
  private ray(x: number, y: number): Raycaster {
    const r = new Raycaster();
    r.setFromCamera(new Vector2((x / this.w) * 2 - 1, 1 - (y / this.h) * 2), this.camera);
    return r;
  }

  private readonly noMenu = (e: Event) => e.preventDefault();
  private holding(): boolean {
    for (const g of this.grabs.values()) if (g.joint) return true;
    return false;
  }

  private down = (e: PointerEvent) => {
    if (e.button > 0) return;
    const p = this.point(e);
    this.fingers.set(e.pointerId, p);
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* the pointer already left */ }
    this.wake();
    clearTimeout(this.press);
    if (this.fingers.size > 2) return;
    if (this.fingers.size === 2) { this.second(e.pointerId, p); return; }
    this.gesture = "pose";
    this.grabs.clear();
    if (this.mode === "edit" && this.mixT < 1 && this.to) {
      // Finish the glide at once, so a quick finger still catches a joint.
      this.mixT = 1;
      this.drawEdit(0);
      this.placeHandles();
    }
    // A dot under the finger wins, then a ring, then a dot close by.
    let joint: JointId | null = null, ring: { name: RingName; at: Vector3 } | null = null;
    if (this.mode === "edit") {
      joint = this.nearest(p.x, p.y, 16);
      if (!joint) ring = this.rings.hit(p.x, p.y, e.pointerType === "mouse" ? 9 : 14, this.camera, (v) => this.screen(v));
      if (!joint && !ring) joint = this.nearest(p.x, p.y);
    }
    if (ring) { this.grabRing(e.pointerId, p, ring); return; }
    this.grabs.set(e.pointerId, this.take(e.pointerId, joint, p));
    if (!joint) return;
    if (joint !== this.joint) {
      this.joint = joint;
      this.on.select(joint);
    }
    const id = joint;
    this.press = window.setTimeout(() => {
      const g = this.grabs.get(e.pointerId);
      if (!g || g.moved || this.fingers.size !== 1) return;
      this.grabs.clear();
      this.toggleLock(id);
      navigator.vibrate?.(18);
      const name = (JOINTS.find((j) => j.id === id) as Joint).label;
      this.on.note(this.locks.has(id) ? `${name} locked` : `${name} unlocked`);
    }, 480);
  };

  private take(id: number, joint: JointId | null, p: { x: number; y: number }): Grab {
    const at = joint ? this.grabSpot(joint) : new Vector3();
    const plane = new Plane();
    if (joint === "body") plane.set(new Vector3(0, 1, 0), 0);
    else plane.setFromNormalAndCoplanarPoint(this.camera.getWorldDirection(new Vector3()), at);
    const hit = this.ray(p.x, p.y).ray.intersectPlane(plane, new Vector3());
    return { id, joint, x0: p.x, y0: p.y, x: p.x, y: p.y, moved: false, stuck: !!joint && this.locks.has(joint), plane, off: hit ? at.clone().sub(hit) : new Vector3(), start: this.pose, at };
  }

  private grabRing(id: number, p: { x: number; y: number }, hit: { name: RingName; at: Vector3 }): void {
    const rig = (this.crew[0] as Member).dancer.rig;
    const mid = this.rings.center.clone();
    rig.prepare(this.pose);
    const ring = rings(rig, this.pose, this.joint).find((r) => r.name === hit.name);
    if (!ring) return;
    const facing = ring.axis.dot(this.camera.position.clone().sub(mid).normalize());
    const c = this.screen(mid);
    // How far a point on the ring moves on screen for one radian of turning. The ends of a ring
    // seen edge on hardly move, so there the drag counts as one along its near side.
    const eye = this.camera.position.clone().sub(mid).normalize();
    let touch = hit.at.clone().sub(mid);
    if (Math.abs(touch.dot(eye)) < touch.length() * 0.5) touch = eye.projectOnPlane(ring.axis).setLength(touch.length());
    const spot = mid.clone().add(touch);
    const s0 = this.screen(spot), s1 = this.screen(spot.clone().addScaledVector(ring.axis.clone().cross(touch), 0.05));
    const along = { x: (s1.x - s0.x) / 0.05, y: (s1.y - s0.y) / 0.05 };
    this.grabs.set(id, {
      ...this.take(id, this.joint, p),
      ring: { name: hit.name, turn: ring.turn, mid: c, round: Math.abs(facing) > 0.45 ? Math.sign(facing) : 0, along, last: Math.atan2(p.y - c.y, p.x - c.x) * MathUtils.RAD2DEG, deg: 0 },
    });
  }

  /** A second finger: on another dot it poses that joint too, elsewhere it turns the first joint or moves the camera. */
  private second(id: number, p: { x: number; y: number }): void {
    const first = [...this.grabs.values()][0];
    if (first?.ring) return;
    if (this.mode === "edit" && first?.joint && !first.stuck) {
      const other = this.nearest(p.x, p.y, 20);
      if (other && other !== first.joint && !this.locks.has(other)) {
        this.grabs.set(id, this.take(id, other, p));
        return;
      }
      const [a, b] = [...this.fingers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      this.gesture = first.moved ? "twist" : "ask";
      this.twist = { angle: this.slant(), spread: this.spread(), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, sign: 0 };
      return;
    }
    this.letGo();
    this.gesture = "camera";
    this.pinch = this.spread();
  }

  /** The point that a drag really moves, which for a hand is the wrist. */
  private grabSpot(id: JointId): Vector3 {
    const rig = (this.crew[0] as Member).dancer.rig;
    if (id === "body") return new Vector3(this.pose.x / 100, 0, this.pose.z / 100);
    if (id === "chest") return rig.world("neck");
    if (id === "waist") return rig.world("chest");
    if (id === "head" || id === "neck" || id.endsWith("fingers")) return this.spot(id);
    return rig.world((JOINTS.find((j) => j.id === id) as Joint).bone);
  }

  private move = (e: PointerEvent) => {
    const old = this.fingers.get(e.pointerId);
    const p = this.point(e);
    if (!old) {
      if (e.pointerType === "mouse" && this.mode === "edit") this.look(p);
      return;
    }
    this.fingers.set(e.pointerId, p);
    this.wake();
    if (this.gesture === "camera") {
      if (this.fingers.size !== 2) return;
      const s = this.spread();
      if (this.pinch > 0 && s > 0) this.zoomBy(this.pinch / s);
      this.pinch = s;
      this.turn((p.x - old.x) / 2, (p.y - old.y) / 2);
      return;
    }
    if (this.gesture === "ask" || this.gesture === "twist") { this.turning(); return; }
    const g = this.grabs.get(e.pointerId);
    if (!g) return;
    if (!g.moved && Math.hypot(p.x - g.x0, p.y - g.y0) < 5) return;
    clearTimeout(this.press);
    if (g.stuck) {
      if (!g.moved) this.on.note("That joint is locked. Hold its dot to unlock it");
      g.moved = true;
      return;
    }
    g.moved = true;
    if (!g.joint) {
      if (this.mode !== "pick") this.turn(p.x - old.x, p.y - old.y);
      return;
    }
    if (g.ring) this.spin(g, p);
    else this.follow(g, p);
  };

  /** Mouse over the rings: show what a press would do. */
  private look(p: { x: number; y: number }): void {
    const dot = this.nearest(p.x, p.y, 16);
    const hot = dot ? null : this.rings.hit(p.x, p.y, 9, this.camera, (v) => this.screen(v))?.name ?? null;
    this.canvas.style.cursor = hot || dot || this.nearest(p.x, p.y) ? "grab" : "";
    if (hot !== this.hover) { this.hover = hot; this.wake(); }
  }

  private changed(next: Pose): void {
    this.dirty = true;
    this.pinned = next;
    this.pose = next;
    this.setPose(next, true);
    this.on.pose(next, false);
  }

  /** Move every held joint to its finger, from the middle of the body outwards. */
  private follow(moving: Grab, to: { x: number; y: number }): void {
    let p = this.pose;
    const held = [...this.grabs.values()].filter((g) => g.joint && !g.ring && !g.stuck).sort((a, b) => rank(a.joint) - rank(b.joint));
    for (const g of held) {
      const x = g === moving ? to.x : g.x, y = g === moving ? to.y : g.y;
      const next = this.attempt(p, g.joint as JointId, (t) => this.drag(g, p, g.x + (x - g.x) * t, g.y + (y - g.y) * t, held));
      if (next) { p = next; this.pinned = next; }
    }
    moving.x = to.x;
    moving.y = to.y;
    if (p !== this.pose) this.changed(p);
  }

  private spin(g: Grab, p: { x: number; y: number }): void {
    const r = g.ring as NonNullable<Grab["ring"]>;
    if (r.round) {
      const a = Math.atan2(p.y - r.mid.y, p.x - r.mid.x) * MathUtils.RAD2DEG;
      r.deg -= wrapDeg(a - r.last) * r.round;
      r.last = a;
    } else {
      const len = Math.max(400, r.along.x ** 2 + r.along.y ** 2);
      r.deg = (((p.x - g.x0) * r.along.x + (p.y - g.y0) * r.along.y) / len) * MathUtils.RAD2DEG;
    }
    const next = this.attempt(this.pose, g.joint as JointId, (t) => (t === 1 ? r.turn(r.deg) : null));
    if (next) this.changed(next);
  }

  /** Two fingers with one on a joint: turning them twists it, spreading them zooms. */
  private turning(): void {
    const [a, b] = [...this.fingers.values()];
    const g = [...this.grabs.values()][0];
    if (!a || !b || !g?.joint) return;
    const w = this.twist, angle = this.slant(), by = wrapDeg(angle - w.angle);
    if (this.gesture === "ask") {
      const wide = Math.abs(this.spread() - w.spread), far = Math.hypot((a.x + b.x) / 2 - w.x, (a.y + b.y) / 2 - w.y);
      if (Math.abs(by) > 8) this.gesture = "twist";
      else if (wide > 14 || far > 18) {
        this.letGo();
        this.gesture = "camera";
        this.pinch = this.spread();
      } else return;
      if (this.gesture !== "twist") return;
    }
    w.angle = angle;
    this.twistBy(g, by);
  }
  /** Degrees are clockwise on screen. */
  private twistBy(g: Grab, deg: number): void {
    const rig = (this.crew[0] as Member).dancer.rig;
    const id = g.joint as JointId;
    const held = id.endsWith("elbow") && this.locks.has(`${id[0]}shoulder` as JointId);
    rig.prepare(this.pose);
    const ring = held ? rings(rig, this.pose, id).find((r) => r.name === "twist") : twistOf(rig, this.pose, id);
    if (!ring) return;
    if (!this.twist.sign) {
      const facing = ring.axis.dot(this.camera.position.clone().sub(this.spot(id)).normalize());
      this.twist.sign = facing < -0.12 ? 1 : -1;
    }
    const next = this.attempt(this.pose, id, (t) => ring.turn(this.twist.sign * deg * t));
    if (next) this.changed(next);
  }

  private up = (e: PointerEvent) => {
    if (!this.fingers.delete(e.pointerId)) return;
    this.wake();
    clearTimeout(this.press);
    const g = this.grabs.get(e.pointerId);
    this.grabs.delete(e.pointerId);
    this.twist.sign = 0;
    if (!this.fingers.size && g && !g.moved && !g.joint && this.mode === "pick" && e.type === "pointerup") this.on.pick(g.x0 < this.w / 2 ? "f" : "m");
    if (!this.holding()) { this.letGo(); return; }
    // One finger is left on a joint: it carries on from where it is now.
    this.gesture = "pose";
    for (const [id, left] of this.grabs) {
      const at = this.fingers.get(id);
      if (at && !left.ring) this.grabs.set(id, { ...this.take(id, left.joint, at), moved: left.moved });
    }
  };

  /** Nothing is held any more: the pose is finished. */
  private letGo(): void {
    clearTimeout(this.press);
    this.grabs.clear();
    if (!this.dirty) return;
    this.dirty = false;
    this.pose = roundPose(this.pose);
    this.pinned = this.pose;
    this.on.pose(this.pose, true);
  }

  private wheel = (e: WheelEvent) => {
    e.preventDefault();
    if (this.mode === "pick") return;
    const by = MathUtils.clamp(e.deltaY, -120, 120);
    const g = [...this.grabs.values()].find((x) => x.joint && !x.ring && !x.stuck);
    if (g) {
      clearTimeout(this.press);
      g.moved = true;
      this.twistBy(g, by * 0.12);
      g.start = this.pose;
      g.x0 = g.x; g.y0 = g.y;
      if (g.joint) g.at = this.grabSpot(g.joint);
      return;
    }
    this.zoomBy(Math.exp(by * 0.0016));
  };

  private slant(): number {
    const [a, b] = [...this.fingers.values()];
    return a && b ? Math.atan2(b.y - a.y, b.x - a.x) * MathUtils.RAD2DEG : 0;
  }
  private spread(): number {
    const [a, b] = [...this.fingers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }
  private zoomBy(k: number): void {
    this.touched = true;
    this.zoom = MathUtils.clamp(this.zoom * k, 0.35, 1.35);
    this.wake();
  }
  private turn(dx: number, dy: number): void {
    this.touched = true;
    this.yawGoal = null;
    this.yaw -= dx * 0.5;
    this.pitch = MathUtils.clamp(this.pitch + dy * 0.3, -2, 75);
    this.wake();
  }

  private drag(g: Grab, p: Pose, x: number, y: number, held: Grab[]): Pose | null {
    const rig = (this.crew[0] as Member).dancer.rig;
    const id = g.joint as JointId;
    const facing = Math.cos((this.yaw - g.start.turn) * MathUtils.DEG2RAD) >= 0 ? 1 : -1;
    // Turn the face towards the finger.
    if (id === "head") return { ...p, hdT: clampKey("hdT", g.start.hdT + facing * (x - g.x0) * 0.7), hdP: clampKey("hdP", g.start.hdP + (y - g.y0) * 0.6) };
    if (id === "neck") return { ...p, nkS: clampKey("nkS", g.start.nkS + facing * (x - g.x0) * 0.5), nkP: clampKey("nkP", g.start.nkP + facing * (y - g.y0) * 0.5) };
    const point = (o: Grab, ox: number, oy: number) => this.ray(ox, oy).ray.intersectPlane(o.plane, new Vector3())?.add(o.off);
    const want = point(g, x, y);
    if (!want) return null;
    if (id === "body") return { ...p, x: clampKey("x", want.x * 100), z: clampKey("z", want.z * 100) };
    if (id === "hips" || id.endsWith("leg")) {
      // The legs are worked out from where the drag began. Everything else is as it is now.
      const base = { ...p, x: g.start.x, z: g.start.z };
      for (const k of [...legKeys("L"), ...legKeys("R")]) base[k] = g.start[k];
      return rig.shiftHips(base, want.sub(g.at));
    }
    if (id === "waist") return rig.aimTorso(p, "spine", want);
    if (id === "chest") return rig.aimTorso(p, "chest", want);
    const s = id[0] as Side;
    const part = id.slice(1);
    /** With the elbow or knee held as well, the limb bends towards that finger. */
    const pole = (mid: string, root: string) => {
      const o = held.find((h) => h.joint === `${s}${mid}`);
      const to = o && point(o, o.x, o.y);
      if (!to) return undefined;
      rig.prepare(p);
      return to.sub(rig.world(`${root}${s}`).lerp(want, 0.5));
    };
    if (part === "fingers") return aimHand(rig, p, s, want);
    if (part === "hand") return reachArm(rig, p, s, want, this.locks, pole("elbow", "arm"));
    if (part === "elbow") return rig.aimLimb(p, "arm", s, want);
    if (part === "shoulder") {
      // Up and down shrugs. Sideways in a side view pushes the shoulder forward or back.
      rig.prepare(p);
      const push = want.clone().sub(g.at).dot(new Vector3(0, 0, 1).applyQuaternion(rig.worldQ("chest")));
      return { ...p, [`${s}Sh`]: clampKey(`${s}Sh`, g.start[`${s}Sh`] + (want.y - g.at.y) * 260), [`${s}Sf`]: clampKey(`${s}Sf`, g.start[`${s}Sf`] + push * 260) };
    }
    if (part === "knee") return rig.aimLimb(p, "thigh", s, want);
    want.y = Math.max(want.y, rig.body.ankle * 0.9);
    return reachLeg(rig, p, s, want, this.locks, pole("knee", "thigh"));
  }

  // ---- Little pictures of each move ----

  private develop(): void {
    const job = this.jobs.shift();
    if (!job) return;
    const W = 132, H = 168;
    if (!this.booth) {
      const scene = new Scene();
      scene.add(new HemisphereLight("#ffffff", "#cdb4ff", 1.45));
      const sun = new DirectionalLight("#fff4e6", 1.85);
      sun.position.set(1.5, 3, 3);
      scene.add(sun);
      this.booth = { scene, cam: new PerspectiveCamera(FOV, W / H, 0.05, 30), target: new WebGLRenderTarget(W, H, { samples: 4 }), dancer: {} };
    }
    const b = this.booth;
    const key = lookKey(job.type, job.look);
    let who = b.dancer[job.type];
    if (!who) {
      who = b.dancer[job.type] = { d: new Dancer(job.type, job.look), key };
      b.scene.add(who.d.group);
    } else if (who.key !== key) {
      who.d.setLook(job.look);
      who.key = key;
    }
    for (const t of ["f", "m"] as const) {
      const o = b.dancer[t];
      if (o) o.d.group.visible = t === job.type;
    }
    const f = who.d.rig.prepare({ ...job.pose, x: 0, z: 0 });
    who.d.show(f, job.pose.face, 0, false);
    who.d.settle();
    b.cam.position.set(1.15, 1.25, 4.75);
    b.cam.lookAt(0, 0.93, 0);
    const r = this.renderer;
    const alpha = r.getClearAlpha();
    const color = r.getClearColor(new Color());
    const shadows = r.shadowMap.enabled;
    r.shadowMap.enabled = false;
    r.setRenderTarget(b.target);
    r.setClearColor("#000000", 0);
    r.clear();
    r.render(b.scene, b.cam);
    const px = new Uint8Array(W * H * 4);
    r.readRenderTargetPixels(b.target, 0, 0, W, H, px);
    r.setRenderTarget(null);
    r.setClearColor(color, alpha);
    r.shadowMap.enabled = shadows;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    let url = "";
    if (g) {
      const img = g.createImageData(W, H);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = ((H - 1 - y) * W + x) * 4, o = (y * W + x) * 4, a = (px[i + 3] as number) / 255;
          for (let k = 0; k < 3; k++) {
            const v = a > 0 ? (px[i + k] as number) / 255 / a : 0;
            img.data[o + k] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
          }
          img.data[o + 3] = px[i + 3] as number;
        }
      g.putImageData(img, 0, 0);
      url = c.toDataURL("image/png");
    }
    if (this.thumbs.size > 600) this.thumbs.clear();
    this.thumbs.set(job.key, url);
    for (const done of job.done) done(url);
  }
}
