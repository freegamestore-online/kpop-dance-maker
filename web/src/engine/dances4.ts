import { full, seq, STREET, WORLD } from "./dancekit";
import { Caller, join, twice } from "./steps";

{
  const c = new Caller("Shuffle", { low: 5, h: 3 });
  const t = (x: number, inn: boolean): string => c.s("0.5b", inn
    ? { on: "L", L: [x, 0, -34, 10], R: [x - 22, 12, 24, 20, 32], a: "bentF bentB", b: [4, 4], hd: [10] }
    : { on: "L", L: [x, 0, 34, 0], R: [x - 40, 4, 30, 26, 3], a: "outLow swF", b: [2, 8], hd: [10] });
  const tstep = join(t(16, true), t(28, false), t(40, true), t(52, false), t(64, true), t(76, false), t(86, true), c.s("0.5b", { on: "R", R: [62, 0, 14], L: [86, 0, 14, 24], a: "bentF" }));
  const back = tstep.split(" / ").map((s) => `<${s}@74`).join(" / ");
  c.home();
  const run = join(
    c.s("0.5b", { on: "R", R: [-8, 0, 8], L: [9, 30, 6, 24, 36], a: "runB runF", b: [8] }),
    c.s("0.5b", { on: "L", L: [9, 16, 8], R: [-8, -22, 8, 34], a: "runF runB", b: [6] }),
    c.s("0.5b", { on: "L", L: [9, 0, 8], R: [-9, 30, 6, 24, 36], a: "runF runB", b: [8] }),
    c.s("0.5b", { on: "R", R: [-9, 16, 8], L: [8, -22, 8, 34], a: "runB runF", b: [6] }),
  );
  const heel = join(
    c.s("0.5b", { on: "R", R: [-10, 0, 10], L: [20, 26, 16, -22], a: "outLow bentF", b: [-6, -4] }),
    c.s("0.5b", { on: "L", L: [10, 0, 10], R: [-20, 26, 16, -22], a: "bentF outLow", b: [-6, 4] }),
    c.s("0.5b", { on: "R", R: [-10, 0, 10], L: [20, 26, 16, -22], a: "outLow bentF", b: [-6, -4] }),
    c.s("0.5b", { on: "L", L: [10, 0, 10], R: [-20, 26, 16, -22], a: "bentF outLow", b: [-6, 4] }),
  );
  seq("T-step", "Glide sideways on one foot, tap with the other", "Hip-hop and robot", 126, 13, join(tstep, back));
  seq("Shuffle running man", "Knee up, slide back, never stop", "Hip-hop and robot", 126, 13, twice(run));
  full("The Shuffle", "Melbourne raves, 1990s", STREET, 126, 13, 3, twice(run), tstep, back, twice(heel), twice(run), tstep, back, "Spin 2s / Victory 2p");
}

// ======== Around the world ========
{
  const c = new Caller("Bhangra", { low: 9, h: 5, f: 3 });
  const dhamaal = (s: "L" | "R") => {
    const lift = (n: number) => c.s("0.5b", s === "R" ? { on: "L", jump: n, L: [9, 0, 16], R: [-12, 22, 14, 14, 44], a: "upBent", b: [-3, 6] } : { on: "R", jump: n, R: [-9, 0, 16], L: [12, 22, 14, 14, 44], a: "upBent", b: [-3, -6] });
    const land = () => c.s("0.5b", s === "R" ? { on: "L", L: [9, 0, 16], R: [-12, 14, 14, 20, 26], a: "v", b: [2, 4], low: 13 } : { on: "R", R: [-9, 0, 16], L: [12, 14, 14, 20, 26], a: "v", b: [2, -4], low: 13 });
    return join(land(), lift(4), land(), lift(4), land(), lift(4), s === "R" ? c.s("1b", { on: "C", L: [10, 0, 16], R: [-10, 0, 16], a: "v", b: [4], low: 13 }) : c.s("1b", { on: "C", L: [10, 0, 16], R: [-10, 0, 16], a: "v", b: [4], low: 13 }));
  };
  const both2 = join(dhamaal("R"), dhamaal("L"));
  const jhumar = join(
    c.s("1b", { on: "L", L: [26, 4, 22], R: [-14, 0, 20, 24], a: "outHi waist", b: [2, 12], hd: [18], low: 11 }),
    c.s("1b", { on: "R", R: [-8, 0, 16], L: [22, 4, 20, 24], a: "upBent waist", b: [2, -4], low: 6 }),
    c.s("1b", { on: "L", L: [10, 0, 16], a: "outHi waist", b: [2, 6], hd: [18], low: 9 }),
    c.s("1b", { on: "R", R: [-26, 4, 22], L: [14, 0, 20, 24], a: "waist outHi", b: [2, -12], hd: [-18], low: 11 }),
    c.s("1b", { on: "L", L: [8, 0, 16], R: [-22, 4, 20, 24], a: "waist upBent", b: [2, 4], low: 6 }),
    c.s("1b", { on: "R", R: [-10, 0, 16], a: "waist outHi", b: [2, -6], hd: [-18], low: 9 }),
    c.s("1b", { on: "C", L: [18, 0, 24], R: [-18, 0, 24], a: "upBent", low: 14 }),
    c.s("1b", { on: "C", a: "v", low: 6, b: [-5] }),
  );
  const chaffa = join(
    c.s("0.5b", { on: "L", L: [6, 0, 14], R: [-8, 44, 14, -4, 28], a: "v bentF", b: [-4, 0, -10] }),
    c.s("0.5b", { on: "L", R: [-10, 12, 14, 24, 16], a: "upBent bentB", b: [3] }),
    c.s("0.5b", { on: "L", R: [-8, 44, 14, -4, 28], a: "v bentF", b: [-4, 0, -10] }),
    c.s("0.5b", { on: "R", R: [-6, 0, 14], L: [10, 12, 14, 24, 16], a: "bentF", b: [4], low: 13 }),
    c.s("0.5b", { on: "R", L: [8, 44, 14, -4, 28], a: "bentF v", b: [-4, 0, 10] }),
    c.s("0.5b", { on: "R", L: [10, 12, 14, 24, 16], a: "bentB upBent", b: [3] }),
    c.s("0.5b", { on: "R", L: [8, 44, 14, -4, 28], a: "bentF v", b: [-4, 0, 10] }),
    c.s("0.5b", { on: "L", L: [6, 0, 14], R: [-10, 12, 14, 24, 16], a: "bentF", b: [4], low: 13 }),
  );
  seq("Dhamaal", "Knee high and hop, arms to the sky", "World dances", 104, 12, both2);
  seq("Jhumar sway", "One hand on the waist, one hand high", "World dances", 104, 12, jhumar);
  full("Bhangra", "Punjab harvest dance", WORLD, 104, 12, 5, both2, jhumar, twice(chaffa), both2, chaffa, "Clap 1p / Star jump 1b / Victory 2p");
}
{
  const c = new Caller("Bollywood", { low: 4, h: 14, f: 1 });
  const bulb = join(
    c.s("1b", { on: "L", L: [18, 0, 18], R: [-12, 4, 18, 30], a: "upBent hip", b: [0, -6, 6], hd: [12, -6] }),
    c.s("1b", { on: "R", R: [-14, 0, 18], L: [12, 4, 18, 30], a: "v hip", b: [0, 6, -6], hd: [12, -6] }),
    c.s("1b", { on: "L", L: [18, 0, 18], R: [-12, 4, 18, 30], a: "hip upBent", b: [0, 6, -6], hd: [-12, -6] }),
    c.s("1b", { on: "R", R: [-14, 0, 18], L: [12, 4, 18, 30], a: "hip v", b: [0, -6, 6], hd: [-12, -6] }),
  );
  const lotus = join(
    c.s("1s", { L: [16, 0, 24], R: [-16, 0, 24], on: "L", a: "face1 waist", b: [0, 0, 10], hd: [20] }),
    c.s("1s", { on: "R", a: "outHi waist", b: [0, -6, -4], hd: [30, -4] }),
    c.s("1s", { on: "L", a: "waist face1", b: [0, 0, -10], hd: [-20] }),
    c.s("1s", { on: "R", a: "waist outHi", b: [0, 6, 4], hd: [-30, -4] }),
    c.s("1p", { on: "L", a: "crossUp", h: 18, low: 8 }),
    c.s("1p", { on: "R", a: "crossUp", h: 18, low: 10 }),
    c.s("1p", { on: "L", a: "v", h: 18, low: 8 }),
    c.s("1p", { on: "R", a: "v", h: 18, low: 5 }),
  );
  const heels = join(
    c.s("0.5b", { on: "R", R: [-10, 0, 14], L: [16, 26, 18, -24], a: "out", b: [-3, -5, 8] }),
    c.s("0.5b", { on: "L", L: [10, 0, 14], a: "bentF", b: [4] }),
    c.s("0.5b", { on: "L", R: [-16, 26, 18, -24], a: "out", b: [-3, 5, -8] }),
    c.s("0.5b", { on: "R", R: [-10, 0, 14], a: "bentF", b: [4] }),
    c.s("1p", { on: "R", L: [20, 0, 20, 24], a: "clapUp", b: [0, -8], hd: [16] }),
    c.s("1p", { on: "L", L: [20, 0, 20], R: [-10, 0, 14, 24], a: "clap", b: [4, 8] }),
  );
  const spin = join(c.s("1b", { on: "C", L: [14, 0, 20], R: [-14, 0, 20], a: "low5", low: 10, b: [6] }), c.s("2s", { turn: 360, L: [9, 0], R: [-9, 0], on: "R", a: "skirt", low: 0 }), c.s("1p", { on: "L", L: [22, 0, 20], a: "outHi hip", b: [0, 8], hd: [20] }));
  seq("Light bulbs", "Twist the bulb up high, hips side to side", "World dances", 124, 12, twice(bulb));
  seq("Lotus hands", "Hands open from the face, arms cross and rise", "World dances", 124, 12, lotus);
  full("Bollywood", "Mumbai movie style", WORLD, 124, 12, 5, twice(bulb), lotus, twice(heels), spin, bulb, lotus, heels, spin, "<Lunge 2p / Final pose 2p");
}
{
  const c = new Caller("Polka", { low: 4, h: 4, f: 3 });
  const step = join(
    c.s("0.5b", { on: "R", L: [12, 16, 14, 20, 16], a: "hip", jump: 4, b: [0, -4] }),
    c.s("0.5b", { on: "L", L: [16, 24, 16], a: "hip", b: [2, 6] }),
    c.s("0.5b", { on: "R", R: [0, 14, 20, 14], a: "hip", b: [2, 4] }),
    c.s("0.5b", { on: "L", L: [22, 36, 16], a: "hip", b: [2, 8], low: 8 }),
    c.s("0.5b", { on: "L", R: [-2, 50, 14, 20, 16], a: "hip", jump: 4, b: [0, 4] }),
    c.s("0.5b", { on: "R", R: [-6, 56, 16], a: "hip", b: [2, -6] }),
    c.s("0.5b", { on: "L", L: [8, 46, 20, 14], a: "hip", b: [2, -4] }),
    c.s("0.5b", { on: "R", R: [-14, 66, 16], a: "hip", b: [2, -8], low: 8 }),
  );
  const heel = join(
    c.s("1b", { on: "R", L: [16, 92, 16, -26], a: "hip outHi", b: [-5, -8], hd: [14] }),
    c.s("1b", { on: "R", L: [2, 40, 20, 46], a: "hip outHi", b: [6, -4], hd: [14] }),
    c.s("0.5b", { on: "L", L: [6, 44, 16], a: "hip", b: [2, 6] }),
    c.s("0.5b", { on: "R", R: [-8, 38, 20, 14], a: "hip" }),
    c.s("1b", { on: "L", L: [8, 26, 16], a: "hip", b: [2, 8] }),
    c.s("1b", { on: "L", R: [-12, 52, 16, -26], a: "outHi hip", b: [-5, 8], hd: [-14] }),
    c.s("1b", { on: "L", R: [-2, 0, 20, 46], a: "outHi hip", b: [6, 4], hd: [-14] }),
    c.s("0.5b", { on: "R", R: [-6, 10, 16], a: "hip", b: [2, -6] }),
    c.s("0.5b", { on: "L", L: [8, 4, 20, 14], a: "hip" }),
    c.s("1b", { on: "R", R: [-9, 0, 16], a: "hip", b: [2, -8] }),
  );
  c.home();
  const clap = join("Clap 1p", c.s("1b", { on: "L", L: [9, 0, 14], R: [-26, 10, 20, 0, 26], a: "outHi", b: [0, 8] }), c.s("1b", { on: "R", R: [-9, 0, 14], L: [26, 10, 20, 0, 26], a: "outHi", b: [0, -8] }), c.s("1b", { on: "C", L: [10, 0, 14], a: "hip", low: 10 }));
  seq("Polka step", "Hop, step, close, step", "World dances", 116, 11, join(step, heel));
  full("The Polka", "Bohemia, 1830s", WORLD, 116, 11, 3, step, heel, clap, step, heel, clap, "Spin 2s / Clap 1p / Victory 1p");
}
{
  const c = new Caller("Irish step", { low: -5, h: 1, a: "still", f: 1 });
  const threes = join(
    c.s("0.5b", { on: "L", L: [5, 8, 34, 18], R: [-3, 26, 34, 40, 22], jump: 5 }),
    c.s("0.5b", { on: "R", R: [-4, 14, 34, 22], L: [3, -2, 34, 40, 8] }),
    c.s("0.5b", { on: "L", L: [4, 2, 34, 24], R: [-4, 14, 34, 24] }),
    c.s("0.5b", { on: "R", R: [-4, 12, 34, 20], L: [4, 0, 34, 40, 30] }),
    c.s("0.5b", { on: "R", L: [2, 60, 24, 30, 58], jump: 6 }),
    c.s("0.5b", { on: "R", L: [0, 20, 34, 44, 44] }),
    c.s("0.5b", { on: "L", L: [4, 4, 34, 22], R: [-3, -6, 34, 40, 10] }),
    c.s("0.5b", { on: "R", R: [-5, 0, 34, 22], L: [5, 6, 34, 30, 8] }),
  );
  const side = join(
    c.s("0.5b", { on: "L", L: [22, 2, 34, 22], R: [0, 0, 34, 40] }),
    c.s("0.5b", { on: "R", R: [18, -8, 34, 22], L: [26, 2, 34, 36, 4] }),
    c.s("0.5b", { on: "L", L: [40, 2, 34, 22] }),
    c.s("0.5b", { on: "R", R: [36, -8, 34, 22], L: [44, 2, 34, 36, 4] }),
    c.s("0.5b", { on: "L", L: [56, 2, 34, 22] }),
    c.s("0.5b", { on: "R", R: [52, -8, 34, 22] }),
    c.s("1b", { on: "L", L: [62, 0, 34, 20], R: [58, 12, 34, 44, 26] }),
  );
  const home = side.split(" / ").map((s) => `<${s}@62`).join(" / ");
  const clicks = join(
    c.s("0.5b", { on: "R", go: [0, 0], R: [-5, 0, 34, 20], L: [6, 26, 30, 44, 42] }),
    c.s("0.5b", { on: "R", L: [4, 62, 24, 30, 62], jump: 7 }),
    c.s("0.5b", { on: "L", L: [5, 6, 34, 20], R: [-6, 26, 30, 44, 42] }),
    c.s("0.5b", { on: "L", R: [-4, 62, 24, 30, 62], jump: 7 }),
    c.s("0.5b", { on: "R", R: [-4, 8, 34, 22], L: [5, -2, 34, 24] }),
    c.s("0.5b", { on: "L", L: [4, 6, 34, 22], R: [-4, 0, 34, 24] }),
    c.s("1p", { on: "R", R: [-5, 2, 34, 6], L: [2, 14, 34, 6], low: 1 }),
  );
  seq("Irish side sevens", "Travel on your toes, arms by your sides", "World dances", 112, 15, join(side, home));
  seq("Irish kicks", "Hop and kick, back straight", "World dances", 112, 15, join(threes, clicks));
  full("Irish Step Dance", "Ireland, fast feet and still arms", WORLD, 112, 15, 5, threes, side, home, clicks, threes, side, home, clicks, "Ready 2s / Bow to partner 2s");
}
