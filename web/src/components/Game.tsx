import { GameButton, GameModal, useSound } from "@freegamestore/games";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { beatsPerBar, Music } from "../engine/music";
import { readSteps, type Routine, routineDance } from "../engine/library";
import { type Mode, Studio, type View } from "../engine/studio";
import { type Dance, decodeDance, encodeDance, load, makeMove, MAX_MOVES, type Move, newDance, save } from "../lib/dance";
import type { JointId } from "../lib/joints";
import { DEFAULT_LOOK } from "../lib/looks";
import { copySide, mirrorPose, type Pose, REST, samePose } from "../lib/pose";
import { Library, type Shelf } from "./Library";
import { LookPanel, MovePanel, MusicPanel, PosePanel } from "./Panels";
import { PreviewBar } from "./PreviewBar";
import { DancesSheet, LinkSheet, VideoSheet } from "./Sheets";
import { ShowBar } from "./ShowBar";
import { Timeline } from "./Timeline";
import { Icon, StageButton } from "./ui";

type Tab = "pose" | "move" | "look" | "music";
const TABS: { id: Tab; text: string }[] = [{ id: "pose", text: "Pose" }, { id: "move", text: "Move" }, { id: "look", text: "Look" }, { id: "music", text: "Music" }];
const VIEWS: View[] = ["front", "side", "back"];
const VIEW_TEXT: Record<View, string> = { front: "Front", side: "Side", back: "Back" };

interface Doc { dance: Dance; at: number }

/** Something from the library on stage. It is kept apart from their own dance, so nothing is saved until they copy it. */
interface Preview { routine: Routine; whole: boolean; dance: Dance; sheet: boolean }

/** Screens with room for the library beside the stage. The same size as the "roomy" style. */
const ROOMY = "(min-width: 900px) and (min-height: 640px)";
const isRoomy = () => window.matchMedia?.(ROOMY).matches ?? false;
const watchRoomy = (tell: () => void) => {
  const m = window.matchMedia?.(ROOMY);
  m?.addEventListener("change", tell);
  return () => m?.removeEventListener("change", tell);
};

/** These flow into place. The other ready-made moves hit. */
const FLOWING = new Set(["Spin", "Arm wave", "Graceful turn", "Waltz sway", "Body roll", "Swim", "Bow to partner", "Ballroom hold", "Moonwalk"]);

/** A finished turn counts as facing that way, so copying a spin does not spin again. */
const settleTurn = (p: Pose): Pose => ({ ...p, turn: ((((p.turn + 180) % 360) + 360) % 360) - 180, jump: 0 });

const clearHash = () => window.history.replaceState(null, "", window.location.pathname + window.location.search);

function firstDoc(): { saved: Dance[]; doc: Doc | null; shared: boolean; seen: boolean; bad?: boolean } {
  const s = load();
  const code = /^#d=(.+)$/.exec(window.location.hash)?.[1];
  if (code) {
    const d = decodeDance(code);
    if (d) return { saved: [...s.dances, d], doc: { dance: d, at: 0 }, shared: true, seen: s.seenHelp };
  }
  const d = s.dances.find((x) => x.id === s.current) ?? null;
  return { saved: s.dances, doc: d ? { dance: d, at: 0 } : null, shared: false, seen: s.seenHelp, bad: !!code };
}

export function Game() {
  const { muted, toggle } = useSound();
  const [start] = useState(firstDoc);
  const [dances, setDances] = useState<Dance[]>(start.saved);
  const [doc, setDoc] = useState<Doc | null>(start.doc);
  const [mode, setMode] = useState<Mode>(start.doc ? "edit" : "pick");
  const [tab, setTab] = useState<Tab>("pose");
  const [joint, setJoint] = useState<JointId>("Rhand");
  const [locks, setLocks] = useState<JointId[]>([]);
  const [view, setView] = useState<View>("front");
  const [studio, setStudio] = useState<Studio | null>(null);
  const [broken, setBroken] = useState(false);
  const [cue, setCue] = useState({ index: 0, count: 0 });
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [auto, setAuto] = useState(true);
  const [listening, setListening] = useState(false);
  const [recording, setRecording] = useState(false);
  const [video, setVideo] = useState<{ url: string; blob: Blob; ext: string } | null>(null);
  const [sheet, setSheet] = useState<"dances" | "library" | null>(null);
  const roomy = useSyncExternalStore(watchRoomy, isRoomy, () => false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [shelf, setShelf] = useState<Shelf>("moves");
  const [lastPlayed, setLastPlayed] = useState("");
  const [added, setAdded] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(start.shared ? "A shared dance! Press Play to watch it" : start.bad ? "That dance link doesn't work" : null);
  const [history, setHistory] = useState({ back: 0, next: 0 });

  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const music = useRef<Music | null>(null);
  const undo = useRef<Doc[]>([]);
  const redo = useRef<Doc[]>([]);
  const lastTag = useRef({ tag: "", at: 0 });
  const heard = useRef(false);
  const taping = useRef<{ rec: MediaRecorder; keep: boolean; loop: boolean } | null>(null);
  const dragging = useRef(false);

  const live = useRef({ doc, mode, muted, toggle, joint });
  live.current = { doc, mode, muted, toggle, joint };

  // ---- Changing the dance, with undo ----

  const put = useCallback((next: Doc) => {
    live.current.doc = next;
    setDoc(next);
  }, []);

  /** Quick changes with the same tag, such as one slider drag, undo as one step, and so does a whole drag on stage. */
  const change = useCallback((make: (d: Doc) => Doc, tag = "") => {
    const cur = live.current.doc;
    if (!cur) return;
    const next = make(cur);
    if (next === cur) return;
    const now = Date.now();
    const same = tag !== "" && tag === lastTag.current.tag && (dragging.current || now - lastTag.current.at < 900);
    if (!same) {
      undo.current.push(cur);
      if (undo.current.length > 80) undo.current.shift();
    }
    redo.current = [];
    lastTag.current = { tag, at: now };
    put({ ...next, dance: { ...next.dance, updated: now } });
    setHistory({ back: undo.current.length, next: 0 });
  }, [put]);

  const step = useCallback((from: React.RefObject<Doc[]>, to: React.RefObject<Doc[]>) => {
    const cur = live.current.doc, was = from.current.pop();
    if (!cur || !was) return;
    to.current.push(cur);
    lastTag.current = { tag: "", at: 0 };
    put(was);
    setHistory({ back: undo.current.length, next: redo.current.length });
  }, [put]);

  const setPose = useCallback((p: Pose, tag: string) => {
    change((d) => ({ ...d, dance: { ...d.dance, moves: d.dance.moves.map((m, i) => (i === d.at ? { ...m, pose: p } : m)) } }), tag && `${tag}${live.current.doc?.at}`);
  }, [change]);

  const forget = () => {
    undo.current = [];
    redo.current = [];
    setHistory({ back: 0, next: 0 });
  };

  // ---- The studio ----

  useEffect(() => {
    const c = canvas.current, h = host.current;
    if (!c || !h) return;
    const m = (music.current = new Music());
    let s: Studio;
    try {
      s = new Studio(c, h, m, {
        pose: (p, done) => {
          dragging.current = true;
          setPose(p, "drag");
          dragging.current = !done;
          if (done) lastTag.current = { tag: "", at: 0 };
        },
        select: (j) => { setJoint(j); setTab("pose"); },
        pick: (t) => begin(newDance(t, "My dance")),
        locks: setLocks,
        note: setToast,
        cue: (index, count) => setCue({ index, count }),
        ended: () => {
          setPlaying(false);
          const t = taping.current;
          if (t) setTimeout(() => t.rec.state !== "inactive" && t.rec.stop(), 1300);
        },
      });
    } catch {
      setBroken(true);
      m.dispose();
      return;
    }
    const dark = () => s.setDark(document.documentElement.dataset.theme === "dark");
    dark();
    const seen = new MutationObserver(dark);
    seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (import.meta.env.DEV) (window as unknown as { __studio: Studio }).__studio = s;
    setStudio(s);
    return () => {
      seen.disconnect();
      s.dispose();
      m.dispose();
      setStudio(null);
    };
    // The studio lives as long as the page; its callbacks read the latest state from refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { music.current?.setMuted(muted); }, [muted, studio]);
  useEffect(() => { studio?.cover(sheet === "library" || sheet === "dances"); }, [studio, sheet]);
  const shown = preview?.dance ?? doc?.dance;
  useEffect(() => { if (studio && shown) studio.setDance(shown); }, [studio, shown]);
  useEffect(() => { studio?.setMode(mode); }, [studio, mode]);
  useEffect(() => { studio?.setJoint(joint); }, [studio, joint]);
  useEffect(() => { studio?.setLoop(preview ? true : loop); }, [studio, loop, preview]);
  useEffect(() => { studio?.setAutoCamera(preview ? true : auto); }, [studio, auto, preview]);
  const pose = doc?.dance.moves[doc.at]?.pose ?? REST;
  const shownAt = useRef(-1);
  useEffect(() => {
    if (!studio || mode !== "edit" || dragging.current) return;
    // Sliders follow the finger; a change of move glides.
    const glide = shownAt.current !== doc?.at || Date.now() - lastTag.current.at > 60 || lastTag.current.tag === "";
    shownAt.current = doc?.at ?? -1;
    studio.setPose(pose, !glide);
  }, [studio, pose, mode, doc?.at, doc?.dance.dancer]);

  // A shared link opened while the game is already open.
  const arrive = useRef<() => void>(() => undefined);
  arrive.current = () => {
    const code = /^#d=(.+)$/.exec(window.location.hash)?.[1];
    if (!code) return;
    clearHash();
    const d = decodeDance(code);
    if (!d) { setToast("That dance link doesn't work"); return; }
    if (preview) endPreview();
    else if (mode === "play") edit();
    begin(d);
    setToast("A shared dance! Press Play to watch it");
  };
  useEffect(() => {
    if (window.location.hash.startsWith("#d=")) clearHash();
    const on = () => arrive.current();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  // ---- Saving on this device ----

  useEffect(() => {
    if (!doc) return;
    setDances((list) => (list.some((d) => d.id === doc.dance.id) ? list.map((d) => (d.id === doc.dance.id ? doc.dance : d)) : [...list, doc.dance]));
  }, [doc]);
  const store = useRef<() => void>(() => undefined);
  store.current = () => { save({ dances, current: doc?.dance.id ?? null, seenHelp: true }); };
  useEffect(() => {
    const t = setTimeout(() => store.current(), 400);
    return () => clearTimeout(t);
  }, [dances, doc?.dance.id]);
  useEffect(() => {
    const now = () => { if (document.hidden) { store.current(); pauseShow(); } };
    document.addEventListener("visibilitychange", now);
    window.addEventListener("pagehide", now);
    return () => {
      document.removeEventListener("visibilitychange", now);
      window.removeEventListener("pagehide", now);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studio]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // ---- Actions ----

  const begin = (d: Dance) => {
    forget();
    put({ dance: d, at: 0 });
    setMode("edit");
    setTab("pose");
    setView("front");
    setSheet(null);
  };

  const select = (i: number) => {
    const cur = live.current.doc;
    if (mode === "play") {
      if (recording || !shown) return;
      const beat = shown.moves.slice(0, i).reduce((n, m) => n + m.beats, 0);
      music.current?.wake();
      studio?.play(beat, 0);
      setPlaying(true);
      return;
    }
    if (!cur) return;
    put({ ...cur, at: Math.max(0, Math.min(cur.dance.moves.length - 1, i)) });
  };

  /** Puts moves in after the open one, as a single step to undo. */
  const insert = (...moves: Move[]) => {
    const cur = live.current.doc;
    if (!cur) return false;
    const free = MAX_MOVES - cur.dance.moves.length;
    if (free < moves.length) {
      const text = free > 0 ? `That needs ${moves.length} moves, and there's room for ${free}` : `A dance can have ${MAX_MOVES} moves`;
      setToast(text);
      setAdded(text);
      return false;
    }
    change((d) => {
      const list = [...d.dance.moves];
      list.splice(d.at + 1, 0, ...moves);
      return { at: d.at + moves.length, dance: { ...d.dance, moves: list } };
    });
    music.current?.wake();
    music.current?.blip();
    return true;
  };
  const addCopy = () => {
    const m = live.current.doc?.dance.moves[live.current.doc.at];
    if (!m) return;
    insert(makeMove(settleTurn(m.pose), m.beats, m.style === "smooth" && live.current.doc?.at === 0 ? "snap" : m.style));
    setTab("pose");
  };
  const count = () => { const n = live.current.doc?.dance.moves.length ?? 0; return `${n} ${n === 1 ? "move" : "moves"} in your dance`; };
  const addPreset = (p: Pose, name: string) => {
    if (!insert(makeMove({ ...p }, 1, FLOWING.has(name) ? "smooth" : "snap"))) return;
    setAdded(`${name} added. ${count()}`);
    if (sheet !== "library") setToast(`${name} added`);
  };
  /** A sequence goes into the open dance. On a dance with nothing in it yet, it brings its own music too. */
  const addSequence = (r: Routine) => {
    const cur = live.current.doc;
    const first = cur?.dance.moves[0];
    if (!cur || (cur.dance.moves.length === 1 && first && samePose(first.pose, REST))) {
      const d = cur?.dance ?? newDance(preview?.dance.dancer ?? "f", "My dance");
      const moves = readSteps(d.dancer, r.steps);
      const next = { at: moves.length - 1, dance: { ...d, moves, bpm: r.bpm, track: r.track } };
      if (cur) change(() => next);
      else put(next);
    } else if (!insert(...readSteps(cur.dance.dancer, r.steps))) return false;
    setAdded(`${r.name} added. ${count()}`);
    setToast(`${r.name} added`);
    return true;
  };
  const reorder = useCallback((from: number, to: number) => {
    change((d) => {
      const moves = [...d.dance.moves];
      const [m] = moves.splice(from, 1);
      if (!m) return d;
      moves.splice(to, 0, m);
      return { at: to, dance: { ...d.dance, moves } };
    }, "order");
  }, [change]);
  const remove = () => change((d) => {
    if (d.dance.moves.length < 2) return d;
    return { at: Math.max(0, d.at - (d.at === d.dance.moves.length - 1 ? 1 : 0)), dance: { ...d.dance, moves: d.dance.moves.filter((_, i) => i !== d.at) } };
  });

  const soundOn = () => {
    music.current?.wake();
    // Playing a dance is asking to hear it. After that, the speaker button decides.
    if (!heard.current && live.current.muted) live.current.toggle();
    heard.current = true;
  };

  const watch = () => {
    if (!studio || !doc) return;
    soundOn();
    setListening(false);
    setMode("play");
    studio.setMode("play");
    studio.setDance(doc.dance);
    studio.play(0, 4);
    setCue({ index: -1, count: 1 });
    setPlaying(true);
    if (doc.dance.moves.length < 2) setToast("Add a few more moves to make it a dance");
  };
  const openLibrary = (s?: Shelf) => {
    setAdded(null);
    if (s) setShelf(s);
    setSheet("library");
  };
  const showRoutine = (r: Routine, whole: boolean, dancer: "f" | "m", fromSheet: boolean) => {
    if (!studio) return;
    soundOn();
    setListening(false);
    const own = live.current.doc?.dance;
    const dance = { ...routineDance(r, dancer, own?.dancer === dancer ? own.look : undefined), id: `preview-${r.name}` };
    setPreview({ routine: r, whole, dance, sheet: fromSheet });
    setLastPlayed(r.name);
    setSheet(null);
    setToast(null);
    setMode("play");
    studio.setMode("play");
    studio.setLoop(true);
    studio.setDance(dance);
    studio.play(0, 0);
    setCue({ index: 0, count: 0 });
    resumable.current = true;
    setPlaying(true);
  };
  const endPreview = () => {
    studio?.stop();
    setPlaying(false);
    setPreview(null);
    setMode(live.current.doc ? "edit" : "pick");
  };
  const takePreview = () => {
    if (!preview) return;
    const { routine, whole, dance } = preview;
    if (whole) {
      endPreview();
      begin({ ...dance, id: newDance(dance.dancer, "").id, updated: Date.now() });
      setToast("Your own copy. Change any move you like");
      return;
    }
    const ok = addSequence(routine);
    endPreview();
    if (ok) setMode("edit");
  };
  const pauseShow = () => {
    if (live.current.mode === "play" && !taping.current) {
      studio?.pause();
      setPlaying(false);
    }
  };
  const playPause = () => {
    if (!studio) return;
    if (playing) { studio.pause(); setPlaying(false); return; }
    soundOn();
    if (cue.index < 0 || !resumable.current) studio.play(0, 4);
    else studio.resume();
    resumable.current = true;
    setPlaying(true);
  };
  const resumable = useRef(true);
  useEffect(() => { if (mode === "play" && !playing) resumable.current = !!studio?.paused; }, [mode, playing, studio]);

  const stopTape = (keep: boolean) => {
    const t = taping.current;
    if (!t) return;
    t.keep = keep;
    if (t.rec.state !== "inactive") t.rec.stop();
  };
  const edit = () => {
    stopTape(false);
    studio?.stop();
    setPlaying(false);
    setMode("edit");
    const cur = live.current.doc;
    if (cur && cue.index >= 0) put({ ...cur, at: Math.min(cue.index, cur.dance.moves.length - 1) });
  };

  const record = () => {
    if (recording) { stopTape(true); return; }
    if (!studio || !doc) return;
    soundOn();
    const pic = studio.video(30);
    if (!pic || typeof MediaRecorder === "undefined") { setToast("This browser can't record video"); return; }
    const sound = music.current?.stream()?.getAudioTracks() ?? [];
    const type = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(new MediaStream([...pic.getVideoTracks(), ...sound]), { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 6_000_000 });
    } catch {
      setToast("This browser can't record video");
      return;
    }
    const parts: Blob[] = [];
    const tape = (taping.current = { rec, keep: true, loop });
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    rec.onstop = () => {
      pic.getVideoTracks().forEach((t) => t.stop());
      taping.current = null;
      setRecording(false);
      setLoop(tape.loop);
      studio.setLoop(tape.loop);
      studio.stop();
      setPlaying(false);
      if (!tape.keep || !parts.length) return;
      const blob = new Blob(parts, { type: (rec.mimeType || "video/webm").split(";")[0] });
      setVideo({ url: URL.createObjectURL(blob), blob, ext: blob.type.includes("mp4") ? "mp4" : "webm" });
    };
    setLoop(false);
    studio.setLoop(false);
    setRecording(true);
    setPlaying(true);
    studio.play(0, 2);
    rec.start(500);
  };

  const share = async () => {
    if (!doc) return;
    const url = `${window.location.origin}${window.location.pathname}#d=${encodeDance(doc.dance)}`;
    setSheet(null);
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: doc.dance.name, text: "Watch the dance I made", url }); return; }
      await navigator.clipboard.writeText(url);
      setToast("Link copied");
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setLink(url);
    }
  };

  const listen = () => {
    const m = music.current;
    if (!m || !doc) return;
    if (listening) { m.stop(); setListening(false); return; }
    soundOn();
    m.start(doc.dance.bpm, doc.dance.track, 4 * beatsPerBar(doc.dance.track), 0);
    setListening(true);
  };
  useEffect(() => {
    if (!listening || !doc) return;
    if (mode !== "edit" || tab !== "music") { if (mode === "edit") music.current?.stop(); setListening(false); return; }
    const t = setTimeout(() => music.current?.start(doc.dance.bpm, doc.dance.track, 4 * beatsPerBar(doc.dance.track), 0), 180);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc?.dance.bpm, doc?.dance.track, mode, tab]);

  // ---- Keyboard ----

  const keys = useRef<(e: KeyboardEvent) => void>(() => undefined);
  keys.current = (e) => {
    const t = e.target as HTMLElement | null;
    if (sheet || video || link || mode === "pick" || (t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && (t as HTMLInputElement).type !== "range")) return;
    const range = t?.tagName === "INPUT";
    if (e.key === " " && t?.tagName !== "BUTTON") { e.preventDefault(); if (mode === "edit") watch(); else playPause(); }
    else if (e.key === "Escape" && preview) { endPreview(); if (preview.sheet) setSheet("library"); }
    else if (e.key === "Escape" && mode === "play") edit();
    else if (mode !== "edit") return;
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) step(redo, undo); else step(undo, redo); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); step(redo, undo); }
    else if (!range && e.key === "ArrowLeft" && doc) select(doc.at - 1);
    else if (!range && e.key === "ArrowRight" && doc) select(doc.at + 1);
    else if (!range && (e.key === "Delete" || e.key === "Backspace")) remove();
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const move = doc?.dance.moves[doc.at];
  const editing = mode === "edit" && doc && move;

  return (
    <div className="flex h-full flex-col wide:flex-row">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div ref={host} className="relative min-h-0 flex-1 overflow-hidden bg-[var(--bg)]">
          <canvas ref={canvas} aria-label={mode === "pick" ? "Two dancers to choose from" : "The dancer on stage. Drag a dot to move a joint"} className="absolute inset-0 size-full touch-none" />

          {mode === "pick" && !broken && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between p-3">
              <div className="flex flex-col items-center gap-2">
                <h2 className="rounded-xl bg-panel px-4 py-2 text-lg font-extrabold text-ink shadow-sm">Choose your dancer</h2>
                <div className="pointer-events-auto"><GameButton size="sm" variant="secondary" onClick={() => openLibrary("dances")}>Watch famous dances</GameButton></div>
              </div>
              <div className="flex w-full flex-col gap-2 max-wide:max-w-md">
                <div className="grid w-full grid-cols-2 gap-3 wide:absolute wide:inset-x-3 wide:top-1/2 wide:mx-auto wide:flex wide:w-auto wide:max-w-5xl wide:-translate-y-1/2 wide:justify-between">
                  <div className="pointer-events-auto wide:w-28"><GameButton block onClick={() => begin(newDance("f", "My dance"))}>Female</GameButton></div>
                  <div className="pointer-events-auto wide:w-28"><GameButton block onClick={() => begin(newDance("m", "My dance"))}>Male</GameButton></div>
                </div>
                {doc && <div className="pointer-events-auto flex justify-center"><GameButton size="sm" variant="secondary" onClick={() => setMode("edit")}>Back to {doc.dance.name}</GameButton></div>}
              </div>
            </div>
          )}

          {editing && (
            <>
              <div className="pointer-events-none absolute left-1.5 top-1.5 flex flex-col gap-1">
                <StageButton icon="folder" label="Dances" hint="My dances" onClick={() => setSheet("dances")} />
                <StageButton icon="flip" label="Flip" hint="Swap left and right" onClick={() => setPose(mirrorPose(pose), "")} />
                <StageButton icon="match" label="Match" hint="Give the other arm and leg the same pose" onClick={() => setPose(copySide(pose, joint[0] === "L" ? "L" : "R"), "")} />
                <StageButton icon="reset" label="Reset" hint="Back to standing" disabled={samePose(pose, REST)} onClick={() => setPose({ ...REST }, "")} />
              </div>
              <div className="pointer-events-none absolute right-1.5 top-1.5 flex flex-col gap-1">
                <StageButton icon="undo" label="Undo" disabled={!history.back} onClick={() => step(undo, redo)} />
                <StageButton icon="redo" label="Redo" disabled={!history.next} onClick={() => step(redo, undo)} />
                <StageButton icon="eye" label={VIEW_TEXT[view]} hint={`Seen from the ${view}. Tap to turn`} onClick={() => { const v = VIEWS[(VIEWS.indexOf(view) + 1) % 3] ?? "front"; setView(v); studio?.setView(v); }} />
                <StageButton icon="play" label="Play" hint="Play the whole dance" tone="main" onClick={watch} />
              </div>
              {locks.length > 0 && (
                <button type="button" onClick={() => studio?.unlockAll()} className="absolute bottom-1.5 left-1.5 flex h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-[#1668e3] px-3 text-xs font-bold text-white shadow-sm active:scale-95">
                  <Icon name="unlock" />{locks.length === 1 ? "Unlock" : `Unlock all ${locks.length}`}
                </button>
              )}
              {doc.dance.moves.length === 1 && !toast && (
                <p className="pointer-events-none absolute left-1/2 top-1.5 w-max max-w-[calc(100%-8.5rem)] -translate-x-1/2 rounded-lg bg-panel px-3 py-1 text-center text-xs font-bold text-ink shadow-sm">
                  {samePose(pose, REST) ? "Drag a dot or a ring, or pick from the Library" : "Now press Add"}
                </p>
              )}
            </>
          )}

          {mode === "play" && cue.count > 0 && playing && (
            <div key={cue.count} aria-hidden="true" className="pop-in pointer-events-none absolute left-1/2 top-6 -ml-10 flex size-20 items-center justify-center rounded-full bg-accent text-5xl font-extrabold text-onaccent shadow-lg">{cue.count + 4}</div>
          )}
          {recording && <div className="absolute left-2 top-2 rounded-lg bg-danger px-2 py-1 text-xs font-extrabold text-white">Recording</div>}
          {toast && <div role="status" className={`pointer-events-none absolute ${locks.length ? "bottom-15" : "bottom-1.5"} left-1/2 w-max max-w-[92%] -translate-x-1/2 rounded-xl border border-line bg-panel px-4 py-2 text-center text-sm font-bold text-ink shadow-md`}>{toast}</div>}
          {broken && (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-ink">
              <p>This game draws its dancers in 3D, and this browser has 3D turned off. Try another browser, or turn on hardware acceleration in its settings.</p>
            </div>
          )}
        </div>

        {shown && mode !== "pick" && (
          <div className={mode === "play" ? "short:hidden" : ""}>
            <Timeline studio={studio} dance={shown} active={mode === "play" ? cue.index : doc?.at ?? 0} playing={mode === "play"} onSelect={select} onAdd={addCopy} onLibrary={() => openLibrary()} onReorder={reorder} />
          </div>
        )}
        {preview && (
          <PreviewBar name={preview.routine.name} note={preview.routine.note} whole={preview.whole} playing={playing} dancer={preview.dance.dancer} onPlay={playPause} onTake={takePreview}
            onBack={() => { endPreview(); if (preview.sheet) setSheet("library"); }}
            onDancer={() => showRoutine(preview.routine, preview.whole, preview.dance.dancer === "f" ? "m" : "f", preview.sheet)} />
        )}
        {mode === "play" && doc && !preview && (
          <ShowBar playing={playing} loop={loop} auto={auto} crew={doc.dance.crew} recording={recording} onBack={edit} onPlay={playPause}
            onLoop={() => setLoop((v) => !v)} onCamera={() => setAuto((v) => !v)} onRecord={record}
            onCrew={() => change((d) => ({ ...d, dance: { ...d.dance, crew: d.dance.crew === 1 ? 3 : d.dance.crew === 3 ? 5 : 1 } }), "crew")} />
        )}
      </div>

      {editing && (
        <aside className="flex shrink-0 flex-col border-line bg-panel max-wide:border-t wide:w-66 wide:border-l roomy:w-88">
          <div role="tablist" aria-label="Tools" className="flex h-11 shrink-0 border-b border-line">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`flex-1 cursor-pointer border-b-3 text-sm font-bold ${tab === t.id ? "border-accent text-accent-ink" : "border-transparent text-muted"}`}>{t.text}</button>
            ))}
          </div>
          <div role="tabpanel" className="h-43 shrink-0 px-2.5 py-1.5">
            {tab === "pose" && <PosePanel studio={studio} pose={pose} joint={joint} locked={locks.includes(joint)} onLock={() => studio?.toggleLock(joint)} onJoint={setJoint} onPose={setPose} />}
            {tab === "move" && (
              <MovePanel move={move} index={doc.at} count={doc.dance.moves.length} onCopy={() => insert({ ...makeMove({ ...pose }, move.beats, move.style) })} onDelete={remove} onShift={(d) => reorder(doc.at, doc.at + d)}
                onChange={(v) => change((d) => ({ ...d, dance: { ...d.dance, moves: d.dance.moves.map((m, i) => (i === d.at ? { ...m, ...v } : m)) } }))} />
            )}
            {tab === "look" && <LookPanel dance={doc.dance} onChange={(v) => change((d) => ({ ...d, dance: { ...d.dance, ...v } }), "look")} />}
            {tab === "music" && <MusicPanel dance={doc.dance} listening={listening} onListen={listen} onChange={(v, tag) => change((d) => ({ ...d, dance: { ...d.dance, ...v } }), tag)} />}
          </div>
          <div className="no-bar hidden min-h-0 flex-1 overflow-y-auto border-t border-line px-2.5 pb-2.5 pt-2 roomy:block">
            <h2 className="mb-2 text-sm font-extrabold text-ink">Library</h2>
            {roomy && <Library studio={studio} dancer={doc.dance.dancer} look={doc.dance.look} shelf={shelf} onShelf={setShelf} last={lastPlayed} note={added} onMove={addPreset} onAdd={addSequence} onPlay={(r) => showRoutine(r, shelf === "dances", doc.dance.dancer, false)} />}
          </div>
        </aside>
      )}

      <GameModal open={sheet === "library"} onClose={() => setSheet(null)} title="Library">
        {sheet === "library" && (
          <Library studio={studio} dancer={doc?.dance.dancer ?? "f"} look={doc?.dance.look ?? DEFAULT_LOOK.f} shelf={shelf} onShelf={setShelf} last={lastPlayed} note={added} onDone={() => setSheet(null)}
            onMove={(p, name) => { if (!live.current.doc) { begin({ ...newDance("f", "My dance") }); setSheet("library"); } addPreset(p, name); }}
            onAdd={(r) => { if (addSequence(r)) { setMode("edit"); } }} onPlay={(r) => showRoutine(r, shelf === "dances", doc?.dance.dancer ?? "f", true)} />
        )}
      </GameModal>
      <DancesSheet open={sheet === "dances"} studio={studio} dances={dances} current={doc?.dance.id ?? ""} onClose={() => setSheet(null)}
        onOpen={(id) => { const d = dances.find((x) => x.id === id); if (d) begin(d); }}
        onNew={() => { setSheet(null); setMode("pick"); }}
        onLibrary={() => openLibrary("dances")}
        onRename={(name) => { if (doc && name !== doc.dance.name) change((d) => ({ ...d, dance: { ...d.dance, name } })); }}
        onShare={() => void share()}
        onDelete={(id) => {
          const rest = dances.filter((d) => d.id !== id);
          setDances(rest);
          if (id !== doc?.dance.id) return;
          const next = [...rest].sort((a, b) => b.updated - a.updated)[0];
          if (next) begin(next);
          else { live.current.doc = null; setDoc(null); forget(); setSheet(null); setMode("pick"); }
        }} />
      <LinkSheet link={link} onClose={() => setLink(null)} />
      <VideoSheet video={video} name={doc?.dance.name ?? "dance"} onClose={() => { if (video) URL.revokeObjectURL(video.url); setVideo(null); }} />
    </div>
  );
}
