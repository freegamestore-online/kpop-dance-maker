import { TRACKS } from "../engine/music";
import { fingerRange } from "../engine/rig";
import type { Studio } from "../engine/studio";
import { BEATS, type Dance, type Move, type MoveStyle, STYLES } from "../lib/dance";
import { jointById, type JointId, JOINTS, type SliderDef, type SliderKey } from "../lib/joints";
import { HAIRS, OUTFITS, SKIN_NAMES, SKINS } from "../lib/looks";
import { FACES, FINGER_KEYS, HANDS, limits, type Pose, type PoseKey } from "../lib/pose";
import { Icon, IconButton, Segmented, Stepper } from "./ui";

const wrap = (n: number, d: number, len: number) => (n + d + len) % len;

/** The same colours as the rings on the stage. */
const RING_DOT = { bend: "bg-[#ff3d8f]", side: "bg-[#0fa396]", twist: "bg-[#7a2fd6]" };

function Slider({ label, ends, value, min, max, unit, ring, disabled, onChange }: { ring?: SliderDef["ring"]; disabled?: boolean; label: string; ends: [string, string]; value: number; min: number; max: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className={`flex min-w-0 flex-col ${disabled ? "opacity-45" : ""}`}>
      <span className="flex h-4 items-center justify-between gap-1 text-xs font-bold leading-4 text-ink">
        <span className="flex min-w-0 items-center gap-1">{ring && <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${RING_DOT[ring]}`} />}<span className="truncate">{label}</span></span>
        <span className="shrink-0 font-semibold text-muted">{Math.round(value)}{unit}</span>
      </span>
      <input type="range" className="joint-slider" disabled={disabled} min={min} max={max} step={1} value={Math.round(value)} aria-label={label} aria-valuetext={`${Math.round(value)}${unit}, from ${ends[0]} to ${ends[1]}`} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function PosePanel({ studio, pose, joint, locked, onJoint, onPose, onLock }: { locked: boolean; onLock: () => void; studio: Studio | null; pose: Pose; joint: JointId; onJoint: (j: JointId) => void; onPose: (p: Pose, tag: string) => void }) {
  const j = jointById(joint);
  const at = JOINTS.findIndex((x) => x.id === joint);
  const step = (d: 1 | -1) => onJoint((JOINTS[wrap(at, d, JOINTS.length)] ?? j).id);
  const range = (k: SliderKey): [number, number] => {
    const finger = FINGER_KEYS.findIndex((f) => k.slice(1) === f);
    return k === "low" ? [0, 62] : finger >= 0 ? fingerRange(finger) : limits(k);
  };
  const unit = (k: SliderKey) => (k === "low" || k === "x" || k === "z" || k === "jump" ? " cm" : "°");
  const handKey = `${joint[0]}Ha` as PoseKey;
  return (
    <div className="flex h-full flex-col gap-1">
      <div className="flex gap-1.5">
        <Stepper label="Joint" text={j.label} onStep={step} />
        <button type="button" aria-pressed={locked} aria-label={`${locked ? "Unlock" : "Lock"} ${j.label.toLowerCase()}`} title={locked ? "Unlock this joint" : "Lock this joint, so it stays put while others move"} onClick={onLock}
          className={`flex h-11 w-13 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl text-[0.6875rem] font-bold leading-tight ${locked ? "bg-[#1668e3] text-white" : "bg-soft text-ink"}`}>
          <Icon name={locked ? "lock" : "unlock"} />{locked ? "Locked" : "Lock"}
        </button>
      </div>
      <div className={`grid min-h-0 flex-1 content-start ${j.sliders.length > 4 ? "grid-cols-3 gap-x-3 wide:grid-cols-2 wide:gap-x-4" : "grid-cols-2 gap-x-4"}`}>
        {j.sliders.map((s) => {
          const [lo, hi] = range(s.key);
          return <Slider key={s.key} label={s.label} ends={s.ends} ring={s.ring} disabled={locked} min={lo} max={hi} unit={unit(s.key)} value={studio ? studio.read(pose, s.key) : s.key === "low" ? 0 : pose[s.key]} onChange={(v) => studio && onPose(studio.slide(pose, s.key, v, joint), s.key)} />;
        })}
        {j.picker === "face" && <div className="flex items-center"><Stepper label="Face" text={FACES[pose.face] ?? FACES[0]} onStep={(d) => onPose({ ...pose, face: wrap(pose.face, d, FACES.length) }, "face")} /></div>}
        {j.picker === "hand" && <div className="flex items-center"><Stepper label="Hand shape" text={HANDS[pose[handKey]] ?? HANDS[0]} onStep={(d) => onPose({ ...pose, ...Object.fromEntries(FINGER_KEYS.map((k) => [joint[0] + k, 0])), [handKey]: wrap(pose[handKey], d, HANDS.length) }, "hand")} /></div>}
      </div>
    </div>
  );
}

const STYLE_TEXT: Record<MoveStyle, string> = { smooth: "Smooth", snap: "Snap", bounce: "Bounce", hard: "Robot" };

export function MovePanel({ move, index, count, onChange, onShift, onCopy, onDelete }: { move: Move; index: number; count: number; onChange: (m: Partial<Move>) => void; onShift: (d: 1 | -1) => void; onCopy: () => void; onDelete: () => void }) {
  return (
    <div className="flex h-full flex-col justify-between gap-1">
      <div className="flex items-center gap-2">
        <span className="w-12 shrink-0 text-xs font-bold text-ink">Beats</span>
        <Segmented label="How many beats this move lasts" value={move.beats} options={BEATS.map((b) => ({ value: b as number, text: b === 0.5 ? "½" : String(b) }))} onChange={(beats) => onChange({ beats })} />
      </div>
      <div className="flex items-center gap-2">
        <span className="w-12 shrink-0 text-xs font-bold text-ink">Feel</span>
        <Segmented label="How the dancer gets into this move" value={move.style} options={STYLES.map((s) => ({ value: s, text: STYLE_TEXT[s] }))} onChange={(style) => onChange({ style })} />
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        <IconButton icon="earlier" label="Move earlier in the dance" text="Earlier" disabled={index === 0} onClick={() => onShift(-1)} />
        <IconButton icon="later" label="Move later in the dance" text="Later" disabled={index >= count - 1} onClick={() => onShift(1)} />
        <IconButton icon="copy" label="Copy this move" text="Copy" onClick={onCopy} />
        <IconButton icon="trash" label="Delete this move" text="Delete" disabled={count < 2} onClick={onDelete} />
      </div>
    </div>
  );
}

function Swatches({ label, names, colors, value, onChange }: { label: string; names: string[]; colors: [string, string][]; value: number; onChange: (i: number) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex min-w-0 flex-1 justify-between">
      {colors.map(([a, b], i) => (
        <button key={names[i]} type="button" role="radio" aria-checked={i === value} aria-label={`${label}: ${names[i]}`} title={names[i]} onClick={() => onChange(i)} className="flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center">
          {/* dynamic: the swatch shows the real colour of the choice */}
          <span style={{ background: `linear-gradient(135deg, ${a} 50%, ${b} 50%)` }} className={`size-8 rounded-full border-2 border-panel ${i === value ? "ring-3 ring-accent" : "ring-1 ring-strong"}`} />
        </button>
      ))}
    </div>
  );
}

export function LookPanel({ dance, onChange }: { dance: Dance; onChange: (d: Partial<Dance>) => void }) {
  const look = (v: Partial<Dance["look"]>) => onChange({ look: { ...dance.look, ...v } });
  const row = "flex items-center gap-2";
  const tag = "w-12 shrink-0 text-xs font-bold text-ink";
  return (
    <div className="flex h-full flex-col justify-between">
      <div className={row}>
        <span className={tag}>Dancer</span>
        <Segmented label="Dancer" value={dance.dancer} options={[{ value: "f", text: "Female" }, { value: "m", text: "Male" }]} onChange={(dancer) => onChange({ dancer })} />
      </div>
      <div className="-my-1 flex flex-col">
        <div className={row}><span className={tag}>Outfit</span><Swatches label="Outfit" names={OUTFITS.map((o) => o.name)} colors={OUTFITS.map((o) => [o.main, o.second])} value={dance.look.outfit} onChange={(outfit) => look({ outfit })} /></div>
        <div className={`${row} -mt-1.5`}><span className={tag}>Hair</span><Swatches label="Hair" names={HAIRS.map((o) => o.name)} colors={HAIRS.map((o) => [o.base, o.tip])} value={dance.look.hair} onChange={(hair) => look({ hair })} /></div>
        <div className={`${row} -mt-1.5`}><span className={tag}>Skin</span><Swatches label="Skin" names={SKIN_NAMES} colors={SKINS.map((s) => [s, s])} value={dance.look.skin} onChange={(skin) => look({ skin })} /></div>
      </div>
    </div>
  );
}

export function MusicPanel({ dance, listening, onListen, onChange }: { dance: Dance; listening: boolean; onListen: () => void; onChange: (d: Partial<Dance>, tag: string) => void }) {
  const t = TRACKS[dance.track] ?? TRACKS[0]!;
  const step = (d: 1 | -1) => {
    const track = wrap(dance.track, d, TRACKS.length);
    onChange({ track, bpm: TRACKS[track]!.bpm }, "track");
  };
  return (
    <div className="flex h-full flex-col justify-between gap-1">
      <div className="flex"><Stepper label="Track" text={`${listening ? "■" : "▶"} ${t.name}`} sub={listening ? "Tap to stop" : t.note} onStep={step} onPress={onListen} pressLabel={listening ? "Stop the music" : `Listen to ${t.name}`} /></div>
      <Slider label="Speed" ends={["slow", "fast"]} min={70} max={170} unit=" BPM" value={dance.bpm} onChange={(bpm) => onChange({ bpm }, "bpm")} />
      <div className="flex items-center gap-2">
        <span className="w-14 shrink-0 text-xs font-bold text-ink">Dancers</span>
        <Segmented label="Dancers on stage" value={dance.crew as number} options={[1, 3, 5].map((n) => ({ value: n, text: String(n) }))} onChange={(crew) => onChange({ crew: crew as Dance["crew"] }, "crew")} />
      </div>
    </div>
  );
}
