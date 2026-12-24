/**
 * Original backing tracks, played live from small patterns. One clock drives
 * both the sound and the dancers, so a move always lands on its beat.
 */
type Row = string;
interface Track {
  name: string;
  note: string;
  bpm: number;
  /** One bar each, 16 steps, x for a hit. */
  kick: Row; snare: Row; clap: Row; hat: Row; open: Row;
  /** Four bars of chords, as semitones above the root note. */
  root: number;
  chords: number[][];
  bass: Row;
  bassOct: number;
  chordHits: Row;
  /** 64 steps: scale notes 0 to 9 and a to f, a dot holds, a dash rests. */
  lead: string;
  scale: number[];
  wave: OscillatorType;
  pad: boolean;
  /** Steps in a bar when it is not 16. A waltz has 12. */
  bar?: number;
  /** How late the off-beats come, in steps. */
  swing?: number;
}

export const TRACKS: Track[] = [
  {
    name: "Bubble Pop", note: "Bright and bouncy", bpm: 116,
    kick: "x...x...x...x...", snare: "", clap: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", open: "..x...x...x...x.",
    root: 57, chords: [[-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9], [0, 3, 7, 10]], bass: "x..x..x.x..x..x.", bassOct: -24, chordHits: "x..x..x...x..x..",
    lead: "7-7-5-7-9---7-5-7-7-5-3-5-------7-7-5-7-9---a-9-7-5-3-5-7-------", scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19], wave: "square", pad: false,
  },
  {
    name: "Midnight Crew", note: "Heavy and dark", bpm: 140,
    kick: "x.....x...x.....", snare: "........x.......", clap: "........x.......", hat: "x.x.x.xxx.x.xxx.", open: "..............x.",
    root: 52, chords: [[0, 7, 12], [0, 7, 12], [-4, 3, 8], [-2, 5, 10]], bass: "x.....x...x...x.", bassOct: -24, chordHits: "x...............",
    lead: "0--0--3-2---0---0--0--3-5---3---0--0--3-2---0---7---5---3---2---", scale: [0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17, 19], wave: "sawtooth", pad: true,
  },
  {
    name: "Retro Lights", note: "Disco with a night-drive feel", bpm: 122,
    kick: "x...x...x...x...", snare: "....x.......x...", clap: "", hat: "..x...x...x...x.", open: "..x...x...x...x.",
    root: 53, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], bass: "x.x.x.x.x.x.x.x.", bassOct: -24, chordHits: "..x...x...x..x..",
    lead: "4---6---7---6-4-2---4---5-------4---6---7---9-7-6-7-6-4-2-------", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "triangle", pad: true,
  },
  {
    name: "Just the beat", note: "Drums only, for practice", bpm: 110,
    kick: "x...x...x...x...", snare: "", clap: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", open: "",
    root: 57, chords: [], bass: "", bassOct: -24, chordHits: "", lead: "", scale: [], wave: "sine", pad: false,
  },
  {
    name: "Swing Club", note: "Hot jazz for the Charleston", bpm: 128, swing: 0.6,
    kick: "x...x...x...x...", snare: "", clap: "....x.......x...", hat: "x...x.x.x...x.x.", open: "",
    root: 55, chords: [[0, 4, 7, 9], [-3, 1, 4, 7], [-10, -7, -3, 0], [-5, -1, 2, 5]], bass: "x...x...x...x...", bassOct: -12, chordHits: "....x.......x.x.",
    lead: "4-5-4---2-4-6-7-9---7-6-5-------3-5-7---8-7-5-3-4---1-3-4-------", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "square", pad: false,
  },
  {
    name: "Paper Moon Waltz", note: "Three beats to the bar", bpm: 96, bar: 12,
    kick: "x...........", snare: "", clap: "", hat: "....x...x...", open: "",
    root: 53, chords: [[0, 4, 7], [-3, 0, 4], [-10, -7, -3], [-5, -1, 2, 5]], bass: "x...........", bassOct: -12, chordHits: "....x...x...",
    lead: "4-------6---7-----6-5---5-------3---4-----3-1---", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "triangle", pad: true,
  },
  {
    name: "Latin Nights", note: "Warm and rolling, for the cha-cha", bpm: 116,
    kick: "x...x...x...x...", snare: "", clap: "..x...x.......xx", hat: "x.xxx.xxx.xxx.xx", open: "",
    root: 57, chords: [[0, 3, 7, 10], [-7, -4, 0, 3], [-5, -1, 2, 5], [0, 3, 7]], bass: "x..x..x.x..x..x.", bassOct: -24, chordHits: "x..x..x...x.x...",
    lead: "4---4-5-4-3-2---3---3-4-3-2-1---6---6-7-6-4-3-1-2---0---2-------", scale: [0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17, 19], wave: "square", pad: false,
  },
  {
    name: "Sock Hop", note: "Sixties rock and roll", bpm: 152, swing: 0.25,
    kick: "x...x.x.x...x...", snare: "....x.......x...", clap: "....x.......x.x.", hat: "x.x.x.x.x.x.x.x.", open: "",
    root: 52, chords: [[0, 4, 7, 9], [5, 9, 12, 14], [0, 4, 7, 10], [7, 11, 14, 17]], bass: "x.x.x.x.x.x.x.x.", bassOct: -12, chordHits: "..x...x...x...x.",
    lead: "4-4-6---5-4-2---5-5-7---6-5-3---4-4-6---5-4-2-0-1---3---4-------", scale: [0, 2, 4, 5, 7, 9, 10, 12, 14, 16, 17, 19], wave: "sawtooth", pad: false,
  },
  {
    name: "Cabaret Gallop", note: "Fast and cheeky, for high kicks", bpm: 156,
    kick: "x...x...x...x...", snare: "..x...x...x...x.", clap: "", hat: "x.x.x.x.x.x.x.x.", open: "",
    root: 55, chords: [[0, 4, 7], [-5, -1, 2, 5], [-7, -3, 0], [-5, -1, 2, 5]], bass: "x...x...x...x...", bassOct: -12, chordHits: "..x...x...x...x.",
    lead: "7-6-7-4-2-4-7---8-7-8-6-4-6-8---9-8-7-5-3-5-7-9-8-6-4-6-7-------", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "square", pad: false,
  },
  {
    name: "Block Party", note: "Old-school hip-hop break", bpm: 104,
    kick: "x.x.......x..x..", snare: "....x.......x...", clap: "", hat: "x.x.x.x.x.x.x.xx", open: "......x.........",
    root: 52, chords: [[0, 3, 7, 10], [0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9]], bass: "x..x......x..x..", bassOct: -12, chordHits: "......x.......x.",
    lead: "0---2-3---0-----0---2-3---5-----7---5-3---2-----3---2-0---------", scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19], wave: "square", pad: false,
  },
  {
    name: "Café Tango", note: "Sharp and dramatic", bpm: 116,
    kick: "x...x...x...x.x.", snare: "..............x.", clap: "", hat: "", open: "",
    root: 57, chords: [[0, 3, 7], [-7, -4, 0], [-5, -1, 2], [0, 3, 7]], bass: "x...x...x...x.x.", bassOct: -24, chordHits: "x...x...x...x...",
    lead: "7---6-7-8-7-4---5---4-5-6-5-3---6---5-4-3-2-1---4-3-2-1-0-------", scale: [0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17, 19], wave: "sawtooth", pad: false,
  },
  {
    name: "Barn Dance", note: "Country and polka", bpm: 114,
    kick: "x...x...x...x...", snare: "..x...x...x...x.", clap: "", hat: "x.x.x.x.x.x.x.x.", open: "",
    root: 55, chords: [[0, 4, 7], [5, 9, 12], [-5, -1, 2], [0, 4, 7]], bass: "x...x...x...x...", bassOct: -24, chordHits: "..x...x...x...x.",
    lead: "4-5-7-5-4-2-4---5-6-7-6-5-3-5---6-7-8-7-6-4-6---7-6-5-4-2-1-0---", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "triangle", pad: false,
  },
  {
    name: "Festival Drums", note: "Big drums for Bhangra and Bollywood", bpm: 108, swing: 0.2,
    kick: "x..x..x.x..x..x.", snare: "..x..x....x..x..", clap: "....x.......x...", hat: "x.xxx.xxx.xxx.xx", open: "",
    root: 50, chords: [[0, 7, 12], [0, 7, 12], [-2, 5, 10], [0, 7, 12]], bass: "x..x..x.x..x..x.", bassOct: -12, chordHits: "x.......x.......",
    lead: "4-4-5-4-2-4-----5-5-6-5-4-5-----7-7-6-5-4-2-4---5-4-2-1-0-------", scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19], wave: "sawtooth", pad: false,
  },
  {
    name: "Night Club", note: "House beat with bright stabs", bpm: 124,
    kick: "x...x...x...x...", snare: "", clap: "....x.......x...", hat: "..x...x...x...x.", open: "..x...x...x...x.",
    root: 53, chords: [[0, 3, 7, 10], [0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9]], bass: "..x...x...x..xx.", bassOct: -24, chordHits: "x..x..x...x..x..",
    lead: "0---4---3---2---0---4---5---4---5---7---5---4---4---3---1---2---", scale: [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19], wave: "square", pad: false,
  },
  {
    name: "Carnival", note: "Samba drums and whistles", bpm: 100,
    kick: "x..xx..xx..xx..x", snare: "x.xx.x.xx.xx.x.x", clap: "", hat: "xxxxxxxxxxxxxxxx", open: "",
    root: 57, chords: [[0, 4, 7, 11], [2, 5, 9, 12], [-5, -1, 2, 5], [0, 4, 7, 9]], bass: "x..xx..xx..xx..x", bassOct: -24, chordHits: "x.x..x.x.x..x.x.",
    lead: "4-4-.5.6-4-2----5-5-.6.7-5-3----6-6-.7.8-6-4----7-.6.5-4-2------", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "square", pad: false,
  },
  {
    name: "Green Hills Reel", note: "Quick Irish fiddle", bpm: 112,
    kick: "x...x...x...x...", snare: "", clap: "", hat: "x.x.x.x.x.x.x.x.", open: "",
    root: 50, chords: [[0, 4, 7], [-3, 0, 4], [-5, -1, 2], [0, 4, 7]], bass: "x...x...x...x...", bassOct: -12, chordHits: "x...x...x...x...",
    lead: "7575467879786542656546786546543146424565787654246765432124321070", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "triangle", pad: false,
  },
  {
    name: "Taverna", note: "Bright strings, slow or fast", bpm: 116,
    kick: "x.....x.x.....x.", snare: "....x.......x...", clap: "", hat: "x.x.x.x.x.x.x.x.", open: "",
    root: 50, chords: [[0, 4, 7], [0, 4, 7], [-5, -1, 2], [0, 4, 7]], bass: "x...x...x...x...", bassOct: -24, chordHits: "..x...x...x...x.",
    lead: "4-4-5-4-3-4-5---6-6-7-6-5-4-5---7-7-8-7-6-5-6---5-4-3-2-1-0-----", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "triangle", pad: false,
  },
  {
    name: "Island Breeze", note: "Soft and swaying", bpm: 92, swing: 0.3,
    kick: "x.......x.......", snare: "", clap: "", hat: "x..x..x.x..x..x.", open: "",
    root: 53, chords: [[0, 4, 7, 9], [5, 9, 12, 16], [-5, -1, 2, 5], [0, 4, 7, 9]], bass: "x.....x.x.....x.", bassOct: -24, chordHits: "x..x..x.x..x..x.",
    lead: "4-----5-7-----5-6-----5-4-------3-----4-5-----3-2-----1-0-------", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "sine", pad: true,
  },
  {
    name: "Slow Moon", note: "A ballad for slow dances", bpm: 80,
    kick: "x.......x.......", snare: "", clap: "........x.......", hat: "x...x...x...x...", open: "",
    root: 57, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [-5, -1, 2, 5]], bass: "x.......x.....x.", bassOct: -24, chordHits: "x.....x...x.....",
    lead: "4-------7---6---5-------4---2---5-------8---7---6-----5-4-------", scale: [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19], wave: "sine", pad: true,
  },
];

/** Beats in one bar, so that songs can start at a sensible place. */
export const beatsPerBar = (track: number) => (TRACKS[track]?.bar ?? 16) / 4;

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const on = (row: Row, i: number) => row[i] === "x";

export class Music {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private duck: GainNode | null = null;
  private echo: DelayNode | null = null;
  private tap: MediaStreamAudioDestinationNode | null = null;
  private noise: AudioBuffer | null = null;
  private muted = true;
  private playing = false;
  /** performance.now() seconds at beat 0. */
  private zero = 0;
  private offset = 0;
  private bpm = 116;
  private track = 0;
  private nextStep = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private live = new Set<AudioScheduledSourceNode>();

  /** Call from a tap, because browsers only let sound start from one. */
  wake(): void {
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      try {
        const ctx = (this.ctx = new Ctx());
        const squash = ctx.createDynamicsCompressor();
        squash.threshold.value = -14;
        squash.ratio.value = 5;
        this.master = ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.8;
        this.duck = ctx.createGain();
        this.duck.connect(squash);
        this.echo = ctx.createDelay(1);
        const back = ctx.createGain();
        back.gain.value = 0.32;
        const wet = ctx.createGain();
        wet.gain.value = 0.3;
        this.echo.connect(back).connect(this.echo);
        this.echo.connect(wet).connect(this.duck);
        squash.connect(this.master).connect(ctx.destination);
        this.out = squash;
        const len = ctx.sampleRate;
        this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      } catch {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx.state !== "running") void this.ctx.resume().catch(() => undefined);
  }
  private out: AudioNode | null = null;

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.02);
  }

  /** The sound as a stream, for saving a video. It carries sound even when the speaker is off. */
  stream(): MediaStream | null {
    if (!this.ctx || !this.out) return null;
    try {
      if (!this.tap) {
        this.tap = this.ctx.createMediaStreamDestination();
        this.out.connect(this.tap);
      }
      return this.tap.stream;
    } catch {
      return null;
    }
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  /** Start so that beat 0 comes after `countIn` beats. */
  start(bpm: number, track: number, fromBeat: number, countIn: number): void {
    this.stop();
    this.bpm = bpm;
    this.track = track;
    const first = fromBeat - countIn;
    this.countUntil = countIn > 0 ? fromBeat : -Infinity;
    this.zero = performance.now() / 1000 + 0.09 - (first * 60) / bpm;
    this.nextStep = Math.ceil(first * 4 - 1e-6);
    if (this.ctx) this.offset = this.ctx.currentTime - performance.now() / 1000;
    if (this.echo) this.echo.delayTime.value = Math.min(0.95, 45 / bpm);
    this.playing = true;
    this.timer = setInterval(() => this.fill(), 30);
    this.fill();
  }
  private countUntil = -Infinity;

  stop(): void {
    this.playing = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    for (const n of this.live) {
      try { n.stop(); } catch { /* already over */ }
    }
    this.live.clear();
  }

  /** Where the music is now, as heard, in beats. Below the start beat while counting in. */
  beat(): number {
    const late = this.ctx?.state === "running" ? Math.min(0.35, this.ctx.outputLatency || this.ctx.baseLatency || 0) : 0;
    return ((performance.now() / 1000 - this.zero - late) * this.bpm) / 60;
  }

  dispose(): void {
    this.stop();
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }

  // ---- Scheduling ----

  private fill(): void {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;
    const now = performance.now() / 1000;
    const step = 15 / this.bpm;
    if (ctx.state !== "running") {
      // Keep counting silently, so sound that starts late joins at the right place.
      this.nextStep = Math.max(this.nextStep, Math.ceil((now - this.zero) / step));
      this.offset = ctx.currentTime - now;
      return;
    }
    this.offset += (ctx.currentTime - now - this.offset) * 0.1;
    let guard = 64;
    while (this.zero + this.nextStep * step < now + 0.16 && guard-- > 0) {
      const t = this.zero + this.nextStep * step + this.offset;
      if (t > ctx.currentTime - 0.01) this.step(this.nextStep, Math.max(t, ctx.currentTime), step);
      this.nextStep++;
    }
  }

  private step(n: number, t: number, len: number): void {
    if (n < this.countUntil * 4 - 1e-6) {
      if (n % 4 === 0) this.tick(t, n >= this.countUntil * 4 - 4);
      return;
    }
    const k = TRACKS[this.track] ?? (TRACKS[0] as Track);
    const size = k.bar ?? 16;
    const i = ((n % size) + size) % size;
    const bar = Math.floor(n / size);
    if (i % 4 === 2) t += (k.swing ?? 0) * len;
    const section = ((bar % 8) + 8) % 8;
    const full = section >= 4 || !k.lead;
    const lastBar = section === 3 || section === 7;
    if (on(k.kick, i) && !(section === 3 && i >= 12 && size === 16)) this.kick(t);
    if (k.snare && on(k.snare, i)) this.snare(t);
    if (k.clap && on(k.clap, i)) this.clap(t);
    if (on(k.hat, i)) this.hat(t, 0.035, i % 4 === 2 ? 0.2 : 0.13);
    if (k.open && on(k.open, i) && full) this.hat(t, 0.16, 0.12);
    if (lastBar && i >= 12) this.snare(t, 0.2 + (i - 12) * 0.1); // a waltz bar is too short to get here
    if (section === 4 && i === 0) this.crash(t);
    const chord = k.chords[((bar % 4) + 4) % 4];
    if (!chord) return;
    if (on(k.bass, i)) this.bass(t, hz(k.root + (chord[0] as number) + k.bassOct + (k.name === "Retro Lights" && i % 4 === 2 ? 12 : 0)), len * (k.pad ? 2.4 : 1.7));
    if (on(k.chordHits, i)) for (const c of chord) this.chord(t, hz(k.root + c + 12), k.pad ? (k.chordHits === "x..............." ? len * 15 : len * 2.5) : len * 1.6, k.pad ? 0.045 : 0.06);
    const at = ((n % (size * 4)) + size * 4) % (size * 4);
    const ch = k.lead[at];
    if (ch && ch !== "-" && ch !== "." && (full || at >= size * 3)) {
      const note = k.scale[parseInt(ch, 16)];
      if (note !== undefined) this.lead(t, hz(k.root + 12 + note), len * 1.8, k.wave);
    }
  }

  private osc(type: OscillatorType, f: number, t: number, stop: number): OscillatorNode {
    const o = (this.ctx as AudioContext).createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.start(t);
    o.stop(stop);
    this.keep(o);
    return o;
  }
  private keep(n: AudioScheduledSourceNode): void {
    this.live.add(n);
    n.onended = () => this.live.delete(n);
  }
  private amp(t: number, peak: number, attack: number, length: number, to: AudioNode | null = this.duck): GainNode {
    const g = (this.ctx as AudioContext).createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.01, length));
    if (to) g.connect(to);
    return g;
  }
  private filter(type: BiquadFilterType, f: number, q = 0.7): BiquadFilterNode {
    const b = (this.ctx as AudioContext).createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    return b;
  }
  private hiss(t: number, len: number): AudioBufferSourceNode {
    const s = (this.ctx as AudioContext).createBufferSource();
    s.buffer = this.noise;
    s.start(t, Math.random() * 0.4, len);
    this.keep(s);
    return s;
  }

  private kick(t: number): void {
    const o = this.osc("sine", 150, t, t + 0.36);
    o.frequency.setValueAtTime(155, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    o.connect(this.amp(t, 0.95, 0.003, 0.33, this.out));
    this.hiss(t, 0.02).connect(this.filter("highpass", 2500)).connect(this.amp(t, 0.12, 0.001, 0.02, this.out));
    // Everything else dips under the kick, for the pumping dance feel.
    const g = this.duck?.gain;
    if (g) {
      g.cancelScheduledValues(t);
      g.setValueAtTime(0.42, t);
      g.linearRampToValueAtTime(1, t + 0.2);
    }
  }
  private snare(t: number, v = 0.5): void {
    this.hiss(t, 0.2).connect(this.filter("highpass", 1400)).connect(this.amp(t, v, 0.002, 0.17, this.out));
    this.osc("triangle", 190, t, t + 0.12).connect(this.amp(t, v * 0.7, 0.002, 0.1, this.out));
  }
  private clap(t: number): void {
    for (const [d, v, l] of [[0, 0.32, 0.02], [0.012, 0.32, 0.02], [0.024, 0.5, 0.16]] as const)
      this.hiss(t + d, l + 0.02).connect(this.filter("bandpass", 1500, 0.9)).connect(this.amp(t + d, v, 0.001, l, this.out));
  }
  private hat(t: number, len: number, v: number): void {
    this.hiss(t, len + 0.02).connect(this.filter("highpass", 7800)).connect(this.amp(t, v, 0.001, len, this.out));
  }
  private crash(t: number): void {
    this.hiss(t, 0.55).connect(this.filter("highpass", 4500)).connect(this.amp(t, 0.16, 0.002, 0.55, this.out));
  }
  private bass(t: number, f: number, len: number): void {
    const low = this.filter("lowpass", 520, 3);
    low.frequency.setValueAtTime(900, t);
    low.frequency.exponentialRampToValueAtTime(220, t + len);
    this.osc("sawtooth", f, t, t + len + 0.02).connect(low);
    this.osc("sine", f, t, t + len + 0.02).connect(low);
    low.connect(this.amp(t, 0.34, 0.005, len));
  }
  private chord(t: number, f: number, len: number, v: number): void {
    const low = this.filter("lowpass", 2600, 0.8);
    for (const d of [-7, 7]) {
      const o = this.osc("sawtooth", f, t, t + len + 0.03);
      o.detune.value = d;
      o.connect(low);
    }
    low.connect(this.amp(t, v, 0.008, len));
  }
  private lead(t: number, f: number, len: number, wave: OscillatorType): void {
    const g = this.amp(t, wave === "triangle" ? 0.2 : 0.085, 0.006, len);
    const low = this.filter("lowpass", 3600);
    this.osc(wave, f, t, t + len + 0.02).connect(low);
    const o = this.osc(wave, f, t, t + len + 0.02);
    o.detune.value = 9;
    o.connect(low);
    low.connect(g);
    if (this.echo) g.connect(this.echo);
  }
  private tick(t: number, last: boolean): void {
    this.osc("square", last ? 1320 : 880, t, t + 0.07).connect(this.amp(t, 0.16, 0.002, 0.06, this.out));
  }

  /** A soft click for the editor, such as when a move is added. */
  blip(up = true): void {
    if (!this.ctx || this.ctx.state !== "running" || this.muted || this.playing) return;
    const t = this.ctx.currentTime + 0.005;
    const o = this.osc("triangle", up ? 620 : 420, t, t + 0.1);
    o.frequency.exponentialRampToValueAtTime(up ? 930 : 280, t + 0.07);
    o.connect(this.amp(t, 0.14, 0.004, 0.09, this.out));
  }
}
