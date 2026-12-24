import { describe, expect, it } from "vitest";
import type { Move } from "../lib/dance";
import { DANCES, readSteps, SEQUENCES } from "./library";
import { Motion } from "./motion";
import { TRACKS } from "./music";
import { Rig } from "./rig";
import { PoseCache, totalBeats } from "./sampler";

const start = (moves: Move[], i: number) => moves.slice(0, i).reduce((s, m) => s + m.beats, 0);

describe("the movement between poses", () => {
  const cache = new PoseCache(new Rig("f"));
  const moves = readSteps("f", "Point up left 1p / Clap 1p / Point up right 1p / Clap 1p");
  const still = (style: Move["style"]) => moves.map((m) => ({ ...m, style }));

  it("reaches every pose exactly on its beat", () => {
    for (const style of ["snap", "hard"] as const) {
      const list = still(style), motion = new Motion(cache);
      list.forEach((m, i) => {
        const at = motion.at(list, start(list, i), true, 120, 0).body, want = cache.get(m.pose);
        for (const side of ["L", "R"] as const) expect((at.arm[side].q.angleTo(want.arm[side].q) * 180) / Math.PI, `${style} ${i}`).toBeLessThan(4);
      });
    }
  });

  it("robot moves hold still, then go", () => {
    const list = still("hard"), motion = new Motion(cache);
    const a = motion.at(list, 0.1, true, 120, 0).body, b = motion.at(list, 0.4, true, 120, 0).body;
    expect(a.arm.L.q.angleTo(b.arm.L.q)).toBeLessThan(0.02);
  });
});

describe("the library", () => {
  it("fills whole bars of its music", () => {
    for (const r of [...SEQUENCES, ...DANCES]) {
      const bar = (TRACKS[r.track]?.bar ?? 16) / 4;
      expect(totalBeats(readSteps("m", r.steps)) % bar, r.name).toBe(0);
    }
  });
  it("has one name for each entry", () => {
    const names = [...SEQUENCES, ...DANCES].map((r) => r.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
