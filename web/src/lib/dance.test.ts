import { describe, expect, it } from "vitest";
import { DANCES, readSteps, routineDance, SEQUENCES } from "../engine/library";
import { GROUPS } from "../engine/moves";
import { TRACKS } from "../engine/music";
import { presets } from "../engine/presets";
import { cueAt, totalBeats } from "../engine/sampler";
import { decodeDance, encodeDance, load, makeMove, MAX_MOVES, newDance, TRACK_COUNT } from "./dance";
import oldSave from "../test/first-version.json";
import { copySide, limits, mirrorPose, POSE_KEYS, REST, samePose } from "./pose";

describe("poses", () => {
  it("mirrors back to the same pose", () => {
    for (const p of presets("f")) expect(samePose(mirrorPose(mirrorPose(p.pose)), p.pose)).toBe(true);
  });
  it("gives the other side the same arm", () => {
    const p = copySide({ ...REST, RAr: 90 }, "R");
    expect(p.LAr).toBe(p.RAr);
  });
  it("keeps every ready-made move inside what the joints allow", () => {
    for (const t of ["f", "m"] as const)
      for (const p of presets(t))
        for (const k of POSE_KEYS) {
          const [lo, hi] = limits(k);
          expect(p.pose[k], `${p.name} ${k}`).toBeGreaterThanOrEqual(lo);
          expect(p.pose[k], `${p.name} ${k}`).toBeLessThanOrEqual(hi);
        }
  });
});

describe("dances", () => {
  it("survives a share link", () => {
    for (const t of ["f", "m"] as const) {
      const d = { ...routineDance(DANCES[0]!, t), name: "Néon ~ night. 춤" };
      const back = decodeDance(encodeDance(d));
      expect(back?.name).toBe(d.name);
      expect(back?.dancer).toBe(t);
      expect(back?.moves.map((m) => [m.pose, m.beats, m.style])).toEqual(d.moves.map((m) => [m.pose, m.beats, m.style]));
    }
  });
  it("keeps every joint movement in a share link", () => {
    const pose = { ...REST };
    for (const k of POSE_KEYS) pose[k] = limits(k)[1];
    const low = { ...REST };
    for (const k of POSE_KEYS) low[k] = limits(k)[0];
    const d = { ...newDance("f", "All of it"), moves: [makeMove(pose), makeMove(low), makeMove({ ...REST })] };
    expect(decodeDance(encodeDance(d))?.moves.map((m) => m.pose)).toEqual([pose, low, REST]);
  });
  it("turns broken links away", () => {
    for (const s of ["", "x", "1.f~a", "9.f.0.0.0.0.0.1~a~00", "1.f~%E0%A4%A~00"]) expect(decodeDance(s)).toBeNull();
  });
  it("puts each move on its beat and loops", () => {
    const moves = [makeMove({ ...REST }, 2), makeMove({ ...REST }, 1), makeMove({ ...REST }, 4)];
    expect(totalBeats(moves)).toBe(7);
    expect(cueAt(moves, 0, true).current).toBe(0);
    expect(cueAt(moves, 2, true).current).toBe(1);
    expect(cueAt(moves, 3, true).current).toBe(2);
    expect(cueAt(moves, 7, true).current).toBe(0);
  });
  it("starts with one standing move", () => expect(samePose(newDance("m", "x").moves[0]!.pose, REST)).toBe(true));
});

describe("library", () => {
  const all = [...SEQUENCES, ...DANCES];
  it("only names moves that exist, and fits in a dance", () => {
    const names = new Set(presets("f").map((p) => p.name));
    expect(names.size).toBe(presets("f").length);
    for (const r of all) {
      for (const s of r.steps.split(" / ")) expect(names, `${r.name}: ${s}`).toContain(s.replace(/^</, "").replace(/ [\d.]+[spbh](@-?\d+)?$/, ""));
      const moves = readSteps("m", r.steps);
      expect(moves.length, r.name).toBeLessThanOrEqual(MAX_MOVES);
      const beats = totalBeats(moves), bar = (TRACKS[r.track]!.bar ?? 16) / 4;
      expect(beats % bar, `${r.name} has ${beats} beats`).toBe(0);
    }
    expect(new Set(all.map((r) => r.name)).size).toBe(all.length);
    for (const g of GROUPS) expect(presets("f").some((p) => p.group === g), g).toBe(true);
  });
  it("comes back from a share link with its own track", () => {
    for (const r of DANCES) {
      const d = routineDance(r, "f"), back = decodeDance(encodeDance(d));
      expect(back?.track).toBe(r.track);
      expect(back?.bpm).toBe(r.bpm);
      expect(back?.moves.map((m) => m.pose)).toEqual(d.moves.map((m) => m.pose));
    }
  });
  it("has tracks written to the right length", () => {
    expect(TRACKS.length).toBe(TRACK_COUNT);
    for (const t of TRACKS) {
      const n = t.bar ?? 16;
      for (const row of [t.kick, t.snare, t.clap, t.hat, t.open, t.bass, t.chordHits]) if (row) expect(row.length, t.name).toBe(n);
      if (t.lead) expect(t.lead.length, t.name).toBe(n * 4);
      if (t.chords.length) expect(t.chords.length).toBe(4);
    }
  });
});

/** Movements added later count as zero in an older dance. */
const NOTHING = Object.fromEntries(POSE_KEYS.map((k) => [k, 0]));

describe("dances made with the first version", () => {
  it("still open from this device", () => {
    localStorage.setItem("kpop-dance-maker:v1", JSON.stringify(oldSave.save));
    const s = load();
    expect(s.dances).toEqual(oldSave.save.dances.map((d) => ({ ...d, moves: d.moves.map((m) => ({ ...m, pose: { ...NOTHING, ...m.pose } })) })));
    expect(s.current).toBe(oldSave.save.current);
    localStorage.clear();
  });
  it("still open from a link", () => {
    const d = decodeDance(oldSave.link);
    expect(d?.name).toBe("My first dance");
    expect(d?.moves.map((m) => [m.pose, m.beats, m.style])).toEqual(oldSave.save.dances[0]!.moves.map((m) => [{ ...NOTHING, ...m.pose }, m.beats, m.style]));
  });
});
