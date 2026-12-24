import { Color, Group, Mesh, type PerspectiveCamera, Quaternion, ShaderMaterial, TorusGeometry, Vector3 } from "three";
import type { Ring, RingName } from "./turn";

export const RING_COLORS: Record<RingName, string> = { bend: "#ff3d8f", side: "#0fa396", twist: "#7a2fd6" };
const NAMES: RingName[] = ["bend", "side", "twist"];
const Z = new Vector3(0, 0, 1);

/** The coloured rings round the chosen joint. The far half of each one is faint. */
export class RingView {
  readonly group = new Group();
  readonly center = new Vector3();
  private readonly shape = new TorusGeometry(1, 0.036, 8, 64);
  private readonly touch = new TorusGeometry(1, 0.06, 8, 64);
  private readonly mesh: Record<RingName, Mesh<TorusGeometry, ShaderMaterial>>;
  private live: Ring[] = [];
  private size = 1;

  constructor() {
    const make = (n: RingName) => {
      const m = new Mesh(this.shape, new ShaderMaterial({
        transparent: true, depthTest: false, depthWrite: false,
        uniforms: { tint: { value: new Color(RING_COLORS[n]) }, mid: { value: new Vector3() }, eye: { value: new Vector3() }, size: { value: 1 } },
        vertexShader: "varying vec3 at; void main() { vec4 w = modelMatrix * vec4(position, 1.0); at = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: "varying vec3 at; uniform vec3 tint; uniform vec3 mid; uniform vec3 eye; uniform float size; void main() { float f = dot(at - mid, eye) / size; gl_FragColor = vec4(tint, mix(0.2, 0.95, smoothstep(-0.25, 0.1, f)));\n#include <colorspace_fragment>\n}",
      }));
      m.renderOrder = 8;
      this.group.add(m);
      return m;
    };
    this.mesh = { bend: make("bend"), side: make("side"), twist: make("twist") };
    this.group.visible = false;
  }

  show(rings: Ring[], center: Vector3, size: number, camera: PerspectiveCamera, hot: RingName | null): void {
    this.live = rings;
    this.center.copy(center);
    this.size = size;
    this.group.visible = rings.length > 0;
    const eye = camera.position.clone().sub(center).normalize();
    for (const n of NAMES) {
      const m = this.mesh[n], r = rings.find((x) => x.name === n);
      m.visible = !!r;
      if (!r) continue;
      m.geometry = hot === n ? this.touch : this.shape;
      m.position.copy(center);
      m.quaternion.copy(new Quaternion().setFromUnitVectors(Z, r.axis));
      m.scale.setScalar(size);
      const u = m.material.uniforms as Record<string, { value: unknown }>;
      (u.mid as { value: Vector3 }).value.copy(center);
      (u.eye as { value: Vector3 }).value.copy(eye);
      (u.size as { value: number }).value = size;
    }
  }
  hide(): void {
    this.group.visible = false;
    this.live = [];
  }

  /** The ring under a finger, and the point on it that was touched. */
  hit(x: number, y: number, near: number, camera: PerspectiveCamera, screen: (v: Vector3) => { x: number; y: number }): { name: RingName; at: Vector3 } | null {
    if (!this.group.visible) return null;
    const eye = camera.position.clone().sub(this.center).normalize();
    let best: { name: RingName; at: Vector3 } | null = null, bestD = near;
    for (const r of this.live) {
      const q = new Quaternion().setFromUnitVectors(Z, r.axis);
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const v = new Vector3(Math.cos(a), Math.sin(a), 0).applyQuaternion(q);
        const s = screen(v.clone().multiplyScalar(this.size).add(this.center));
        const d = Math.hypot(s.x - x, s.y - y) + (v.dot(eye) < -0.15 ? 5 : 0);
        if (d < bestD) { bestD = d; best = { name: r.name, at: v.multiplyScalar(this.size).add(this.center) }; }
      }
    }
    return best;
  }

  dispose(): void {
    this.shape.dispose();
    this.touch.dispose();
    for (const n of NAMES) this.mesh[n].material.dispose();
  }
}
