import { BALL, full, LATIN, seq } from "./dancekit";
import { Caller, join, twice } from "./steps";

{
  const c = new Caller("Foxtrot", { h: 4, a: "lead hold", low: 1 });
  const fwd = join(
    c.s("2s", { L: [5, 34, 6], on: "L", b: [-2, 0, -8], hd: [14, -4] }),
    c.s("2s", { R: [-5, 68, 6], on: "R", b: [-2, 0, 8], hd: [14, -4] }),
    c.s("1s", { L: [22, 72, 10], on: "L", low: -2, b: [-2, 6], hd: [18, -6] }),
    c.s("1s", { R: [6, 72, 8], on: "R", b: [-2, 4], hd: [14, -4] }),
    c.s("2s", { go: [14, 0], L: [5, 38, 6], on: "L", b: [2, 0, 8], hd: [10] }),
    c.s("2s", { R: [-5, 4, 6], on: "R", b: [2, 0, -8], hd: [10] }),
    c.s("1s", { L: [22, 0, 10], on: "L", low: -2, b: [-2, 6], hd: [18, -6] }),
    c.s("1s", { R: [6, 0, 8], on: "R", b: [-2, 4], hd: [14, -4] }),
  );
  c.home();
  const prom = join(
    c.s("2s", { turn: 40, L: [4, 34, 10], on: "L", a: "outHi hold", b: [-3, 0, 6], hd: [10, -6] }),
    c.s("2s", { R: [-2, 68, 10], on: "R", a: "snap outLow", b: [0, 0, -10], hd: [-10] }),
    c.s("1s", { turn: -40, L: [54, 40, 14], on: "L", a: "bentF", low: 4 }),
    c.s("1s", { R: [38, 40, 10], on: "R", a: "bentF snap", low: 2 }),
    c.s("1p", { on: "R", L: [56, 46, 22, -20], a: "hat hip", b: [0, -8], hd: [16, 6] }),
    c.s("1p", { on: "R", a: "outHi hip", b: [-4, -8], hd: [16, -8] }),
  );
  c.home();
  const grape = join(
    c.s("1s", { L: [30, 0, 14], on: "L", a: "outLow bentF", b: [0, 4] }),
    c.s("1s", { R: [36, -14, 20, 24], on: "R", a: "bentF outLow", b: [4, 0, -14], hd: [14] }),
    c.s("1s", { L: [64, 0, 14], on: "L", a: "outLow bentF", b: [0, 4] }),
    c.s("1p", { R: [54, 8, 20, 32], on: "L", a: "snap", b: [0, 8, 10], low: 5 }),
    c.s("1s", { R: [34, 0, 14], on: "R", a: "bentF outLow", b: [0, -4] }),
    c.s("1s", { L: [28, -14, 20, 24], on: "L", a: "outLow bentF", b: [4, 0, 14], hd: [-14] }),
    c.s("1s", { R: [-2, 0, 14], on: "R", a: "bentF outLow", b: [0, -4] }),
    c.s("1p", { L: [8, 8, 20, 32], on: "R", a: "snap", b: [0, -8, -10], low: 5 }),
  );
  seq("Foxtrot basic", "Slow, slow, quick, quick", "Ballroom and Latin", 116, 4, fwd);
  full("The Foxtrot", "Big band ballrooms, 1930s", BALL, 116, 4, 1, twice(fwd), grape, prom.replace(/$/, ""), grape.split(" / ").map((s) => `${s}@20`).join(" / "), fwd, "Spin 2s / Bow to partner 2s");
}
{
  const c = new Caller("Tango", { h: 2, low: 9, a: "lead hold", f: 4 });
  const walk = join(
    c.s("2s", { L: [5, 34, 6], on: "L", b: [-2, 0, -12], hd: [-30, -4] }),
    c.s("2s", { R: [-5, 66, 6], on: "R", b: [-2, 0, 12], hd: [-30, -4] }),
    c.s("1p", { L: [6, 92, 6], on: "L", b: [-2, 0, -12], hd: [-30, -4] }),
    c.s("1p", { R: [-26, 94, 10], on: "R", b: [-2, -4], hd: [46, -4] }),
    c.s("2s", { L: [-12, 94, 6, 24], on: "R", b: [-2, -6], hd: [46, -6] }),
  );
  const corte = join(
    c.s("2s", { L: [-8, 40, 14], R: [-26, 94, 10, 0], on: "L", low: 17, a: "outHi hold", b: [-6, 4, 14], hd: [-20, -14] }),
    c.s("1p", { on: "R", low: 6, a: "lead hold", b: [0], hd: [-50] }),
    c.s("1p", { on: "R", L: [-10, 88, 8, 24], hd: [50], low: 6 }),
  );
  const ocho = join(
    c.s("1s", { L: [-24, 60, 40], on: "L", a: "bow belt", b: [0, 0, 26], hd: [-20], h: 6 }),
    c.s("1s", { R: [-42, 66, -10, 24], on: "L", a: "bow belt", b: [0, 0, -26], hd: [20], h: 8 }),
    c.s("1s", { R: [-8, 40, 40], on: "R", a: "belt bow", b: [0, 0, -26], hd: [20], h: 6 }),
    c.s("1s", { L: [10, 46, -10, 24], on: "R", a: "belt bow", b: [0, 0, 26], hd: [-20], h: 8 }),
    c.s("1s", { L: [8, 6, 20], on: "L", a: "lead hold", b: [0, 0, 8] }),
    c.s("1p", { R: [-4, 8, 30, 20, 34], on: "L", a: "lead hold", b: [-4, 0, -10], hd: [-40] }),
    c.s("1p", { R: [-9, 0, 14], on: "R", hd: [40] }),
    c.s("1p", { L: [9, 0, 14, 20], on: "R", hd: [-30] }),
  );
  const fan = join(
    c.s("2s", { L: [44, 0, 20], on: "L", low: 16, a: "outHi waist", b: [-4, 6, 10], hd: [34, -10] }),
    c.s("1p", { on: "L", low: 16, a: "outHi waist", b: [-4, 6, 10], hd: [-50, -4] }),
    c.s("1p", { R: [30, 0, 8, 24], on: "L", low: 7, a: "lead hold", hd: [-20] }),
    c.s("2s", { R: [-14, 0, 20], on: "R", low: 16, a: "waist outHi", b: [-4, -6, -10], hd: [-34, -10] }),
    c.s("1p", { on: "R", low: 16, a: "waist outHi", b: [-4, -6, -10], hd: [50, -4] }),
    c.s("1p", { L: [2, 0, 8, 24], on: "R", low: 7, a: "lead hold", hd: [20] }),
  );
  seq("Tango walk", "Slow, slow, quick, quick, slow, with a snap of the head", "Ballroom and Latin", 116, 10, join(walk, corte));
  seq("Tango lunges", "Sink to the side and look away", "Ballroom and Latin", 116, 10, fan);
  full("The Tango", "Buenos Aires, 1900s", BALL, 116, 10, 1, walk, corte, ocho, fan, walk, corte, ocho, "Spin 2s / Final pose 2p");
}

// ======== Latin ========
{
  const c = new Caller("Cha-cha", { h: 13, low: 2 });
  const basic = join(
    c.s("1s", { L: [4, 28, 16], on: "L", a: "bentB front", b: [2, 0, 12] }),
    c.s("1s", { on: "R", a: "bentF bentB", b: [0, 0, -4] }),
    c.s("0.5s", { L: [14, 0, 14], on: "L", a: "second bentF" }),
    c.s("0.5s", { R: [0, 0, 14], on: "R", a: "second bentF" }),
    c.s("1s", { L: [30, 0, 14], on: "L", a: "second waist", b: [0, 5] }),
    c.s("1s", { R: [10, -28, 20], on: "R", a: "front bentB", b: [2, 0, -14] }),
    c.s("1s", { on: "L", a: "bentB bentF", b: [0, 0, 4] }),
    c.s("0.5s", { R: [6, 0, 14], on: "R", a: "bentF second" }),
    c.s("0.5s", { L: [20, 0, 14], on: "L", a: "bentF second" }),
    c.s("1s", { R: [-12, 0, 14], on: "R", a: "waist second", b: [0, -5] }),
  );
  c.home();
  const newYorker = join(
    c.s("1p", { turn: -80, L: [0, 32, 10], on: "L", a: "outHi out", b: [-4, 0, 14], hd: [60, -6] }),
    c.s("1s", { on: "R", a: "bentF", b: [0] }),
    c.s("0.5s", { turn: 80, L: [18, 0, 14], on: "L", a: "bentF" }),
    c.s("0.5s", { R: [4, 0, 14], on: "R", a: "bentF second" }),
    c.s("1s", { L: [32, 0, 14], on: "L", a: "second", b: [0, 5] }),
    c.s("1p", { turn: 80, go: [22, 0], R: [0, 32, 10], on: "R", a: "out outHi", b: [-4, 0, -14], hd: [-60, -6] }),
    c.s("1s", { on: "L", a: "bentF", b: [0] }),
    c.s("0.5s", { turn: -80, go: [0, 0], R: [-10, 0, 14], on: "R", a: "bentF" }),
    c.s("0.5s", { L: [2, 0, 14], on: "L", a: "second bentF" }),
    c.s("1s", { R: [-30, 0, 14], on: "R", a: "second", b: [0, -5] }),
  );
  seq("Cha-cha basic", "Rock, replace, cha-cha-cha", "Ballroom and Latin", 112, 6, twice(basic));
  seq("New Yorker", "Open out to each side", "Ballroom and Latin", 112, 6, newYorker);
  full("The Cha-cha", "Cuba, 1950s", LATIN, 112, 6, 1, twice(basic), newYorker, basic, "Cha-cha home 1s / Hip pop 1s / Spin 2s / Hip pop 1p / <Hip pop 1p / Open out 2p");
}
{
  const c = new Caller("Rumba", { h: 14, low: 1 });
  const box = join(
    c.s("1s", { L: [26, 0, 14], on: "L", a: "second hold", b: [0, 5], hd: [12] }),
    c.s("1s", { R: [10, 0, 14], on: "R", a: "second hold", b: [0, 0] }),
    c.s("2s", { L: [22, 30, 14], on: "L", a: "outLow reach", b: [-4, 0, 14], hd: [0, -4] }),
    c.s("1s", { R: [-14, 30, 14], on: "R", a: "hold second", b: [0, -5], hd: [-12] }),
    c.s("1s", { L: [4, 30, 14], on: "L", a: "hold second", b: [0, 0] }),
    c.s("2s", { R: [-9, 0, 14], on: "R", a: "chest outLow", b: [6, 0, -10], hd: [0, 6] }),
  );
  c.home();
  const cuca = join(
    c.s("1s", { L: [40, 0, 18, 0], on: "L", a: "hair second", b: [-3, 12], hd: [16, -8] }),
    c.s("1s", { on: "R", a: "hair second", b: [0, -4] }),
    c.s("2s", { L: [8, 0, 14], R: [-10, 0, 14, 24], on: "L", a: "waist low5", b: [0, 4], hd: [0, 6] }),
    c.s("1s", { R: [-40, 0, 18, 0], on: "R", a: "second hair", b: [-3, -12], hd: [-16, -8] }),
    c.s("1s", { on: "L", a: "second hair", b: [0, 4] }),
    c.s("2s", { R: [-8, 0, 14], L: [10, 0, 14, 24], on: "R", a: "low5 waist", b: [0, -4], hd: [0, 6] }),
  );
  c.home();
  const spiral = join(
    c.s("1s", { L: [6, 28, 20], on: "L", a: "bow second", b: [-2, 0, 14] }),
    c.s("1s", { R: [-4, 54, 20], on: "R", a: "second bow", b: [-2, 0, -14] }),
    c.s("2s", { turn: 360, go: [0, 50], R: [-6, 0, 12], L: [8, 2, 14, 30], on: "R", a: "crown", b: [-4], hd: [0, -6], low: -1 }),
    c.s("1s", { L: [8, -26, 16], on: "L", a: "chest reach", b: [6, 0, 12] }),
    c.s("1s", { R: [-9, -50, 16], on: "R", a: "reach chest", b: [6, 0, -12] }),
    c.s("2s", { L: [22, -46, 20, 22], on: "R", a: "outHi hair", b: [-4, -12], hd: [20, -10] }),
  );
  seq("Rumba box", "Side, together, slow, with rolling hips", "Ballroom and Latin", 100, 6, box);
  seq("Cucaracha", "Press out to the side and melt back in", "Ballroom and Latin", 100, 6, cuca);
  full("The Rumba", "Cuba, slow and warm", LATIN, 100, 6, 1, twice(box), cuca, spiral, box, cuca, spiral);
}
{
  const c = new Caller("Salsa", { h: 13, low: 3 });
  const basic = join(
    c.s("1s", { L: [6, 26, 14], on: "L", a: "bentB runF", b: [2, 0, 10] }),
    c.s("1s", { on: "R", a: "bentF bentF", b: [2] }),
    c.s("2s", { L: [9, 0, 14], on: "L", a: "runF bentB", b: [2, 0, -10] }),
    c.s("1s", { R: [-6, -26, 14], on: "R", a: "runF bentB", b: [5, 0, -10] }),
    c.s("1s", { on: "L", a: "bentF bentF", b: [2] }),
    c.s("2s", { R: [-9, 0, 14], on: "R", a: "bentB runF", b: [2, 0, 10] }),
  );
  const sides = join(
    c.s("1s", { L: [36, 0, 16], on: "L", a: "second bentF", b: [0, 6], hd: [14] }),
    c.s("1s", { on: "R", a: "bentF bentF" }),
    c.s("2s", { L: [9, 0, 14], on: "L", a: "bentF bentB" }),
    c.s("1s", { R: [-36, 0, 16], on: "R", a: "bentF second", b: [0, -6], hd: [-14] }),
    c.s("1s", { on: "L", a: "bentF bentF" }),
    c.s("2s", { R: [-9, 0, 14], on: "R", a: "bentB bentF" }),
  );
  const behind = join(
    c.s("1s", { L: [-16, -24, 30], on: "L", a: "outHi bentF", b: [2, 0, 24], hd: [-20] }),
    c.s("1s", { on: "R", a: "bentF", b: [2] }),
    c.s("2s", { L: [10, 0, 14], on: "L", a: "bentF hip" }),
    c.s("1s", { R: [16, -24, 30], on: "R", a: "bentF outHi", b: [2, 0, -24], hd: [20] }),
    c.s("1s", { on: "L", a: "bentF", b: [2] }),
    c.s("2s", { R: [-10, 0, 14], on: "R", a: "hip bentF" }),
  );
  const turn = join(
    c.s("1s", { L: [2, 24, 6], on: "L", a: "bentF outLow", b: [0, 0, -14] }),
    c.s("1s", { turn: -180, L: [-6, -24, 14], R: [8, 0, 14], on: "R", a: "first" }),
    c.s("2s", { turn: -180, L: [10, 0, 14], R: [-9, 0, 14], on: "L", a: "bentF hair" }),
    c.s("1s", { R: [-6, -26, 14], on: "R", a: "outHi bentB", b: [4, 0, -10] }),
    c.s("1s", { on: "L", a: "bentF" }),
    c.s("2s", { R: [-9, 0, 14], on: "R", a: "second", b: [-3] }),
  );
  seq("Salsa basic", "Forward and back on 1, 2, 3 and 5, 6, 7", "Ballroom and Latin", 160, 6, twice(basic));
  seq("Salsa open breaks", "Cross behind and open the arm", "Ballroom and Latin", 160, 6, twice(behind));
  seq("Salsa right turn", "Step, half turn, half turn", "Ballroom and Latin", 160, 6, join(basic, turn));
  full("The Salsa", "New York and the Caribbean", LATIN, 160, 6, 3, twice(basic), twice(sides), twice(behind), join(basic, turn), twice(behind), join(sides, turn), "Hip pop 1p / <Hip pop 1p / Final pose 2p / Clap 1p / Clap 1p / Open out 2p");
}
