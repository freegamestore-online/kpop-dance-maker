import { full, LATIN, seq, STREET } from "./dancekit";
import { Caller, join, twice } from "./steps";

{
  const c = new Caller("Bachata", { h: 12, low: 3 });
  const side = join(
    c.s("1s", { L: [24, 0, 14], on: "L", a: "bentF bentF", b: [0, 3] }),
    c.s("1s", { R: [8, 0, 14], on: "R", a: "bentB bentF" }),
    c.s("1s", { L: [42, 0, 14], on: "L", a: "bentF bentF", b: [0, 3] }),
    c.s("1p", { R: [26, 2, 14, 36], on: "L", h: 20, a: "hair hip", b: [0, 6, 8], hd: [14] }),
    c.s("1s", { R: [10, 0, 14], on: "R", a: "bentF bentF", b: [0, -3] }),
    c.s("1s", { L: [26, 0, 14], on: "L", a: "bentF bentB" }),
    c.s("1s", { R: [-9, 0, 14], on: "R", a: "bentF bentF", b: [0, -3] }),
    c.s("1p", { L: [7, 2, 14, 36], on: "R", h: 20, a: "hip hair", b: [0, -6, -8], hd: [-14] }),
  );
  const front = join(
    c.s("1s", { L: [8, 24, 14], on: "L", a: "bentB bentF", b: [0, 0, 8] }),
    c.s("1s", { R: [-8, 46, 14], on: "R", a: "bentF bentB", b: [0, 0, -8] }),
    c.s("1s", { L: [8, 68, 14], on: "L", a: "bentB bentF", b: [0, 0, 8] }),
    c.s("1p", { R: [-8, 70, 14, 36], on: "L", h: 20, a: "low", b: [-6] }),
    c.s("1s", { R: [-8, 44, 14], on: "R", a: "bentF bentB", b: [4, 0, -8] }),
    c.s("1s", { L: [8, 22, 14], on: "L", a: "bentB bentF", b: [4, 0, 8] }),
    c.s("1s", { R: [-9, 0, 14], on: "R", a: "bentF bentB", b: [4, 0, -8] }),
    c.s("1p", { L: [9, 2, 14, 36], on: "R", h: 20, a: "low", b: [6] }),
  );
  const circle = join(
    c.s("1s", { L: [20, 0, 20], R: [-18, 0, 20], on: "L", a: "waist", b: [0, -6], h: 18, low: 8 }),
    c.s("1s", { on: "C", a: "waist", lean: [-8, 0], b: [10], low: 9 }),
    c.s("1s", { on: "R", a: "waist", b: [0, 6], h: 18, low: 8 }),
    c.s("1s", { on: "C", a: "waist", lean: [8, 0], b: [-12], low: 6 }),
  );
  const turn = join(
    c.s("1s", { L: [30, 0, 40], on: "L", a: "bentF", b: [0, 0, 14] }),
    c.s("1s", { turn: 180, go: [28, 0], R: [10, 0, 14], L: [-6, 0], on: "R", a: "first" }),
    c.s("1s", { turn: 180, L: [16, 0, 14], R: [-10, 0, 10], on: "L", a: "first" }),
    c.s("1p", { R: [2, 2, 14, 36], on: "L", h: 20, a: "outHi hip", b: [0, 6] }),
    c.s("1s", { R: [-26, 0, 40], on: "R", a: "bentF", b: [0, 0, -14] }),
    c.s("1s", { turn: -180, go: [-28, 0], L: [-10, 0, 14], R: [6, 0], on: "L", a: "first" }),
    c.s("1s", { turn: -180, R: [-14, 0, 14], L: [8, 0, 10], on: "R", a: "first" }),
    c.s("1p", { L: [2, 2, 14, 36], on: "R", h: 20, a: "hip outHi", b: [0, -6] }),
  );
  seq("Bachata basic", "Three steps and a tap with the hip", "Ballroom and Latin", 126, 6, side);
  seq("Hip circles", "Slow circles, knees soft", "Ballroom and Latin", 104, 6, twice(circle));
  full("The Bachata", "Dominican Republic", LATIN, 126, 6, 3, twice(side), front, circle, circle, turn, side, front, circle, "Spin 2s / Final pose 2p");
}
{
  const c = new Caller("Samba", { h: 12, low: 6 });
  const whisk = join(
    c.s("0.5b", { L: [28, 0, 16], on: "L", a: "outHi second", b: [-4, 6], low: 9, hd: [14] }),
    c.s("0.5b", { R: [16, -20, 30, 38], on: "R", a: "outHi bentF", b: [-2, 6, -12], low: 3, hd: [14] }),
    c.s("1b", { on: "L", R: [14, -18, 30, 40], a: "outHi bentF", b: [-4, 8], low: 9, hd: [14] }),
    c.s("0.5b", { R: [-16, 0, 16], on: "R", a: "second outHi", b: [-4, -6], low: 9, hd: [-14] }),
    c.s("0.5b", { L: [-4, -20, 30, 38], on: "L", a: "bentF outHi", b: [-2, -6, 12], low: 3, hd: [-14] }),
    c.s("1b", { on: "R", L: [-2, -18, 30, 40], a: "bentF outHi", b: [-4, -8], low: 9, hd: [-14] }),
  );
  c.home();
  const nope = join(
    c.s("0.5b", { L: [8, -16, 20], R: [-8, 6, 14, 10], on: "L", a: "outLow second", b: [-4, 0, 8], h: 18 }),
    c.s("0.5b", { R: [-9, 4, 14], on: "R", a: "second outLow", h: 14, b: [-4] }),
    c.s("0.5b", { L: [9, 2, 14], on: "L", a: "outHi second", h: 16, b: [-4] }),
    c.s("0.5b", { R: [-8, -16, 20], L: [8, 6, 14, 10], on: "R", a: "second outLow", b: [-4, 0, -8], h: 18 }),
    c.s("0.5b", { L: [9, 4, 14], on: "L", a: "outLow second", h: 14, b: [-4] }),
    c.s("0.5b", { R: [-9, 2, 14], on: "R", a: "second outHi", h: 16, b: [-4] }),
    c.s("0.5b", { L: [9, -14, 20], on: "L", a: "v", b: [-6], h: 18 }),
    c.s("0.5b", { on: "R", a: "v", b: [-6], h: 18 }),
  );
  c.home();
  const volta = join(
    c.s("0.5b", { R: [12, 14, 20], on: "R", a: "bow outLow", b: [-2, 8, 10], low: 9, hd: [14] }),
    c.s("0.5b", { L: [26, -4, 20, 34], on: "L", a: "bow outLow", b: [-2, 6, 6], low: 4, hd: [14] }),
    c.s("0.5b", { R: [30, 14, 20], on: "R", a: "bow outLow", b: [-2, 8, 10], low: 9, hd: [14] }),
    c.s("0.5b", { L: [44, -4, 20, 34], on: "L", a: "bow outLow", b: [-2, 6, 6], low: 4, hd: [14] }),
    c.s("0.5b", { R: [48, 14, 20], on: "R", a: "bow outLow", b: [-2, 8, 10], low: 9, hd: [14] }),
    c.s("0.5b", { L: [62, -4, 20, 34], on: "L", a: "bow outLow", b: [-2, 6, 6], low: 4, hd: [14] }),
    c.s("1b", { R: [66, 14, 20], on: "R", a: "bow outLow", b: [-2, 8, 10], low: 9, hd: [14] }),
  );
  const back = volta.split(" / ").map((s) => `<${s.replace("<", "")}@72`).join(" / ");
  seq("Samba whisk", "Side, tuck behind, replace, always bouncing", "Ballroom and Latin", 100, 14, twice(whisk));
  seq("Samba on the spot", "Quick feet and hips, carnival style", "Ballroom and Latin", 100, 14, twice(nope));
  full("The Samba", "Rio carnival", LATIN, 100, 14, 5, twice(whisk), twice(nope), volta, back, whisk, twice(nope), "Spin 2s / Victory 2p");
}

// ======== Street and club ========
{
  const c = new Caller("Locking", { low: 6, h: 6 });
  const W: [number, number, number] = [24, 0, 24], V: [number, number, number] = [-24, 0, 24];
  const lock = join(
    c.s("1p", { L: W, R: V, on: "C", a: "upBent", b: [-6], low: 2, hd: [0, -10] }),
    c.s("1p", { on: "C", a: "lock", b: [24], low: 14, hd: [0, 14] }),
    c.s("1p", { on: "L", a: "pointOut lock", b: [2, 8, 10], hd: [40], low: 6 }),
    c.s("1p", { on: "C", a: "lock", b: [24], low: 14, hd: [0, 14] }),
    c.s("1p", { on: "R", a: "lock pointOut", b: [2, -8, -10], hd: [-40], low: 6 }),
    c.s("1p", { on: "C", a: "muscle", b: [-6], low: 3, hd: [0, -8] }),
    c.s("2p", { on: "C", a: "lock", b: [26], low: 16, hd: [0, 14] }),
  );
  const rock = join(
    c.s("1p", { on: "L", a: "lock", b: [20, 10], low: 20, h: 16 }),
    c.s("0.5p", { on: "C", a: "lock", b: [14], low: 22 }),
    c.s("0.5p", { on: "C", a: "muscle", b: [-4], low: 4 }),
    c.s("1p", { on: "R", a: "lock", b: [20, -10], low: 20, h: 16 }),
    c.s("0.5p", { on: "C", a: "lock", b: [14], low: 22 }),
    c.s("0.5p", { on: "C", a: "muscle", b: [-4], low: 4 }),
  );
  c.home();
  const skoob = join(
    c.s("0.5b", { on: "R", L: [10, 26, 10, 30, 42], a: "cross", b: [8], low: 5 }),
    c.s("0.5b", { on: "R", L: [22, 62, 14, -10, 40], a: "pointOut bentB", b: [-8, -4], low: 5 }),
    c.s("0.5b", { on: "L", L: [10, 4, 14], R: [-12, -8, 14, 34], a: "bentF", b: [8] }),
    c.s("0.5b", { on: "R", R: [-12, 0, 14], a: "clap", b: [6] }),
    c.s("0.5b", { on: "L", R: [-10, 26, 10, 30, 42], a: "cross", b: [8], low: 5 }),
    c.s("0.5b", { on: "L", R: [-22, 62, 14, -10, 40], a: "bentB pointOut", b: [-8, 4], low: 5 }),
    c.s("0.5b", { on: "R", R: [-10, 4, 14], L: [12, -8, 14, 34], a: "bentF", b: [8] }),
    c.s("0.5b", { on: "L", L: [12, 0, 14], a: "clap", b: [6] }),
  );
  const which = join(
    c.s("1b", { on: "R", L: [66, 10, 20, 4, 32], a: "outHi bentF", b: [0, -12], hd: [16] }),
    c.s("1p", { on: "L", L: [12, 0, 16], R: [-12, 0, 16, 26], a: "lock", b: [18], low: 10 }),
    c.s("1b", { on: "L", R: [-66, 10, 20, 4, 32], a: "bentF outHi", b: [0, 12], hd: [-16] }),
    c.s("1p", { on: "R", R: [-12, 0, 16], L: [12, 0, 16, 26], a: "lock", b: [18], low: 10 }),
  );
  seq("Lock and point", "Twirl up, lock, point, lock", "Hip-hop and robot", 108, 9, lock);
  seq("Scoobot", "Knee, kick, step, clap", "Hip-hop and robot", 108, 9, twice(skoob));
  full("Locking", "Los Angeles funk, 1970s", STREET, 108, 9, 5, lock, twice(skoob), rock, which, lock, skoob, rock, "Spin 2s / Lunge 2p");
}
{
  const c = new Caller("Toprock", { low: 8, h: 5, f: 4 });
  const cross = join(
    c.s("1b", { on: "R", R: [12, 18, 24], L: [10, -4, 10, 34], a: "outHi outLow", b: [6, 6, 16], hd: [0, 4] }),
    c.s("0.5b", { on: "L", R: [-12, 6, 14, 26, 8], L: [10, -4, 16], a: "cross", b: [12] }),
    c.s("0.5b", { on: "R", R: [-16, 0, 20], a: "cross", b: [12] }),
    c.s("1b", { on: "L", L: [-12, 18, 24], R: [-10, -4, 10, 34], a: "outLow outHi", b: [6, -6, -16], hd: [0, 4] }),
    c.s("0.5b", { on: "R", L: [12, 6, 14, 26, 8], R: [-10, -4, 16], a: "cross", b: [12] }),
    c.s("0.5b", { on: "L", L: [16, 0, 20], a: "cross", b: [12] }),
  );
  const kick = join(
    c.s("0.5b", { on: "L", R: [-10, 50, 14, -10, 30], a: "swF swB", b: [-6] }),
    c.s("0.5b", { on: "R", R: [-12, 4, 18], L: [14, -8, 14, 34], a: "cross", b: [14] }),
    c.s("1b", { on: "L", L: [18, 0, 20], a: "guard", b: [8, 6, 10] }),
    c.s("0.5b", { on: "R", L: [10, 50, 14, -10, 30], a: "swB swF", b: [-6] }),
    c.s("0.5b", { on: "L", L: [12, 4, 18], R: [-14, -8, 14, 34], a: "cross", b: [14] }),
    c.s("1b", { on: "R", R: [-18, 0, 20], a: "guard", b: [8, -6, -10] }),
  );
  const salsa = join(
    c.s("0.5b", { on: "L", L: [30, 0, 26], a: "outLow cross", b: [6, 8] }),
    c.s("0.5b", { on: "R", R: [18, -14, 26, 30], a: "cross", b: [10, 0, -14] }),
    c.s("1b", { on: "L", L: [40, 4, 26], a: "outHi bentB", b: [2, 8, 8], low: 12 }),
    c.s("0.5b", { on: "R", R: [-10, 0, 26], a: "cross outLow", b: [6, -8] }),
    c.s("0.5b", { on: "L", L: [2, -14, 26, 30], a: "cross", b: [10, 0, 14] }),
    c.s("1b", { on: "R", R: [-20, 4, 26], a: "bentB outHi", b: [2, -8, -8], low: 12 }),
  );
  seq("Toprock cross step", "Step across, arms open, come back and cross", "Hip-hop and robot", 112, 9, twice(cross));
  seq("Toprock side step", "Side, behind, side, both ways", "Hip-hop and robot", 112, 9, twice(salsa));
  full("Breakers' Toprock", "The Bronx, 1970s", STREET, 112, 9, 3, twice(cross), kick, twice(salsa), kick, cross, "Low bounce 1b / Low bounce 1b / Reach down 1p / Hero landing 1p / Hero landing 2p / B-boy stance 2p");
}
{
  const c = new Caller("House", { low: 8, h: 6 });
  const jack = join(
    c.s("0.5s", { L: [16, 0, 16], R: [-16, 0, 16], on: "C", a: "bentF", b: [16], low: 10, lean: [-5, 0] }),
    c.s("0.5s", { on: "C", a: "bentB", b: [-14], low: 6, lean: [5, 0] }),
    c.s("0.5s", { on: "C", a: "bentF", b: [16], low: 10, lean: [-5, 0] }),
    c.s("0.5s", { on: "C", a: "bentB", b: [-14], low: 6, lean: [5, 0] }),
  );
  c.home();
  const cross = join(
    c.s("0.5b", { on: "R", R: [8, 14, 20], L: [12, -4, 10, 30], a: "outLow bentF", b: [6, 0, 14] }),
    c.s("0.5b", { on: "L", L: [22, -6, 20], a: "bentF", b: [6] }),
    c.s("0.5b", { on: "R", R: [-10, 0, 16], a: "bentB bentF", b: [6] }),
    c.s("0.5b", { on: "R", L: [16, 22, 14, -16, 6], a: "bentB runF", b: [2, 0, -8] }),
    c.s("0.5b", { on: "L", L: [-8, 14, 20], R: [-12, -4, 10, 30], a: "bentF outLow", b: [6, 0, -14] }),
    c.s("0.5b", { on: "R", R: [-22, -6, 20], a: "bentF", b: [6] }),
    c.s("0.5b", { on: "L", L: [10, 0, 16], a: "bentF bentB", b: [6] }),
    c.s("0.5b", { on: "L", R: [-16, 22, 14, -16, 6], a: "runF bentB", b: [2, 0, 8] }),
  );
  const loose = join(
    c.s("0.5b", { on: "L", L: [6, 0, 14], R: [-16, 14, 20, 30, 28], a: "bentF bentB", b: [6, 6] }),
    c.s("0.5b", { on: "R", R: [-6, 0, 14], L: [22, 6, 30, 10, 14], a: "outLow bentF", b: [4, -8] }),
    c.s("0.5b", { on: "R", L: [16, 14, 20, 30, 28], a: "bentB bentF", b: [6, -6] }),
    c.s("0.5b", { on: "L", L: [6, 0, 14], R: [-22, 6, 30, 10, 14], a: "bentF outLow", b: [4, 8] }),
  );
  const skate = join(
    c.s("1b", { on: "L", L: [36, 6, 30], R: [-4, -14, 30, 34], a: "swB swF", b: [10, 6, 16], low: 13 }),
    c.s("1b", { on: "R", R: [-24, 6, 30], L: [16, -14, 30, 34], a: "swF swB", b: [10, -6, -16], low: 13 }),
  );
  seq("House jack", "Ride the beat through the chest", "Hip-hop and robot", 122, 13, twice(jack));
  seq("House cross step", "Cross, back, side, heel", "Hip-hop and robot", 122, 13, twice(cross));
  full("House", "Chicago and New York clubs", STREET, 122, 13, 3, twice(jack), twice(cross), twice(loose), twice(skate), jack, cross, twice(loose), jack, "Spin 2s / Power stance 2p");
}
