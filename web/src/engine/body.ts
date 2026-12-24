import { type BufferGeometry, Euler, MathUtils, PlaneGeometry, Quaternion, Vector3 } from "three";
import { HAIRS, type Look, OUTFITS, SKINS } from "../lib/looks";
import type { Side } from "../lib/pose";
import { MeshBuilder, type Ring, type Weights } from "./meshBuilder";
import { boneIndex, type Rig, sgn } from "./rig";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Soft 0 to 1 between `a` and `b`, in whichever direction they run. */
const step = (a: number, b: number, x: number) => (a < b ? MathUtils.smoothstep(x, a, b) : 1 - MathUtils.smoothstep(x, b, a));

/** Fill in extra rows along a soft curve, leaving colour edges and steps crisp. */
function soften<T extends [number, number, ...(number | string | undefined)[]]>(rows: T[], parts = 3): T[] {
  const out: T[] = [];
  const colour = (r: T) => r.find((v) => typeof v === "string");
  const num = (r: T, i: number) => (typeof r[i] === "number" ? (r[i] as number) : i === 2 && rows.some((x) => typeof x[2] === "number") ? NaN : 0);
  rows.forEach((a, i) => {
    out.push(a);
    const b = rows[i + 1];
    if (!b || colour(a) !== colour(b) || Math.abs(a[0] - b[0]) < 0.012) return;
    const join = (x?: T) => (x && colour(x) === colour(a) ? x : undefined);
    const p = join(rows[i - 1]) ?? a, q = join(rows[i + 2]) ?? b;
    for (let k = 1; k < parts; k++) {
      const t = k / parts;
      const row = [...a] as unknown as (number | string | undefined)[];
      for (let c = 0; c < Math.max(a.length, b.length); c++) {
        if (typeof (a[c] ?? b[c]) !== "number") continue;
        const v = (x: T) => { const n = num(x, c); return Number.isNaN(n) ? 0 : n; };
        if (c === 0) { row[0] = a[0] + (b[0] - a[0]) * t; continue; }
        const lo = Math.min(v(a), v(b)), hi = Math.max(v(a), v(b));
        const m1 = (v(b) - v(p)) / 2, m2 = (v(q) - v(a)) / 2;
        const h = (2 * t ** 3 - 3 * t * t + 1) * v(a) + (t ** 3 - 2 * t * t + t) * m1 + (-2 * t ** 3 + 3 * t * t) * v(b) + (t ** 3 - t * t) * m2;
        const slack = (hi - lo) * 0.25 + 0.001;
        row[c] = Math.min(hi + slack, Math.max(lo - slack, h));
      }
      out.push(row as T);
    }
  });
  return out;
}

/** Narrow the jaw and flatten the face of a unit ball. */
function headShape(v: Vector3): void {
  if (v.y < 0) {
    const k = 1 - 0.4 * (-v.y) ** 1.7;
    v.x *= k;
    v.z *= v.z > 0 ? 1 - 0.16 * v.y * v.y : k;
  }
  if (v.z > 0) v.z *= 0.94;
}

export interface DancerParts {
  body: BufferGeometry;
  face: BufferGeometry;
}

export function buildDancer(rig: Rig, look: Look): DancerParts {
  const f = rig.type === "f";
  const B = rig.body;
  const H = rig.standHeight();
  const skin = SKINS[look.skin] ?? (SKINS[0] as string);
  const hair = HAIRS[look.hair] ?? HAIRS[0]!;
  const fit = OUTFITS[look.outfit] ?? OUTFITS[0]!;
  const m = new MeshBuilder();
  const w = (n: string): Weights => [[boneIndex(n), 1]];
  const blend = (a: string, b: string, t: number): Weights => (t <= 0 ? w(a) : t >= 1 ? w(b) : [[boneIndex(a), 1 - t], [boneIndex(b), t]]);

  // ---- Torso ----
  const spineY = H + B.spine, chestY = spineY + B.chest, neckY = chestY + B.neck, headY = neckY + B.head;
  const torsoW = (y: number): Weights => {
    if (y < spineY + 0.05) return blend("hips", "spine", step(H + 0.03, spineY + 0.05, y));
    if (y < chestY + 0.06) return blend("spine", "chest", step(chestY - 0.06, chestY + 0.06, y));
    return blend("chest", "neck", step(neckY - 0.015, neckY + 0.045, y));
  };
  type P = [y: number, rx: number, rz: number, z?: number, color?: string];
  const torso = (rows: P[], color: string, pad = 0, caps = 0.03, pow = 0.92) =>
    m.tube(soften(rows).map(([y, rx, rz, z = 0, c]): Ring => ({ p: [0, H + y, z], rx: rx + pad, rz: rz + pad, w: torsoW(H + y), color: c })), color, { n: 24, capA: caps, capB: caps, pow });

  const neckR = f ? 0.038 : 0.05;
  const nk = neckY - H;
  if (f) {
    torso([[0.05, 0.128, 0.092, -0.002], [0.08, 0.118, 0.086, 0], [0.13, 0.102, 0.076, 0], [0.19, 0.106, 0.08, 0], [0.24, 0.118, 0.092, 0.006]], skin);
    // High-waisted shorts with a bright belt.
    torso([[-0.085, 0.118, 0.092], [-0.02, 0.15, 0.108, -0.004], [0.03, 0.144, 0.104, -0.004], [0.08, 0.122, 0.09], [0.115, 0.108, 0.082]], fit.second, 0.006, 0.02);
    torso([[0.096, 0.12, 0.09], [0.122, 0.113, 0.086]], fit.accent, 0.006, 0.004);
    // Cropped jacket over a pale top.
    torso([[0.2, 0.112, 0.086, 0.002], [0.25, 0.126, 0.1, 0.009], [0.3, 0.134, 0.112, 0.014], [0.35, 0.134, 0.095, 0.004]], fit.inner, 0.005, 0.01);
    torso([[0.205, 0.138, 0.108, 0.004, fit.accent], [0.225, 0.14, 0.11, 0.004, fit.accent], [0.226, 0.142, 0.112, 0.004], [0.27, 0.148, 0.12, 0.01], [0.32, 0.15, 0.12, 0.012], [0.36, 0.152, 0.098, 0.002], [0.395, 0.143, 0.076, -0.006], [0.418, 0.112, 0.066, -0.008], [0.438, 0.066, 0.056, -0.008]], fit.main, 0.004, 0.012);
    m.tube([{ p: [0, H + 0.43, -0.007], rx: 0.084, rz: 0.069, w: torsoW(H + 0.42) }, { p: [0, H + 0.455, -0.006], rx: 0.058, rz: 0.054, w: torsoW(H + 0.44) }], fit.accent, { capA: 0.004, capB: 0.004, n: 24, pow: 0.92 });
  } else {
    torso([[-0.1, 0.125, 0.1], [-0.03, 0.155, 0.118], [0.04, 0.152, 0.114]], fit.second, 0.006, 0.02);
    torso([[-0.055, 0.188, 0.15, 0, fit.accent], [-0.032, 0.188, 0.15, 0, fit.accent], [-0.031, 0.189, 0.151, 0], [0.05, 0.178, 0.136, 0], [0.15, 0.174, 0.13, 0], [0.25, 0.182, 0.134, 0.004], [0.33, 0.194, 0.128, 0.004], [0.385, 0.196, 0.106, -0.002], [0.425, 0.182, 0.088, -0.006], [0.45, 0.14, 0.078, -0.008], [0.472, 0.08, 0.068, -0.01]], fit.main, 0.004, 0.012, 0.8);
    m.tube([{ p: [0, H + 0.462, -0.009], rx: 0.1, rz: 0.083, w: torsoW(H + 0.46) }, { p: [0, H + 0.487, -0.006], rx: 0.066, rz: 0.062, w: torsoW(H + 0.475) }], fit.accent, { capA: 0.004, capB: 0.004, n: 24, pow: 0.8 });
  }
  m.tube([
    { p: [0, H + nk - 0.05, -0.008], rx: neckR + 0.014, rz: neckR + 0.008, w: w("chest") },
    { p: [0, H + nk - 0.01, -0.006], rx: neckR, rz: neckR, w: blend("chest", "neck", 0.4) },
    { p: [0, H + nk + 0.04, 0], rx: neckR - 0.002, rz: neckR, w: w("neck") },
    { p: [0, headY + 0.05, 0.004], rx: neckR, rz: neckR, w: w("head") },
  ], skin, { capA: 0.01, capB: 0.02 });

  // ---- Arms and legs ----
  const shY = chestY + B.clavY;
  const elY = shY - B.upper, wrY = elY - B.fore;
  const hipY = H, knY = H - B.thigh, anY = knY - B.shin;
  for (const s of ["L", "R"] as Side[]) {
    const k = sgn(s);
    const ax = k * B.shoulder;
    const armW = (y: number) => (y > elY - 0.06 ? blend(`arm${s}`, `fore${s}`, step(elY + 0.045, elY - 0.045, y)) : blend(`fore${s}`, `hand${s}`, step(wrY + 0.02, wrY - 0.012, y)));
    const arm = (rows: [y: number, r: number, rz?: number, color?: string][], color: string, cA: number, cB: number) =>
      m.tube(soften(rows.map(([y, r, rz = r, c]) => [y, r, rz, c] as [number, number, number, string | undefined])).map(([y, r, rz, c]): Ring => ({ p: [ax, y, -0.004], rx: r, rz, w: armW(y), color: c })), color, { n: 16, capA: cA, capB: cB });
    const R = f ? [0.033, 0.021] : [0.043, 0.028];
    const [r3, r4] = R as [number, number];
    arm([[f ? elY - 0.07 : wrY + 0.05, f ? r3 : r4 * 1.1], [f ? mix(elY, wrY, 0.75) : wrY + 0.03, mix(r3, r4, f ? 0.7 : 0.9)], [wrY + 0.01, r4], [wrY - 0.02, r4 * 1.08]], skin, 0.01, 0.012);
    if (f) {
      const e = elY - B.fore * 0.62;
      arm([[shY, 0.049, 0.053], [shY - 0.04, 0.051, 0.055], [shY - 0.09, 0.05, 0.051], [elY + 0.055, 0.047], [elY, 0.046], [elY - 0.05, 0.051], [e + 0.024, 0.056], [e + 0.023, 0.052, 0.052, fit.accent], [e, 0.046, 0.046, fit.accent]], fit.main, 0.05, 0.006);
    } else {
      arm([[elY + 0.09, 0.05], [elY, 0.049], [elY - 0.05, 0.052], [mix(elY, wrY, 0.7), 0.044], [wrY + 0.035, 0.037, 0.037], [wrY + 0.034, 0.041, 0.041, fit.accent], [wrY + 0.01, 0.038, 0.038, fit.accent]], fit.inner, 0.01, 0.006);
      arm([[shY, 0.062, 0.068], [shY - 0.045, 0.067, 0.071], [shY - 0.09, 0.071, 0.073], [elY + 0.076, 0.077, 0.077], [elY + 0.075, 0.079, 0.079, fit.accent], [elY + 0.055, 0.079, 0.079, fit.accent]], fit.main, 0.062, 0.006);
    }
    buildHand(m, w, s, ax, wrY, skin, f ? 0.94 : 1.12);

    const lx = k * B.hipW;
    const legW = (y: number) => (y > knY - 0.07 ? blend(`thigh${s}`, `shin${s}`, step(knY + 0.055, knY - 0.055, y)) : blend(`shin${s}`, `foot${s}`, step(anY + 0.03, anY - 0.02, y)));
    const leg = (rows: [y: number, r: number, z?: number, color?: string][], color: string, cA: number, cB: number, topW?: Weights) =>
      m.tube(soften(rows).map(([y, r, z = 0, c], i): Ring => ({ p: [lx, y, z], rx: r * 0.98, rz: r * 1.03, w: i === 0 && topW ? topW : legW(y), color: c })), color, { n: 18, capA: cA, capB: cB });
    if (f) {
      leg([[hipY - 0.06, 0.08, 0], [hipY - 0.14, 0.076, 0], [hipY - 0.24, 0.067, 0], [knY + 0.1, 0.06, 0]], skin, 0.02, 0.01);
      leg([[hipY - 0.02, 0.09], [hipY - 0.08, 0.096], [hipY - 0.12, 0.098], [hipY - 0.121, 0.1, 0, fit.accent], [hipY - 0.135, 0.1, 0, fit.accent]], fit.second, 0.07, 0.006);
      const t = knY + 0.13;
      leg([[t, 0.069, 0, fit.main], [t - 0.026, 0.068, 0, fit.main], [t - 0.027, 0.064, 0], [knY + 0.07, 0.058, 0], [knY, 0.05, 0.005], [knY - 0.05, 0.05, -0.002], [knY - 0.12, 0.054, -0.014], [knY - 0.2, 0.048, -0.014], [mix(knY, anY, 0.75), 0.037, -0.008], [anY + 0.04, 0.032, -0.004], [anY + 0.01, 0.033, -0.004]], fit.inner, 0.006, 0.02);
    } else {
      leg([[hipY - 0.02, 0.078, 0], [hipY - 0.1, 0.088, 0], [hipY - 0.26, 0.088, 0], [knY + 0.07, 0.081, 0], [knY, 0.076, 0.004], [knY - 0.07, 0.078, -0.002], [knY - 0.17, 0.077, -0.008], [mix(knY, anY, 0.72), 0.072, -0.008], [anY + 0.07, 0.056, -0.006], [anY + 0.069, 0.052, -0.006, fit.accent], [anY + 0.035, 0.048, -0.004, fit.accent]], fit.second, 0.075, 0.006);
      // Cargo pocket.
      m.blob([lx + k * 0.08, hipY - 0.27, 0.005], [0.016, 0.055, 0.05], fit.second, w(`thigh${s}`), { pow: 0.45, seg: 14 });
    }
    buildShoe(m, w, s, lx, anY, fit.shoe, fit.main, fit.accent, f ? 0.95 : 1.12, B.ankle);
  }

  // ---- Head ----
  const R = f ? 1.22 : 1.14;
  const HR = new Vector3(0.106, 0.127, 0.114).multiplyScalar(R);
  const HC = new Vector3(0, headY + 0.136, 0.01);
  const head = w("head");
  m.blob([HC.x, HC.y, HC.z], [HR.x, HR.y, HR.z], skin, head, { shape: headShape, seg: 36 });
  for (const k of [1, -1]) {
    m.blob([k * HR.x * 0.97, HC.y - 0.012, HC.z - 0.008], [0.013, 0.028, 0.019], skin, head, { seg: 12 });
    m.blob([k * (HR.x + 0.007), HC.y - 0.036, HC.z - 0.002], [0.006, 0.006, 0.006], fit.accent, head, { seg: 8, o: 0.4 });
  }

  const onHead = (az: number, el: number, r: number): Vector3 => {
    const a = az * MathUtils.DEG2RAD, e = el * MathUtils.DEG2RAD;
    const v = new Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
    headShape(v);
    return v.multiply(HR).multiplyScalar(r).add(HC);
  };
  const lock = (from: [number, number, number], to: [number, number, number], width: number, opts: { bow?: number; flat?: number; drop?: number } = {}) => {
    const N = 7;
    const pts: Vector3[] = [];
    const mid = new Vector3();
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = onHead(mix(from[0], to[0], t), mix(from[1], to[1], t), mix(from[2], to[2], t) + Math.sin(Math.PI * t) * (opts.bow ?? 0.05));
      if (opts.drop) p.y -= opts.drop * t * t;
      pts.push(p);
      mid.add(p);
    }
    mid.multiplyScalar(1 / (N + 1)).sub(HC).normalize();
    const widths = pts.map((_, i) => {
      const t = i / N;
      return width * (t < 0.3 ? mix(0.6, 1, t / 0.3) : Math.max(0.02, 1 - ((t - 0.3) / 0.7) ** 2.2));
    });
    m.strand(pts, widths, hair.base, () => head, { flat: opts.flat ?? 0.42, out: mid, tip: hair.tip });
  };
  const cap = (hairline: (az: number) => number, puff: number, nape: number) =>
    m.blob([HC.x, HC.y, HC.z], [HR.x, HR.y, HR.z], hair.base, head, {
      seg: 44, o: 0.7,
      shape: (v) => {
        const az = Math.abs(Math.atan2(v.x, v.z)) * MathUtils.RAD2DEG;
        const el = Math.asin(MathUtils.clamp(v.y, -1, 1)) * MathUtils.RAD2DEG;
        const line = az < 100 ? hairline(az) : nape;
        headShape(v);
        const inside = step(line - 3, line + 3, el);
        v.multiplyScalar(mix(0.9, puff + 0.05 * Math.max(0, v.y) + (v.z < 0 ? 0.03 : 0), inside));
      },
    });

  if (f) {
    cap((az) => mix(38, -22, step(35, 82, az)), 1.075, -32);
    // Fringe, face-framing locks, then a high ponytail with its own swing.
    for (const [az, end, el, wd] of [[-34, -40, 2, 0.03], [-20, -25, 9, 0.03], [-7, -11, 12, 0.028], [7, 5, 13, 0.027], [20, 23, 9, 0.03], [34, 41, 2, 0.03]] as const)
      lock([az * 0.55, 66, 1.09], [end, el, 1.1], wd);
    for (const k of [1, -1]) {
      lock([k * 40, 52, 1.07], [k * 68, -44, 1.13], 0.03, { bow: 0.07, drop: 0.03 });
      lock([k * 56, 48, 1.07], [k * 86, -62, 1.2], 0.026, { bow: 0.06, drop: 0.07 });
    }
    const t0 = rig.world("tail0");
    m.blob([0, t0.y + 0.03, t0.z - 0.012], [0.036, 0.03, 0.034], fit.accent, w("tail0"), { seg: 16, q: new Quaternion().setFromEuler(new Euler(-0.8, 0, 0)) });
    const pts: Vector3[] = [], widths: number[] = [];
    const N = 13;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const up = Math.sin(Math.min(1, t * 4) * Math.PI * 0.5);
      pts.push(new Vector3(0, t0.y + 0.03 + 0.05 * Math.sin(Math.min(1, t * 3.4) * Math.PI) - Math.max(0, t - 0.1) * 0.46, t0.z - 0.02 - 0.075 * up + Math.max(0, t - 0.6) * 0.05));
      widths.push(t < 0.35 ? mix(0.024, 0.06, step(0, 0.35, t)) : Math.max(0.003, 0.06 * (1 - ((t - 0.35) / 0.65) ** 2.4)));
    }
    const tailW = (t: number): Weights => {
      const x = MathUtils.clamp((t - 0.12) * 4.2, 0, 3);
      const i = Math.min(2, Math.floor(x));
      return blend(`tail${i}`, `tail${i + 1}`, step(0, 1, x - i));
    };
    m.strand(pts, widths, hair.base, tailW, { flat: 0.72, out: new Vector3(0, 0, -1), n: 12, tip: hair.tip });
  } else {
    cap((az) => mix(44, 2, step(40, 84, az)), 1.05, -24);
    // Soft two-block cut: full on top with a parted fringe, short at the sides.
    for (const [az, end, el, wd] of [[-14, -52, 4, 0.034], [-6, -34, 9, 0.034], [0, -17, 17, 0.03], [8, 14, 14, 0.032], [14, 32, 8, 0.034], [18, 52, 3, 0.034]] as const)
      lock([az, 76, 1.12], [end, el, 1.12], wd, { bow: 0.13, flat: 0.5 });
    for (const k of [1, -1]) {
      lock([k * 30, 74, 1.12], [k * 74, 4, 1.12], 0.036, { bow: 0.13, flat: 0.5 });
      lock([k * 55, 74, 1.12], [k * 98, 2, 1.12], 0.038, { bow: 0.13, flat: 0.5 });
      lock([k * 85, 74, 1.12], [k * 124, -2, 1.11], 0.04, { bow: 0.13, flat: 0.5 });
      lock([k * 120, 76, 1.12], [k * 150, -10, 1.11], 0.042, { bow: 0.13, flat: 0.5 });
      lock([k * 160, 78, 1.12], [k * 172, -18, 1.1], 0.042, { bow: 0.12, flat: 0.5 });
    }
  }

  // ---- Face decal ----
  const face = new PlaneGeometry(1, 1, 24, 24);
  const pos = face.getAttribute("position"), uv = face.getAttribute("uv");
  for (let i = 0; i < pos.count; i++) {
    const az = pos.getX(i) * 136, el = pos.getY(i) * 128 - 6;
    const p = onHead(az, el, 1.008).sub(HC);
    uv.setXY(i, p.x / (2 * HR.x) + 0.5, p.y / (2 * HR.y) + 0.5);
    // Head-bone space, because the face rides on the head bone.
    pos.setXYZ(i, p.x, p.y + HC.y - headY, p.z + HC.z + 0.002);
  }
  face.computeVertexNormals();
  return { body: m.build(), face };
}

function buildHand(m: MeshBuilder, w: (n: string) => Weights, s: Side, x: number, y: number, skin: string, k: number): void {
  const g = sgn(s);
  m.blob([x, y - 0.046, 0.002], [0.0155 * k, 0.044, 0.034 * k], skin, w(`hand${s}`), { pow: 0.72, seg: 16 });
  const finger = (b: string, z: number, y0: number, l1: number, l2: number, r: number, rz = r) => {
    m.tube([{ p: [x, y0 + 0.012, z], rx: r, rz, w: w(`${b}1${s}`) }, { p: [x, y0 - l1, z], rx: r * 0.96, rz: rz * 0.96, w: w(`${b}1${s}`) }], skin, { n: 10, capA: r, capB: r * 0.9 });
    m.tube([{ p: [x, y0 - l1, z], rx: r * 0.96, rz: rz * 0.96, w: w(`${b}2${s}`) }, { p: [x, y0 - l1 - l2, z], rx: r * 0.8, rz: rz * 0.82, w: w(`${b}2${s}`) }], skin, { n: 10, capA: r * 0.9, capB: r * 0.8 });
  };
  finger("idx", 0.024, y - 0.082, 0.036, 0.03, 0.0088 * k);
  finger("mid", 0.004, y - 0.086, 0.04, 0.032, 0.009 * k);
  finger("ring", -0.019, y - 0.082, 0.035, 0.03, 0.0088 * k, 0.0145 * k);
  const tx = x - g * 0.006, tz = 0.03, ty = y - 0.03;
  m.tube([{ p: [tx, ty + 0.004, tz], rx: 0.0105 * k, rz: 0.0115 * k, w: w(`th1${s}`) }, { p: [tx, ty - 0.036, tz], rx: 0.009 * k, rz: 0.0095 * k, w: w(`th1${s}`) }], skin, { n: 10, capA: 0.009, capB: 0.007 });
  m.tube([{ p: [tx, ty - 0.036, tz], rx: 0.009 * k, rz: 0.0095 * k, w: w(`th2${s}`) }, { p: [tx, ty - 0.058, tz], rx: 0.0075 * k, rz: 0.008 * k, w: w(`th2${s}`) }], skin, { n: 10, capA: 0.007, capB: 0.007 });
}

function buildShoe(m: MeshBuilder, w: (n: string) => Weights, s: Side, x: number, ankleY: number, shoe: string, main: string, accent: string, k: number, ankle: number): void {
  const floor = ankleY - ankle;
  const foot = w(`foot${s}`), toe = w(`toe${s}`);
  const both: Weights = [[boneIndex(`foot${s}`), 0.5], [boneIndex(`toe${s}`), 0.5]];
  const wAt = (z: number) => (z < 0.08 ? foot : z < 0.115 ? both : toe);
  // Built as rings from heel to toe, so the front can bend at the ball of the foot.
  const shell = (rows: [z: number, half: number, top: number, bottom: number][], color: string, pow: number) => {
    const pts = rows.map(([z, half, top, bottom]) => ({ z, half, cy: (top + bottom) / 2, hh: (top - bottom) / 2 }));
    m.tubeZ(pts.map((p) => ({ p: [x, floor + p.cy, p.z] as [number, number, number], rx: p.half, rz: p.hh, w: wAt(p.z) })), color, pow);
  };
  shell([[-0.066, 0.026 * k, 0.03, 0.002], [-0.058, 0.036 * k, 0.034, 0], [0, 0.038 * k, 0.034, 0], [0.05, 0.043 * k, 0.034, 0], [0.1, 0.048 * k, 0.034, 0], [0.14, 0.044 * k, 0.034, 0.002], [0.165, 0.032 * k, 0.034, 0.008], [0.176, 0.016 * k, 0.03, 0.014]], "#ffffff", 0.5);
  shell([[-0.06, 0.024 * k, 0.085, 0.03], [-0.052, 0.033 * k, 0.1, 0.03], [0, 0.036 * k, 0.098, 0.03], [0.04, 0.037 * k, 0.086, 0.03], [0.09, 0.041 * k, 0.07, 0.03], [0.13, 0.038 * k, 0.06, 0.03], [0.155, 0.028 * k, 0.05, 0.03], [0.166, 0.014 * k, 0.042, 0.03]], shoe, 0.7);
  m.tube([{ p: [x, floor + 0.08, -0.008], rx: 0.042 * k, rz: 0.05 * k, w: foot }, { p: [x, floor + 0.118, -0.008], rx: 0.045 * k, rz: 0.049 * k, w: foot }], main, { capA: 0.004, capB: 0.004, n: 16 });
  m.blob([x + sgn(s) * 0.036 * k, floor + 0.062, 0.03], [0.006, 0.01, 0.03], accent, foot, { seg: 10, o: 0 });
  m.blob([x, floor + 0.083, 0.052], [0.02 * k, 0.012, 0.03], main, foot, { seg: 12, o: 0.3, q: new Quaternion().setFromEuler(new Euler(0.28, 0, 0)) });
}
