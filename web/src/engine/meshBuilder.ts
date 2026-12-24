import { BufferAttribute, BufferGeometry, Color, Quaternion, Vector3 } from "three";

export type Weights = [bone: number, weight: number][];
export interface Ring {
  /** Centre of the ring in rest-pose world space. */
  p: [number, number, number];
  rx: number;
  rz: number;
  w: Weights;
  color?: string;
  /** Outline strength at this ring, 0 to 1. */
  o?: number;
}

const srgb = (c: string) => new Color(c);

/** Collects skinned shapes into one geometry, so a whole dancer is a single draw. */
export class MeshBuilder {
  private pos: number[] = [];
  private col: number[] = [];
  private si: number[] = [];
  private sw: number[] = [];
  private out: number[] = [];
  private idx: number[] = [];

  get count(): number {
    return this.pos.length / 3;
  }

  private vert(v: Vector3, c: Color, w: Weights, o: number): number {
    this.pos.push(v.x, v.y, v.z);
    this.col.push(c.r, c.g, c.b);
    const total = w.reduce((a, [, x]) => a + x, 0) || 1;
    for (let i = 0; i < 4; i++) {
      this.si.push(w[i]?.[0] ?? 0);
      this.sw.push((w[i]?.[1] ?? 0) / total);
    }
    this.out.push(o);
    return this.count - 1;
  }

  /** A tube through rings that stay level (for limbs and the body), rounded shut at both ends. */
  tube(rings: Ring[], color: string, opts: { n?: number; capA?: number; capB?: number; pow?: number } = {}): void {
    const n = opts.n ?? 16;
    const pow = opts.pow ?? 1;
    const full: Ring[] = [];
    const first = rings[0] as Ring;
    const last = rings[rings.length - 1] as Ring;
    const dirA = Math.sign(first.p[1] - (rings[1] as Ring).p[1]) || 1;
    const cap = (r: Ring, h: number, dir: number): Ring[] =>
      [0.45, 0.8, 0.97].map((t) => ({ ...r, p: [r.p[0], r.p[1] + dir * h * t, r.p[2]] as [number, number, number], rx: r.rx * Math.sqrt(1 - t * t), rz: r.rz * Math.sqrt(1 - t * t) }));
    if (opts.capA) full.push(...cap(first, opts.capA, dirA).reverse());
    full.push(...rings);
    if (opts.capB) full.push(...cap(last, opts.capB, -dirA));
    const rows: number[][] = full.map((r) => {
      const c = srgb(r.color ?? color);
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = Math.sign(ca) * Math.abs(ca) ** pow, z = Math.sign(sa) * Math.abs(sa) ** pow;
        return this.vert(new Vector3(r.p[0] + r.rx * x, r.p[1], r.p[2] + r.rz * z), c, r.w, r.o ?? 1);
      });
    });
    const flip = dirA < 0;
    for (let j = 0; j < rows.length - 1; j++) this.stitch(rows[j] as number[], rows[j + 1] as number[], !flip);
    this.fan(rows[0] as number[], full[0] as Ring, color, !flip);
    this.fan(rows[rows.length - 1] as number[], full[full.length - 1] as Ring, color, flip);
  }

  /** Like `tube`, but the rings stand upright along Z (rz is the half height). */
  tubeZ(rings: Ring[], color: string, pow = 1, n = 16): void {
    const c = srgb(color);
    const rows = rings.map((r) => Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      return this.vert(new Vector3(r.p[0] + r.rx * Math.sign(ca) * Math.abs(ca) ** pow, r.p[1] + r.rz * Math.sign(sa) * Math.abs(sa) ** pow, r.p[2]), c, r.w, r.o ?? 1);
    }));
    for (let j = 0; j < rows.length - 1; j++) this.stitch(rows[j] as number[], rows[j + 1] as number[], true);
    this.fan(rows[0] as number[], rings[0] as Ring, color, true);
    this.fan(rows[rows.length - 1] as number[], rings[rings.length - 1] as Ring, color, false);
  }

  private stitch(a: number[], b: number[], flip: boolean): void {
    const n = a.length;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const [p, q, r, s] = [a[i], a[k], b[i], b[k]] as [number, number, number, number];
      if (flip) this.idx.push(p, q, r, q, s, r);
      else this.idx.push(p, r, q, q, r, s);
    }
  }

  private fan(row: number[], r: Ring, color: string, flip: boolean): void {
    const c = this.vert(new Vector3(...r.p), srgb(r.color ?? color), r.w, r.o ?? 1);
    row.forEach((v, i) => {
      const k = row[(i + 1) % row.length] as number;
      if (flip) this.idx.push(c, k, v);
      else this.idx.push(c, v, k);
    });
  }

  /** A ball, egg or rounded box (`pow` under 1 squares it off), optionally bent by `shape`. */
  blob(
    c: [number, number, number], r: [number, number, number], color: string, w: Weights,
    opts: { pow?: number; q?: Quaternion; shape?: (v: Vector3) => void; seg?: number; colorAt?: (v: Vector3) => string | null; o?: number } = {},
  ): void {
    const pow = opts.pow ?? 1;
    const n = opts.seg ?? 20;
    const m = Math.round(n * 0.7);
    const sp = (x: number) => Math.sign(x) * Math.abs(x) ** pow;
    const rows: number[][] = [];
    for (let j = 0; j <= m; j++) {
      const phi = (j / m) * Math.PI;
      const row: number[] = [];
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2;
        const v = new Vector3(sp(Math.sin(phi)) * sp(Math.cos(th)), sp(Math.cos(phi)), sp(Math.sin(phi)) * sp(Math.sin(th)));
        opts.shape?.(v);
        const cc = opts.colorAt?.(v) ?? color;
        v.set(v.x * r[0], v.y * r[1], v.z * r[2]);
        if (opts.q) v.applyQuaternion(opts.q);
        v.add(new Vector3(...c));
        row.push(this.vert(v, srgb(cc), w, opts.o ?? 1));
      }
      rows.push(row);
    }
    for (let j = 0; j < m; j++) this.stitch(rows[j] as number[], rows[j + 1] as number[], true);
  }

  /** A curved, tapering strand: hair locks and the ponytail. `flat` thins it along its facing side. */
  strand(
    pts: Vector3[], widths: number[], color: string, weightAt: (t: number) => Weights,
    opts: { flat?: number; out?: Vector3; n?: number; tip?: string } = {},
  ): void {
    const n = opts.n ?? 8;
    const flat = opts.flat ?? 0.45;
    const base = srgb(color), tip = srgb(opts.tip ?? color);
    const rows: number[][] = [];
    pts.forEach((p, j) => {
      const t = j / (pts.length - 1);
      const tan = (pts[Math.min(j + 1, pts.length - 1)] as Vector3).clone().sub(pts[Math.max(0, j - 1)] as Vector3).normalize();
      const facing = (opts.out ?? new Vector3(0, 0, 1)).clone();
      facing.addScaledVector(tan, -facing.dot(tan)).normalize();
      const side = tan.clone().cross(facing).normalize();
      const w = widths[j] ?? 0.001;
      const c = base.clone().lerp(tip, t * t);
      rows.push(Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return this.vert(p.clone().addScaledVector(side, Math.cos(a) * w).addScaledVector(facing, Math.sin(a) * w * flat), c, weightAt(t), 0.8);
      }));
    });
    for (let j = 0; j < rows.length - 1; j++) this.stitch(rows[j] as number[], rows[j + 1] as number[], false);
    const capRow = (row: number[], p: Vector3, w: Weights, c: Color, flip: boolean) => {
      const v = this.vert(p, c, w, 0.8);
      row.forEach((a, i) => {
        const b = row[(i + 1) % n] as number;
        if (flip) this.idx.push(v, b, a);
        else this.idx.push(v, a, b);
      });
    };
    capRow(rows[0] as number[], pts[0] as Vector3, weightAt(0), base, false);
    capRow(rows[rows.length - 1] as number[], pts[pts.length - 1] as Vector3, weightAt(1), tip, true);
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute("color", new BufferAttribute(new Float32Array(this.col), 3));
    g.setAttribute("skinIndex", new BufferAttribute(new Uint16Array(this.si), 4));
    g.setAttribute("skinWeight", new BufferAttribute(new Float32Array(this.sw), 4));
    g.setAttribute("ink", new BufferAttribute(new Float32Array(this.out), 1));
    g.setIndex(this.idx);
    g.computeVertexNormals();
    return g;
  }
}
