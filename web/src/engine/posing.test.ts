import { Quaternion, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { type JointId, JOINTS } from "../lib/joints";
import { type Pose, REST } from "../lib/pose";
import { keepLocks, kept, pinsOf, reachArm } from "./hold";
import { Rig } from "./rig";
import { rings } from "./turn";

const POSES: Record<string, Pose> = {
  standing: { ...REST },
  odd: { ...REST, turn: 40, hipP: 12, spS: 14, chT: 18, nkP: 8, hdT: 20, hdP: 9, LAd: 30, LAr: 70, LAt: 25, LEl: 60, LFo: 30, LWs: 12, LWr: 20, RAd: 85, RAr: 95, RAt: -20, REl: 40, RFo: -25, RWr: 15, LLd: 80, LLr: 50, LKn: 60, LAn: 12, LFt: 10, LFs: 6, RLd: 10, RLr: 20, RFt: -8 },
};
const TURNS: Record<string, string> = { body: "hips", waist: "spine", hips: "hips", chest: "chest", neck: "neck", head: "head", shoulder: "arm", elbow: "fore", hand: "hand", leg: "thigh", knee: "shin", foot: "foot" };
const boneOf = (id: JointId) => TURNS[id] ?? `${TURNS[id.slice(1)]}${id[0]}`;

describe("rings", () => {
  for (const [name, pose] of Object.entries(POSES))
    for (const j of JOINTS) {
      if (j.id.endsWith("fingers")) continue;
      it(`turn the ${j.label.toLowerCase()} about their own axis, ${name}`, () => {
        const rig = new Rig("f");
        rig.prepare(pose);
        const all = rings(rig, pose, j.id);
        expect(all.length).toBeGreaterThan(1);
        const was = rig.worldQ(boneOf(j.id));
        for (const r of all) {
          rig.prepare(r.turn(8));
          const did = rig.worldQ(boneOf(j.id)).multiply(was.clone().invert());
          const want = new Quaternion().setFromAxisAngle(r.axis, (8 * Math.PI) / 180);
          // Turning the head shares some of it with the neck, and the neck carries that share.
          expect((did.angleTo(want) * 180) / Math.PI, r.name).toBeLessThan(j.id === "neck" ? 3 : 0.6);
        }
      });
    }
});

describe("locks", () => {
  const change = (joint: JointId, locks: JointId[], make: (rig: Rig, p: Pose) => Pose, start: Pose = POSES.standing!) => {
    const rig = new Rig("m"), set = new Set(locks);
    const pins = pinsOf(rig, start, set);
    const next = keepLocks(rig, start, make(rig, start), joint, set, pins);
    return { rig, next, pins, ok: kept(rig, next, joint, pins) };
  };
  it("keep a hand in place while the chest and hips move", () => {
    const start = { ...REST, LAd: 60, LAr: 80, LEl: 70 };
    for (const [joint, move] of [["chest", { chS: 12, chT: 15 }], ["hips", { hipS: 8 }], ["Lelbow", { LAr: 60 }]] as const) {
      const { rig, next, pins, ok } = change(joint, ["Lhand"], (_, p) => ({ ...p, ...move }), start);
      expect(ok, joint).toBe(true);
      rig.prepare(next);
      expect((rig.worldQ("handL").angleTo(pins.Lhand!.rot) * 180) / Math.PI, joint).toBeLessThan(3);
    }
  });
  it("keep both feet planted while the body steps and turns", () => {
    const { ok, next } = change("body", ["Lfoot", "Rfoot"], (_, p) => ({ ...p, x: 14, turn: 10 }));
    expect(ok).toBe(true);
    expect(next.LKn + next.RKn).toBeGreaterThan(10);
  });
  it("say when a locked hand can't stay", () => {
    expect(change("body", ["Lhand"], (_, p) => ({ ...p, x: 140 })).ok).toBe(false);
  });
  it("leave a locked elbow's bend alone when its hand is dragged", () => {
    const rig = new Rig("f");
    const next = reachArm(rig, { ...REST, LEl: 50 }, "L", new Vector3(0.5, 1.6, 0.1), new Set<JointId>(["Lelbow"]));
    expect(next.LEl).toBe(50);
    expect(next.LAr).toBeGreaterThan(80);
  });
});
