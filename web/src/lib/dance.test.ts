import { describe, expect, it } from "vitest";
import { exampleDance, presets } from "../engine/presets";
import { cueAt, totalBeats } from "../engine/sampler";
import { decodeDance, encodeDance, makeMove, newDance } from "./dance";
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
      const d = { ...exampleDance(t), name: "Néon ~ night. 춤" };
      const back = decodeDance(encodeDance(d));
      expect(back?.name).toBe(d.name);
      expect(back?.dancer).toBe(t);
      expect(back?.moves.map((m) => [m.pose, m.beats, m.style])).toEqual(d.moves.map((m) => [m.pose, m.beats, m.style]));
    }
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
