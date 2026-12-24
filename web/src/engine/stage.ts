import {
  AdditiveBlending, CanvasTexture, CircleGeometry, Color, ConeGeometry, DirectionalLight, DoubleSide, DynamicDrawUsage, Group, HemisphereLight,
  InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, RepeatWrapping, type Scene,
  ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3,
} from "three";

export type Place = "studio" | "show";

const NEON = ["#ff4fa0", "#8b5cff", "#35c9ff", "#ffd23f", "#4dffc3"];

function floorTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 256);
    // Sprung practice-room boards.
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "rgba(120,80,170,0.05)" : "rgba(120,80,170,0.1)";
      g.fillRect(0, i * 32, 256, 32);
      g.fillStyle = "rgba(90,50,140,0.16)";
      g.fillRect(0, i * 32, 256, 1.5);
      g.fillRect((i * 97) % 256, i * 32, 1.5, 32);
    }
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(9, 9);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A bright practice room for editing, and a concert stage for the show. */
export class Stage {
  readonly group = new Group();
  readonly background = new Color();
  private readonly sky = new HemisphereLight("#ffffff", "#cdb4ff", 1.6);
  private readonly sun = new DirectionalLight("#fff4e6", 2.2);
  private readonly rimA = new DirectionalLight("#ff4fa0", 0);
  private readonly rimB = new DirectionalLight("#35c9ff", 0);
  private readonly floor: Mesh<CircleGeometry, MeshLambertMaterial>;
  private readonly marks = new Group();
  private readonly show = new Group();
  private readonly tiles: ShaderMaterial;
  private readonly screen: ShaderMaterial;
  private readonly beams: { mesh: Mesh<ConeGeometry, MeshBasicMaterial>; phase: number; side: number }[] = [];
  private readonly sticks: InstancedMesh;
  private readonly stickAt: { x: number; y: number; z: number; phase: number }[] = [];
  private readonly confetti: InstancedMesh;
  private readonly bits: { p: Vector3; v: Vector3; spin: number }[] = [];
  private confettiFor = 0;
  private mix = 0;
  private place: Place = "studio";
  private dark = false;

  constructor(scene: Scene) {
    this.sun.position.set(1.6, 4.2, 3.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.radius = 4;
    this.sun.shadow.bias = -0.0008;
    const cam = this.sun.shadow.camera;
    cam.left = -3.4; cam.right = 3.4; cam.top = 3; cam.bottom = -3; cam.near = 0.5; cam.far = 12;
    this.rimA.position.set(-3, 2.4, -2.4);
    this.rimB.position.set(3, 2.4, -2.4);
    this.group.add(this.sky, this.sun, this.rimA, this.rimB);

    this.floor = new Mesh(new CircleGeometry(9, 64), new MeshLambertMaterial({ map: floorTexture() }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.group.add(this.floor);

    // Tape cross at centre stage.
    for (const r of [Math.PI / 4, -Math.PI / 4]) {
      const tape = new Mesh(new PlaneGeometry(0.34, 0.035), new MeshBasicMaterial({ color: "#ff4fa0", transparent: true, opacity: 0.75 }));
      tape.rotation.set(-Math.PI / 2, 0, r);
      tape.position.y = 0.003;
      this.marks.add(tape);
    }
    this.group.add(this.marks);

    this.tiles = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { beat: { value: 0 }, on: { value: 0 } },
      vertexShader: "varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `
        varying vec2 v; uniform float beat; uniform float on;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
        vec3 neon(float t){ return 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.95, 0.62, 0.28))); }
        void main(){
          vec2 g = v / 0.62; vec2 c = floor(g); vec2 f = abs(fract(g) - 0.5);
          float edge = smoothstep(0.5, 0.47, max(f.x, f.y));
          float b = floor(beat); float p = fract(beat);
          float r = length(c * 0.62 + 0.31);
          float ring = smoothstep(0.75, 0.0, abs(r - p * 4.6));
          float pick = step(0.72, h(c + b * 7.0)) * (1.0 - p);
          float glow = edge * (0.05 + ring * 0.34 * (1.0 - p) + pick * 0.36);
          float fade = smoothstep(4.4, 2.2, length(v));
          gl_FragColor = vec4(neon(h(c + b) * 0.45 + b * 0.09) * glow * fade * on, 1.0);
        }`,
    });
    const glow = new Mesh(new PlaneGeometry(9.3, 9.3), this.tiles);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.004;
    this.show.add(glow);

    this.screen = new ShaderMaterial({
      uniforms: { beat: { value: 0 }, on: { value: 0 } },
      vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `
        varying vec2 v; uniform float beat; uniform float on;
        float h(float n){ return fract(sin(n * 78.233) * 43758.5453); }
        vec3 neon(float t){ return 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.95, 0.62, 0.28))); }
        void main(){
          float n = 82.0; float x = floor(v.x * n); float b = floor(beat * 2.0); float p = fract(beat * 2.0);
          float mid = 1.0 - abs(v.x - 0.5) * 1.5;
          float a = mix(h(x + b * 3.1), h(x + (b + 1.0) * 3.1), p) * 0.62 * mid + 0.1 * (1.0 - fract(beat));
          vec2 cell = vec2(fract(v.x * n), fract(v.y * 20.0));
          float dot_ = step(0.12, cell.x) * step(cell.x, 0.88) * step(0.16, cell.y);
          float lit = step(v.y, a + 0.08) * dot_;
          vec3 base = mix(vec3(0.09, 0.03, 0.2), vec3(0.24, 0.06, 0.36), v.y);
          vec3 col = base + neon(v.y * 0.5 + v.x * 0.35 + floor(beat) * 0.05) * lit * 0.72;
          gl_FragColor = vec4(col * on, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const wall = new Mesh(new PlaneGeometry(26, 4.4), this.screen);
    wall.position.set(0, 2.1, -4.1);
    this.show.add(wall);

    const cone = new ConeGeometry(0.75, 6.5, 20, 1, true);
    cone.translate(0, -3.25, 0);
    for (let i = 0; i < 6; i++) {
      const mat = new MeshBasicMaterial({ color: NEON[i % NEON.length], transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
      const mesh = new Mesh(cone, mat);
      mesh.position.set((i - 2.5) * 1.5, 5.4, -3.2);
      this.show.add(mesh);
      this.beams.push({ mesh, phase: i * 0.7, side: i < 3 ? 1 : -1 });
    }

    // The crowd: a sea of light sticks below the front of the stage.
    const n = 150;
    this.sticks = new InstancedMesh(new SphereGeometry(0.05, 8, 6), new MeshBasicMaterial({ color: "#ffffff" }), n);
    this.sticks.instanceMatrix.setUsage(DynamicDrawUsage);
    this.sticks.frustumCulled = false;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 * 21.3;
      const row = i % 5;
      this.stickAt.push({ x: ((i * 0.618) % 1 - 0.5) * 9, y: -0.35 - row * 0.05, z: 2.9 + row * 0.34, phase: a });
      this.sticks.setColorAt(i, new Color(NEON[i % 3 === 0 ? 0 : i % NEON.length]));
    }
    this.show.add(this.sticks);

    this.confetti = new InstancedMesh(new PlaneGeometry(0.05, 0.08), new MeshBasicMaterial({ side: DoubleSide }), 140);
    this.confetti.frustumCulled = false;
    this.confetti.visible = false;
    for (let i = 0; i < 140; i++) {
      this.confetti.setColorAt(i, new Color(NEON[i % NEON.length]));
      this.bits.push({ p: new Vector3(), v: new Vector3(), spin: 0 });
    }
    this.show.add(this.confetti);
    this.show.visible = false;
    this.group.add(this.show);
    scene.add(this.group);
    this.paint();
  }

  setDark(d: boolean): void {
    this.dark = d;
    this.paint();
  }

  /** Change place at once, or let `update` fade across. */
  go(place: Place, now = false): void {
    this.place = place;
    if (now) this.mix = place === "show" ? 1 : 0;
    this.paint();
  }

  party(): void {
    this.confettiFor = 5;
    this.confetti.visible = true;
    for (const b of this.bits) {
      b.p.set((Math.random() - 0.5) * 5, 2.6 + Math.random() * 2.2, -1.6 + Math.random() * 2.6);
      b.v.set((Math.random() - 0.5) * 0.5, -0.5 - Math.random() * 0.5, 0);
      b.spin = Math.random() * 9;
    }
  }

  private paint(): void {
    const m = this.mix;
    const room = new Color(this.dark ? "#3a2466" : "#e2d2fa");
    const boards = new Color(this.dark ? "#7357a8" : "#f4ebff");
    this.background.copy(room).lerp(new Color("#0d0620"), m);
    this.floor.material.color.copy(boards).lerp(new Color("#231046"), m);
    this.sky.intensity = MathUtils.lerp(1.6, 0.85, m);
    this.sky.color.set("#ffffff").lerp(new Color("#d9c4ff"), m);
    this.sun.intensity = MathUtils.lerp(2.2, 1.6, m);
    this.rimA.intensity = m * 2.4;
    this.rimB.intensity = m * 2.4;
    this.show.visible = m > 0.01;
    this.marks.visible = m < 0.6;
    this.tiles.uniforms.on!.value = m;
    this.screen.uniforms.on!.value = m;
  }

  update(beat: number, dt: number, moving: boolean): void {
    const goal = this.place === "show" ? 1 : 0;
    if (this.mix !== goal) {
      this.mix = MathUtils.clamp(this.mix + Math.sign(goal - this.mix) * dt * 2.6, 0, 1);
      this.paint();
    }
    if (this.mix <= 0.01) return;
    const p = beat - Math.floor(beat);
    const hit = moving ? (1 - p) ** 2 : 0.25;
    this.tiles.uniforms.beat!.value = beat;
    this.screen.uniforms.beat!.value = beat;
    this.rimA.intensity = this.mix * (1.3 + hit * 1.3);
    this.rimB.intensity = this.mix * (1.3 + (1 - hit) * 1);
    for (const b of this.beams) {
      const w = beat * Math.PI * 0.25 + b.phase;
      b.mesh.rotation.set(0.42 + 0.1 * Math.sin(w * 0.5), 0, b.side * (0.12 + 0.42 * Math.sin(w)));
      b.mesh.material.opacity = this.mix * (0.07 + 0.1 * hit);
    }
    const m = new Matrix4();
    this.stickAt.forEach((s, i) => {
      const sway = Math.sin(beat * Math.PI + (i % 7) * 0.12) * 0.1;
      const up = moving ? Math.abs(Math.sin(beat * Math.PI + s.phase * 0.02)) * 0.09 : 0;
      this.sticks.setMatrixAt(i, m.makeTranslation(s.x + sway, s.y + up, s.z));
    });
    this.sticks.instanceMatrix.needsUpdate = true;

    if (this.confettiFor > 0) {
      this.confettiFor -= dt;
      const q = new Quaternion(), one = new Vector3(1, 1, 1), axis = new Vector3(0.6, 0.5, 0.62);
      this.bits.forEach((b, i) => {
        b.p.addScaledVector(b.v, dt);
        b.p.x += Math.sin(b.spin + b.p.y * 3) * dt * 0.25;
        if (b.p.y < 0.01) b.p.y = 0.01;
        else b.spin += dt * 5;
        this.confetti.setMatrixAt(i, m.compose(b.p, q.setFromAxisAngle(axis, b.spin), one));
      });
      this.confetti.instanceMatrix.needsUpdate = true;
      if (this.confettiFor <= 0) this.confetti.visible = false;
    }
  }

  dispose(): void {
    this.group.traverse((o) => {
      if (o instanceof Mesh) {
        (o.geometry as { dispose(): void }).dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) (m as { dispose(): void }).dispose();
      }
    });
    this.floor.material.map?.dispose();
    this.sun.shadow.map?.dispose();
  }
}
