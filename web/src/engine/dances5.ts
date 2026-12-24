import { full, seq, STAGE, WORLD } from "./dancekit";
import { both, Caller, flip, join, twice } from "./steps";

{
  const c = new Caller("Sirtaki", { low: 4, h: 3, a: "out", f: 1 });
  const slow = join(
    c.s("2s", { on: "R", L: [16, 24, 18, 0, 10], b: [0, -4], hd: [10] }),
    c.s("2s", { on: "R", L: [-12, 26, 20, 10, 26], b: [2, -4], low: 7, hd: [10] }),
    c.s("1s", { on: "L", L: [18, 0, 16], b: [2, 4], hd: [-10] }),
    c.s("1s", { on: "R", R: [6, -20, 24], b: [6], low: 9 }),
    c.s("1s", { on: "L", L: [36, 0, 16], b: [2, 4] }),
    c.s("1s", { on: "L", R: [20, 24, 16, 10, 24], b: [-3], low: 6 }),
  );
  const vine = join(
    c.s("1b", { on: "R", R: [0, 14, 26], L: [28, 0, 10, 30], a: "out", b: [2, 0, 12] }),
    c.s("1b", { on: "L", L: [-18, 0, 16], a: "out" }),
    c.s("1b", { on: "R", R: [-36, 0, 16], a: "out" }),
    c.s("1b", { on: "R", L: [-22, 26, 14, 10, 28], jump: 3, a: "out", b: [-4] }),
    c.s("1b", { on: "L", L: [-14, 0, 16], a: "out" }),
    c.s("1b", { on: "L", R: [-26, 26, 14, 10, 28], jump: 3, a: "out", b: [-4] }),
    c.s("1b", { on: "R", R: [-20, 0, 16], a: "out" }),
    c.s("1b", { on: "C", L: [2, 0, 16], a: "outHi", low: 10 }),
  );
  c.home();
  const kneel = join(
    c.s("1b", { on: "L", L: [12, 10, 20], R: [-10, -28, 20, 46], a: "outHi", low: 26, b: [10], hd: [0, 6] }),
    c.s("1b", { on: "L", R: [-8, 24, 16, 10, 24], a: "out", b: [-4] }),
    c.s("1b", { on: "R", R: [-12, 10, 20], L: [10, -28, 20, 46], a: "outHi", low: 26, b: [10], hd: [0, 6] }),
    c.s("1b", { on: "R", L: [8, 24, 16, 10, 24], a: "out", b: [-4] }),
  );
  const turn = join(c.s("1b", { on: "L", L: [14, 0, 40], a: "outHi snap" }), c.s("2s", { turn: 360, on: "R", L: [9, 0], R: [-9, 0], a: "outHi", low: 2 }), c.s("1p", { on: "L", L: [16, 4, 18], a: "clapUp" }));
  seq("Sirtaki slow steps", "Lift, cross, side, behind, side", "World dances", 92, 16, slow);
  seq("Sirtaki kicks", "Arms wide, cross and kick", "World dances", 120, 16, vine);
  full("The Sirtaki", "Greece, slow then lively", WORLD, 116, 16, 5, slow, slow.split(" / ").map((s) => `<${s}@20`).join(" / "), vine.split(" / ").map((s) => `${s}@10`).join(" / "), kneel, vine, kneel, turn, vine, "Clap 1p / Clap 1p / Victory 2p");
}
{
  const c = new Caller("Line dance", { low: 4, h: 6, a: "belt", f: 2 });
  const wall = (t: number) => join(
    c.s("1b", { turn: t, L: [9, 0, 12], R: [-34, 0, 14], on: "R", b: [2, -4] }),
    c.s("1b", { L: [-42, -14, 24, 26], on: "L", b: [4, 0, 12] }),
    c.s("1b", { R: [-62, 0, 14], on: "R", b: [2, -4] }),
    c.s("1p", { L: [-46, 4, 16, 30], on: "R", a: "clap", b: [2, -6] }),
    c.s("1b", { L: [-28, 0, 14], on: "L", b: [2, 4] }),
    c.s("1b", { R: [-20, -14, 24, 26], on: "R", b: [4, 0, -12] }),
    c.s("1b", { L: [9, 0, 14], on: "L", b: [2, 4] }),
    c.s("1p", { R: [-10, 4, 16, 30], on: "L", a: "clap", b: [2, 6] }),
    c.s("0.5b", { R: [-14, 28, 18, -26], on: "L", b: [-5, 3] }),
    c.s("0.5b", { R: [-9, 0, 14], on: "R" }),
    c.s("0.5b", { L: [14, 28, 18, -26], on: "R", b: [-5, -3] }),
    c.s("0.5b", { L: [9, 0, 14], on: "L" }),
    c.s("1p", { R: [-10, 20, 14, 30, 24], on: "L", a: "belt", b: [2] }),
    c.s("1p", { R: [-12, 4, 14], on: "C", a: "hat belt", low: 9, b: [6], hd: [0, 6] }),
  );
  const walls = join(wall(0), wall(-90), wall(-90), wall(-90));
  c.s("1b", { turn: -90 });
  c.home();
  const boogie = join(
    c.s("1p", { L: [20, 0, 20], R: [-16, 0, 20], on: "L", h: 16, a: "belt", low: 8 }),
    c.s("1p", { on: "L", h: 18, a: "belt", low: 11 }),
    c.s("1p", { on: "R", h: 16, a: "belt", low: 8 }),
    c.s("1p", { on: "R", h: 18, a: "belt", low: 11 }),
  );
  const lasso = join(
    c.s("1b", { on: "L", L: [16, 0, 18], R: [-10, 0, 14, 24], a: "belt upBent", b: [0, 6] }),
    c.s("1b", { on: "R", R: [-16, 0, 18], L: [10, 0, 14, 24], a: "belt clapUp", b: [0, -6] }),
    c.s("1b", { on: "L", L: [16, 0, 18], R: [-10, 0, 14, 24], a: "belt v", b: [0, 6] }),
    c.s("1p", { on: "C", R: [-14, 0, 18], a: "hat belt", low: 8 }),
  );
  seq("Grapevine and heels", "Vine, clap, heel digs and a stomp", "World dances", 112, 11, walls.split(" / ").slice(0, 14).join(" / "));
  seq("Lasso", "Swing the rope, tip the hat", "World dances", 112, 11, twice(lasso));
  full("Country Line Dance", "Texas barn dance, four walls", WORLD, 112, 11, 5, walls, "Ready 2s / Clap 1p / Clap 1p", boogie, twice(lasso), "Hip pop 1p / Spin 2s / Final pose 1p");
}
{
  const c = new Caller("Hula", { low: 8, h: 16, f: 1 });
  const kaholo = join(
    c.s("1s", { on: "L", L: [22, 0, 8], a: "hula1 hula2", b: [0, -5], hd: [26, 2] }),
    c.s("1s", { on: "R", R: [6, 0, 8], a: "waveHi hula2", b: [0, 5], hd: [26, 2] }),
    c.s("1s", { on: "L", L: [38, 0, 8], a: "hula1 hula2", b: [0, -5], hd: [26, 2] }),
    c.s("1s", { on: "L", R: [22, 0, 8, 20], a: "waveMid hula2", b: [0, -5], hd: [26, 2] }),
    c.s("1s", { on: "R", R: [4, 0, 8], a: "hula2 hula1", b: [0, 5], hd: [-26, 2] }),
    c.s("1s", { on: "L", L: [20, 0, 8], a: "hula2 waveHi", b: [0, -5], hd: [-26, 2] }),
    c.s("1s", { on: "R", R: [-9, 0, 8], a: "hula2 hula1", b: [0, 5], hd: [-26, 2] }),
    c.s("1s", { on: "R", L: [7, 0, 8, 20], a: "hula2 waveMid", b: [0, 5], hd: [-26, 2] }),
  );
  const story = join(
    c.s("1s", { on: "L", L: [9, 0, 8], a: "low5", b: [6, -4], hd: [0, 10] }),
    c.s("1s", { on: "R", a: "first", b: [2, 4], hd: [0, 2] }),
    c.s("1s", { on: "L", a: "upBent", b: [-3, -4], hd: [0, -10] }),
    c.s("1s", { on: "R", a: "v", b: [-5, 4], hd: [0, -16] }),
    c.s("1s", { on: "L", a: "crown", b: [-3, -4], hd: [14, -8] }),
    c.s("1s", { on: "R", a: "crown", b: [-3, 4], hd: [-14, -8] }),
    c.s("1s", { on: "L", a: "second", b: [0, -4] }),
    c.s("1s", { on: "R", a: "heart", b: [3, 4], hd: [0, 8] }),
  );
  const circle = join(
    c.s("1s", { on: "L", L: [12, 0, 8], R: [-10, 0, 8], a: "waist waveMid", h: 18, low: 10, hd: [-24] }),
    c.s("1s", { on: "C", a: "waist waveHi", lean: [-8, 0], b: [8], low: 11, hd: [-24] }),
    c.s("1s", { on: "R", a: "waist waveLow", h: 18, low: 10, hd: [-24] }),
    c.s("1s", { on: "C", a: "waist waveMid", lean: [7, 0], b: [-8], low: 8, hd: [-24] }),
  );
  seq("Hula side steps", "Hips sway, hands tell of the waves", "World dances", 92, 17, kaholo);
  seq("Hula story", "From the sea to the sky to the heart", "World dances", 92, 17, story);
  full("The Hula", "Hawaii, stories told by hand", WORLD, 92, 17, 5, twice(kaholo), story, circle, flip(circle), kaholo, story, "Spin 2s / Bow to partner 2s");
}
{
  const c = new Caller("Flamenco", { low: 5, h: 6, f: 4 });
  const arms = join(
    c.s("2s", { on: "R", L: [12, 10, 20, 26], R: [-8, 0, 20], a: "low5 waist", b: [-4, 0, 10], hd: [20, 6] }),
    c.s("2s", { on: "R", a: "outHi waist", b: [-8, -4, 14], hd: [24, -4] }),
    c.s("2s", { on: "R", a: "crown waist", b: [-10, -8, 10], hd: [-10, -10] }),
    c.s("1s", { on: "L", L: [10, 6, 20], R: [-10, 0, 20, 24], a: "crown second", b: [-6, 4, -10], hd: [-24] }),
    c.s("1p", { on: "L", R: [-8, 6, 20, 26], a: "crown", b: [-8], hd: [-24, -6] }),
  );
  const stamps = join(
    c.s("0.5p", { on: "R", R: [-9, 0, 16], L: [10, 6, 14, 30, 16], a: "skirt", b: [6], low: 8 }),
    c.s("0.5p", { on: "L", L: [10, 4, 16], R: [-10, 0, 14, 40, 10], a: "skirt", b: [6], low: 9 }),
    c.s("0.5p", { on: "R", R: [-9, 0, 16], L: [10, 4, 14, 30, 16], a: "skirt", b: [6], low: 8 }),
    c.s("0.5p", { on: "L", L: [10, 4, 16], R: [-10, 0, 14, 40, 10], a: "skirt", b: [6], low: 9 }),
    c.s("1p", { on: "R", R: [-9, 0, 16], L: [14, 14, 18, 20], a: "skirtUp hip", b: [-5, 0, 14], hd: [26, -4] }),
    c.s("1p", { on: "R", a: "clapSide", b: [0, 0, 18], hd: [10] }),
  );
  const turn = join(
    c.s("1s", { on: "L", L: [16, 4, 40], R: [-10, 0, 14, 30], a: "outHi low5", b: [0, 6, 16] }),
    c.s("2s", { turn: 360, on: "R", L: [8, 0, 16], R: [-8, 0, 16], a: "crown", b: [-8], low: 3, hd: [0, -8] }),
    c.s("1p", { on: "L", L: [16, 12, 24], R: [-12, -8, 20, 34], a: "outHi waist", b: [-10, 0, 14], low: 10, hd: [20, -10] }),
  );
  seq("Flamenco arms", "Arms bloom slowly, then snap still", "World dances", 104, 10, arms);
  seq("Flamenco footwork", "Stamp, stamp, stamp and hold", "World dances", 104, 10, both(stamps));
  full("Flamenco", "Andalusia, proud and sharp", WORLD, 104, 10, 1, arms, both(stamps), turn, flip(arms), both(stamps), turn, stamps, turn);
}

// ======== Stage ========
{
  const c = new Caller("Ballet", { low: -5, h: 0, f: 0 });
  const plie = join(
    c.s("2s", { L: [6, 0, 60], R: [-6, 0, 60], on: "C", a: "low5", hd: [0, 4] }),
    c.s("2s", { on: "C", a: "first", low: 20, hd: [0, 6] }),
    c.s("2s", { on: "C", a: "second", low: -5, hd: [30, -4] }),
    c.s("2s", { L: [6, 0, 60, 26], R: [-6, 0, 60, 26], on: "C", a: "crown", low: -16, hd: [0, -6] }),
  );
  const tendu = join(
    c.s("1s", { L: [30, 0, 60, 34], R: [-6, 0, 50, 0], on: "R", a: "second first", low: -5, hd: [26, -4] }),
    c.s("1s", { L: [6, 6, 55, 0], on: "R", a: "second first", low: -5, hd: [10] }),
    c.s("1s", { L: [4, 34, 50, 34], on: "R", a: "bow second", low: -5, hd: [20, 2] }),
    c.s("1s", { L: [6, 6, 55, 0], on: "R", a: "first second", low: -5 }),
    c.s("2s", { L: [58, 6, 60, 30, 46], on: "R", a: "second", low: -5, b: [0, -5], hd: [26, -6] }),
    c.s("2s", { L: [6, 4, 55, 0], on: "R", a: "low5", low: 3, hd: [0, 6] }),
  );
  const arab = join(
    c.s("1s", { turn: 80, L: [4, 30, 30], R: [-4, 0, 30, 40], on: "L", a: "first", low: 3 }),
    c.s("4s", { on: "L", L: [4, 30, 30, 0], R: [-6, -28, 30, 76, 54], a: "reach second", b: [18, 0, 0], hd: [0, -14], low: -5, kn: { R: [0.2, -0.6, -0.2] } }),
    c.s("1s", { turn: -80, R: [-20, 34, 40], on: "R", a: "low5", low: 6 }),
    c.s("1s", { L: [-6, 30, 40, 20], on: "R", a: "first second", low: 9 }),
    c.s("1s", { on: "R", L: [-2, 34, 50, 30, 40], a: "first", low: -14 }),
  );
  const pir = join(
    c.s("2s", { on: "R", turn: 360, R: [-10, 30, 20, 30], L: [6, 36, 50, 60, 44], a: "first", low: -16 }),
    c.s("2s", { on: "C", R: [-14, 20, 40, 0], L: [10, 38, 40, 0], a: "second", low: 10, hd: [16, -4] }),
  );
  const leap = join(
    c.s("1s", { on: "R", go: [0, 0], R: [-8, 4, 40], L: [10, -8, 40, 40], a: "low5", low: 12 }),
    c.s("1b", { on: "R", L: [52, 10, 40, 40, 42], R: [-52, -8, 40, 50, 42], jump: 26, a: "v second", b: [-6], hd: [20, -8] }),
    c.s("1s", { on: "L", L: [16, 0, 40], R: [-14, -8, 40, 40], a: "second", low: 14 }),
    c.s("1s", { on: "C", L: [6, 0, 55], R: [-6, 0, 55], a: "low5", low: -5 }),
  );
  seq("Ballet plié and rise", "Bend, open the arms, rise onto your toes", "Swing and show", 88, 18, plie);
  seq("Arabesque", "One leg long behind, arm reaching", "Swing and show", 88, 18, arab);
  full("Ballet Class", "Pliés, arabesque and a leap", STAGE, 88, 18, 3, plie, both(tendu), arab, pir, leap, flip(leap), plie, "Bow to partner 4s");
}
