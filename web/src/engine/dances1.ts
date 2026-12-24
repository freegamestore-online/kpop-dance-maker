import { BALL, full, seq, SWING } from "./dancekit";
import { both, Caller, flip, join, twice } from "./steps";

{
  const c = new Caller("Charleston", { low: 4 });
  const basic = join(
    c.s("0.5b", { on: "R", L: [9, 8, -8, 28, 15], R: [-9, 0, -14], a: "bentF bentB" }),
    c.s("0.5b", { on: "L", L: [6, 24, 24], R: [-9, 0, 20], a: "swB swF", b: [4, 0, 12] }),
    c.s("0.5b", { on: "L", L: [6, 24, -12], R: [-9, 8, -8, 34, 18], a: "bentB bentF" }),
    c.s("0.5b", { on: "L", L: [6, 24, 22], R: [-4, 70, 12, -8, 34], a: "swF swB", b: [-5, 0, -14] }),
    c.s("0.5b", { on: "L", L: [6, 24, -12], R: [-9, 16, -8, 34, 18], a: "bentF bentB" }),
    c.s("0.5b", { on: "R", R: [-7, -6, 24], a: "swB swF", b: [4, 0, 12] }),
    c.s("0.5b", { on: "R", R: [-7, -6, -12], L: [9, 0, -8, 34, 16], a: "bentB bentF" }),
    c.s("0.5b", { on: "R", R: [-7, -6, 22], L: [6, -42, 14, 46], a: "swF swB", b: [16, 0, -14], low: 9, hd: [0, -6] }),
  );
  c.home();
  const suzie = join(
    c.s("0.5b", { on: "R", R: [14, 14, -30], L: [14, -6, 10, 30], a: "outLow bentF", b: [6, 0, 10] }),
    c.s("0.5b", { on: "L", R: [18, 15, 26, -20], L: [38, 0, 16], a: "bentF outLow", b: [6, 0, -8] }),
    c.s("0.5b", { on: "R", R: [44, 14, -30], L: [42, -6, 10, 30], a: "outLow bentF", b: [6, 0, 10] }),
    c.s("0.5b", { on: "L", R: [48, 15, 26, -20], L: [68, 0, 16], a: "bentF outLow", b: [6, 0, -8] }),
    c.s("1b", { on: "R", R: [74, 14, -30], L: [72, -6, 10, 34], a: "outLow bentF", b: [6, 0, 10] }),
    c.s("1b", { on: "R", L: [100, 6, 20, -10, 20], a: "outHi outHi", b: [0, 8] }),
    c.s("0.5b", { on: "L", go: [60, 0], L: [-14, 14, -30], R: [-14, -6, 10, 30], a: "bentF outLow", b: [6, 0, -10] }),
    c.s("0.5b", { on: "R", L: [-18, 15, 26, -20], R: [-38, 0, 16], a: "outLow bentF", b: [6, 0, 8] }),
    c.s("0.5b", { on: "L", L: [-44, 14, -30], R: [-42, -6, 10, 30], a: "bentF outLow", b: [6, 0, -10] }),
    c.s("0.5b", { on: "R", L: [-48, 15, 26, -20], R: [-66, 0, 16], a: "outLow bentF", b: [6, 0, 8] }),
    c.s("1b", { on: "L", L: [-54, 0], R: [-70, 0], a: "clapUp", b: [-4] }),
    c.s("1p", { on: "C", L: [-42, 0, 20], R: [-78, 0, 20], a: "outHi", low: 10 }),
  );
  seq("Charleston basic", "Swivel, kick front, step back, tap back", "Swing and show", 116, 4, twice(basic));
  seq("Suzie Q", "Cross and twist to the side, then back", "Swing and show", 116, 4, suzie);
  full("The Charleston", "1920s jazz clubs", SWING, 116, 4, 3, twice(basic), suzie, flip(twice(basic)),
    "Knees together 0.5p / Crossed knees 0.5p / Knees together 0.5p / <Crossed knees 0.5p / Knees together 0.5p / Crossed knees 0.5p / Knees together 0.5p / <Crossed knees 0.5p", basic, "Spin 2s / Final pose 2p");
}
{
  const c = new Caller("Swing", { low: 5, h: 8 });
  const triple = join(
    c.s("0.5b", { on: "L", L: [24, 0, 18], a: "snap bentF", b: [5, 6] }),
    c.s("0.5b", { on: "R", R: [8, 0, 8, 12], a: "bentF bentF", b: [5, 2] }),
    c.s("1b", { on: "L", L: [32, 0, 18], a: "outLow bentF", b: [5, 10] }),
    c.s("0.5b", { on: "R", R: [-8, 0, 18], a: "bentF snap", b: [5, -6] }),
    c.s("0.5b", { on: "L", L: [8, 0, 8, 12], a: "bentF bentF", b: [5, -2] }),
    c.s("1b", { on: "R", R: [-20, 0, 18], a: "bentF outLow", b: [5, -10] }),
    c.s("1b", { on: "L", L: [-12, -30, 30], a: "swB swF", b: [8, 0, 22], hd: [-14] }),
    c.s("1b", { on: "R", a: "bentF bentB", b: [6, 0, -6] }),
  );
  const change = join(
    c.s("1b", { on: "R", L: [-4, 48, 14, -14, 26], a: "swB swF", b: [-6, 0, 10] }),
    c.s("0.5b", { on: "L", L: [-6, -12, 10, 24], a: "bentF bentB", b: [8] }),
    c.s("0.5b", { on: "R", R: [-20, 0, 14], a: "bentB bentF", b: [6] }),
  );
  c.home();
  const chicken = join(
    c.s("1b", { on: "L", L: [6, 18, 34], R: [-10, 0, -10, 26], a: "snap outLow", b: [-6, 0, 14], low: 9 }),
    c.s("1b", { on: "R", R: [-6, 36, 34], L: [6, 18, -10, 26], a: "outLow snap", b: [-6, 0, -14], low: 9 }),
    c.s("1b", { on: "L", L: [6, 54, 34], R: [-6, 36, -10, 26], a: "snap outLow", b: [-6, 0, 14], low: 9 }),
    c.s("1b", { on: "R", R: [-6, 72, 34], L: [6, 54, -10, 26], a: "outLow snap", b: [-6, 0, -14], low: 9 }),
  );
  const kicksBack = join(
    c.s("1b", { on: "R", L: [6, 112, 10, -10, 24], a: "swB swF", b: [-8, 0, 10] }),
    c.s("1b", { on: "L", L: [8, 44, 14], a: "bentF bentB", b: [8] }),
    c.s("1b", { on: "L", R: [-6, 90, 10, -10, 24], a: "swF swB", b: [-8, 0, -10] }),
    c.s("1b", { on: "R", R: [-8, 18, 14], a: "bentB bentF", b: [8] }),
    c.s("1b", { on: "R", L: [6, 62, 10, -10, 24], a: "swB swF", b: [-8, 0, 10] }),
    c.s("1b", { on: "L", L: [9, 0, 14], a: "bentF bentB", b: [8] }),
    c.s("0.5b", { on: "R", R: [-9, -6, 10, 24], a: "bentF bentF" }),
    c.s("0.5b", { on: "L", a: "bentB bentF" }),
    c.s("1p", { on: "R", R: [-12, 0, 20], L: [16, 6, 20, -18], a: "outHi bentF", b: [0, -8] }),
  );
  seq("Swing triple step", "Triple left, triple right, rock step", "Swing and show", 138, 4, join(triple, change));
  seq("Chicken walk", "Strut forward on turned-out toes, kick back home", "Swing and show", 138, 4, join(chicken, kicksBack));
  full("Swing Jive", "1940s dance halls", SWING, 138, 4, 3, twice(join(triple, change)), chicken, kicksBack, triple, change, "Spin 2s / Jazz hands 2p");
}
{
  const c = new Caller("Disco", { low: 3, h: 13 });
  const point = join(
    c.s("1p", { on: "R", L: [26, 0, 20, 20], R: [-22, 0, 14], a: "hip pointUp", b: [-3, -8, -12], hd: [-24, -16] }),
    c.s("1p", { on: "L", L: [26, 0, 14], a: "hip pointX", b: [8, 8, 16], hd: [12, 12] }),
    c.s("1p", { on: "R", a: "hip pointUp", b: [-3, -8, -12], hd: [-24, -16] }),
    c.s("1p", { on: "L", a: "hip pointX", b: [8, 8, 16], hd: [12, 12] }),
  );
  c.home();
  const roll = join(
    c.s("0.5b", { on: "R", R: [-16, 0], L: [10, 0], a: "roll1 roll2", b: [6, 0, -14], low: 8 }),
    c.s("0.5b", { on: "R", a: "roll2 roll1", b: [6, 0, -18], low: 11 }),
    c.s("0.5b", { on: "R", a: "roll1 roll2", b: [6, 0, -14], low: 8 }),
    c.s("0.5b", { on: "R", a: "roll2 roll1", b: [6, 0, -18], low: 11 }),
    c.s("1p", { on: "L", L: [18, 0, 18], a: "clapSide", b: [0, 6, 14] }),
    c.s("1p", { on: "R", a: "hip outHi", b: [0, -8] }),
  );
  c.home();
  const walk = join(
    c.s("1b", { on: "L", L: [6, 26, 10], a: "bentB runF", b: [2, 0, 10] }),
    c.s("1b", { on: "R", R: [-6, 52, 10], a: "runF bentB", b: [2, 0, -10] }),
    c.s("1b", { on: "L", L: [6, 78, 10], a: "bentB runF", b: [2, 0, 10] }),
    c.s("1p", { on: "L", R: [-8, 112, 10, -14, 26], a: "clapUp", b: [-8] }),
    c.s("1b", { on: "R", R: [-7, 52, 10], a: "runF bentB", b: [5, 0, -10] }),
    c.s("1b", { on: "L", L: [7, 26, 10], a: "bentB runF", b: [5, 0, 10] }),
    c.s("1b", { on: "R", R: [-9, 0, 10], a: "runF bentB", b: [5, 0, -10] }),
    c.s("1p", { on: "R", L: [16, 2, 24, 24], a: "clap", b: [4, -4] }),
  );
  c.home();
  const side = join(
    c.s("1b", { on: "L", L: [34, 0, 16], a: "outLow bentF", b: [0, 6] }),
    c.s("1p", { on: "L", R: [18, 4, 20, 30], a: "outHi snap", b: [0, 8, 8] }),
    c.s("1b", { on: "R", R: [-12, 0, 16], a: "bentF outLow", b: [0, -6] }),
    c.s("1p", { on: "R", L: [4, 4, 20, 30], a: "snap outHi", b: [0, -8, -8] }),
  );
  const spin = join(
    c.s("1b", { on: "L", L: [30, 0, 40], a: "outHi bentF", b: [0, 6, 14] }),
    c.s("2s", { on: "R", turn: 360, go: [30, 0], L: [9, 0], R: [-9, 0], a: "first", low: -1 }),
    c.s("1p", { on: "L", L: [22, 0, 18], a: "hip pointUp", b: [-3, 8] }),
    c.s("1b", { on: "R", R: [-34, 0, 40], a: "bentF outHi", b: [0, -6, -14] }),
    c.s("2s", { on: "L", turn: -360, go: [-30, 0], L: [9, 0], R: [-9, 0], a: "first", low: -1 }),
    c.s("1p", { on: "R", R: [-22, 0, 18], a: "pointUp hip", b: [-3, -8] }),
  );
  seq("Disco point", "Finger to the sky, finger to the floor", "Disco and 60s", 120, 2, both(point));
  seq("Roll and clap", "Rolling fists, then a clap", "Disco and 60s", 120, 2, both(roll));
  seq("Disco walk", "Strut forward, kick and clap, strut back", "Disco and 60s", 120, 2, walk);
  full("Disco Fever", "1970s dance floor", SWING, 120, 2, 5, both(point), both(roll), walk, spin, both(point), "Spin 2s / Point up 2p");
  full("The Hustle", "New York discos, 1975", SWING, 116, 2, 5, twice(side), walk, spin, twice(side), both(roll), walk, "Spin 2s / <Point up 2p");
}

// ======== Ballroom ========
{
  const c = new Caller("Waltz", { h: 3, a: "lead hold" });
  const up = -7;
  const quarter = (a: string, b: string, d: string, e: string) => join(
    c.s("1s", { go: [0, 34], L: [6, 0, 8, 0], R: [-7, -34, 8, 40], on: "L", low: 6, a, b: [0, 0, -8], hd: [14, -6] }),
    c.s("1s", { turn: 90, go: [-20, 0], R: [-16, 0, 8, 22], on: "R", low: up, a: b, b: [-3, 6], hd: [16, -8, 6] }),
    c.s("1s", { go: [-7, 0], L: [8, 0, 8, 18], R: [-9, 0, 8, 18], on: "L", low: up + 2, a: b, b: [-3, 8], hd: [16, -8, 8] }),
    c.s("1s", { go: [0, -34], R: [-6, 0, 8, 0], L: [7, 34, 8, -4], on: "R", low: 6, a: d, b: [0, 0, 8], hd: [12, -6] }),
    c.s("1s", { turn: 90, go: [20, 0], L: [16, 0, 8, 22], on: "L", low: up, a: e, b: [-3, -6], hd: [-10, -8, -6] }),
    c.s("1s", { go: [7, 0], R: [-8, 0, 8, 18], L: [9, 0, 8, 18], on: "R", low: up + 2, a: e, b: [-3, -8], hd: [-10, -8, -8] }),
  );
  const box = quarter("lead hold", "bow hold", "lead hold", "outHi hold") + " / " + quarter("lead hold", "bow hold", "lead hold", "outHi hold");
  c.home();
  const balance = join(
    c.s("1s", { L: [38, 0, 14], on: "L", low: 7, a: "second hold", b: [0, 4], hd: [20] }),
    c.s("1s", { R: [24, -4, 12, 24], L: [38, 0, 14, 20], on: "L", low: -5, a: "outHi first", b: [-4, 12, 6], hd: [26, -12, 8] }),
    c.s("1s", { L: [38, 0, 14, 0], on: "L", low: 2, a: "second low5", b: [0, 6], hd: [10] }),
    c.s("1s", { R: [-14, 0, 14], on: "R", low: 7, a: "hold second", b: [0, -4], hd: [-20] }),
    c.s("1s", { L: [0, -4, 12, 24], R: [-14, 0, 14, 20], on: "R", low: -5, a: "first outHi", b: [-4, -12, -6], hd: [-26, -12, -8] }),
    c.s("1s", { R: [-14, 0, 14, 0], on: "R", low: 2, a: "low5 second", b: [0, -6], hd: [-10] }),
  );
  const spin = join(
    c.s("1s", { L: [22, 10, 40], on: "L", low: 6, a: "second hold", b: [0, 0, 18] }),
    c.s("2s", { turn: 360, go: [14, 6], L: [6, 0, 14, 20], R: [-6, 0, 14, 20], on: "R", low: -5, a: "crown", b: [-3], hd: [0, -8] }),
    c.s("1s", { L: [30, 0, 16], on: "L", low: 6, a: "second", b: [0, 6], hd: [24] }),
    c.s("1s", { R: [10, -14, 24, 40], on: "L", low: 12, a: "outLow bentF", b: [10, 8, 8], hd: [20, 8] }),
    c.s("1s", { on: "L", low: 14, a: "outLow belt", b: [18, 6, 10], hd: [10, 14] }),
  );
  seq("Waltz turning box", "Step, rise and close, a quarter turn each bar", "Ballroom and Latin", 96, 5, box);
  seq("Waltz balance", "Sway to one side and to the other", "Ballroom and Latin", 96, 5, twice(balance));
  full("The Waltz", "Ballroom, three beats to the bar", BALL, 96, 5, 1, box, twice(balance), box, balance, spin);
}
