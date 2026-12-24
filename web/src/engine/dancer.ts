import {
  BackSide, Color, DataTexture, Group, MathUtils, Mesh, MeshBasicMaterial, MeshToonMaterial, NearestFilter, Quaternion,
  RedFormat, Skeleton, SkinnedMesh, Vector3,
} from "three";
import type { Look } from "../lib/looks";
import { buildDancer } from "./body";
import { faceTexture } from "./face";
import { type BodyType, type Blend, Rig } from "./rig";

let ramp: DataTexture | null = null;
function toonRamp(): DataTexture {
  if (!ramp) {
    ramp = new DataTexture(new Uint8Array([150, 205, 255, 255]), 4, 1, RedFormat);
    ramp.minFilter = ramp.magFilter = NearestFilter;
    ramp.needsUpdate = true;
  }
  return ramp;
}

const GRAVITY = new Vector3(0, -7, 0);

/** One character: rig, toon body with an ink outline, a drawn face and a swinging ponytail. */
export class Dancer {
  readonly group = new Group();
  readonly rig: Rig;
  private readonly body: SkinnedMesh;
  private readonly ink: SkinnedMesh;
  private readonly face: Mesh<Mesh["geometry"], MeshBasicMaterial>;
  private readonly tail: { pos: Vector3; vel: Vector3 }[] = [];
  private faceId = 0;
  private blinkAt = 1 + Math.random() * 3;
  private clock = 0;
  private dark: boolean;

  constructor(type: BodyType, look: Look) {
    this.rig = new Rig(type);
    const parts = buildDancer(this.rig, look);
    this.dark = look.skin >= 3;
    const skeleton = new Skeleton(this.rig.list);
    this.body = new SkinnedMesh(parts.body, new MeshToonMaterial({ vertexColors: true, gradientMap: toonRamp() }));
    const inkMat = new MeshBasicMaterial({ color: new Color("#2a1326"), side: BackSide });
    inkMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float ink;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normalize(normal) * 0.0042 * ink;");
    };
    this.ink = new SkinnedMesh(parts.body, inkMat);
    this.face = new Mesh(parts.face, new MeshBasicMaterial({ map: faceTexture(type, 0, false, this.dark), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.rig.b("head").add(this.face);
    this.group.add(this.rig.root, this.body, this.ink);
    for (const m of [this.body, this.ink]) {
      m.frustumCulled = false;
      m.bind(skeleton);
    }
    this.body.castShadow = true;
    if (type === "f") for (let i = 1; i < 4; i++) this.tail.push({ pos: this.rig.world(`tail${i}`).clone(), vel: new Vector3() });
  }

  get type(): BodyType {
    return this.rig.type;
  }

  setLook(look: Look): void {
    const keep = this.rig.b("root").position.clone();
    // Shapes are modelled around the rest pose, so build from a fresh rig.
    const parts = buildDancer(new Rig(this.rig.type), look);
    this.body.geometry.dispose();
    this.body.geometry = parts.body;
    this.ink.geometry = parts.body;
    this.dark = look.skin >= 3;
    this.showFace(this.faceId, false);
    this.rig.b("root").position.copy(keep);
  }

  showFace(id: number, blink: boolean): void {
    this.faceId = id;
    this.face.material.map = faceTexture(this.rig.type, id, blink, this.dark);
  }

  /** Pose from an already blended frame and update everything that moves by itself. */
  show(f: Blend, face: number, dt: number, plant = true): void {
    this.rig.apply(f);
    if (plant) this.rig.plantFeet(f);
    const low = this.rig.lowest();
    if (low < -0.002) {
      this.rig.root.position.y -= low;
      this.rig.root.updateMatrixWorld(true);
    }
    this.rig.bendToes();
    this.clock += dt;
    if (this.clock > this.blinkAt + 0.13) this.blinkAt = this.clock + 1.6 + Math.random() * 3.4;
    this.showFace(face, this.clock > this.blinkAt);
    this.swingTail(dt);
  }

  private swingTail(dt: number): void {
    if (!this.tail.length) return;
    const lengths = [0.1, 0.11, 0.11];
    const steps = dt > 0 ? Math.min(4, Math.ceil(dt / 0.012)) : 40;
    const h = dt > 0 ? Math.min(dt, 0.05) / steps : 0.02;
    const head = this.rig.world("head");
    const headQ = this.rig.worldQ("head");
    const back = new Vector3(0, -0.15, -1).applyQuaternion(headQ);
    const skull = new Vector3(0, 0.12, 0).applyQuaternion(headQ).add(head);
    for (let n = 0; n < steps; n++) {
      let anchor = this.rig.world("tail0");
      this.tail.forEach((p, i) => {
        p.vel.addScaledVector(GRAVITY, h).addScaledVector(back, (i === 0 ? 5 : 1.2) * h);
        p.vel.multiplyScalar(Math.exp(-(dt > 0 ? 3.2 : 8) * h));
        const next = p.pos.clone().addScaledVector(p.vel, h);
        const clear = next.clone().sub(skull);
        const min = i === 0 ? 0.17 : 0.18;
        if (clear.length() < min) next.copy(skull).addScaledVector(clear.normalize(), min);
        // Keep off the back.
        const local = next.clone().sub(this.rig.world("chest")).applyQuaternion(this.rig.worldQ("chest").invert());
        if (local.y < 0.24 && local.z > -0.15 && Math.abs(local.x) < 0.2) {
          local.z = -0.15;
          next.copy(local.applyQuaternion(this.rig.worldQ("chest")).add(this.rig.world("chest")));
        }
        const d = next.sub(anchor);
        next.copy(d.normalize()).multiplyScalar(lengths[i] as number).add(anchor);
        p.vel.copy(next).sub(p.pos).divideScalar(h).clampLength(0, 6);
        p.pos.copy(next);
        anchor = p.pos.clone();
      });
    }
    let from = this.rig.world("tail0");
    this.tail.forEach((p, i) => {
      const bone = this.rig.b(`tail${i}`);
      const want = new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), p.pos.clone().sub(from).normalize());
      // Follow the head's turn so the tail does not wring itself.
      const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.atan2(headQ.y, headQ.w) * 2);
      const parent = (bone.parent ?? bone).getWorldQuaternion(new Quaternion()).invert();
      bone.quaternion.copy(parent.multiply(want).multiply(turn));
      bone.updateMatrixWorld(true);
      from = p.pos;
    });
  }

  /** Forget old momentum after a jump cut. */
  settle(): void {
    for (const p of this.tail) p.vel.set(0, 0, 0);
    this.swingTail(0);
  }

  fade(opacity: number): void {
    const o = MathUtils.clamp(opacity, 0, 1);
    this.group.visible = o > 0.01;
  }

  dispose(): void {
    this.body.geometry.dispose();
    this.face.geometry.dispose();
    (this.body.material as MeshToonMaterial).dispose();
    (this.ink.material as MeshBasicMaterial).dispose();
    this.face.material.dispose();
  }
}
