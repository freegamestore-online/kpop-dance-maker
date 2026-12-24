import { full, KPOP, seq } from "./dancekit";
import { both, Caller, flip, join, twice } from "./steps";

// ======== K-pop style, our own ========
{
  const c = new Caller("Idol", { low: 4, h: 10, f: 1 });
  const bop = join(
    c.s("1b", { on: "L", L: [20, 0, 16], R: [-8, 2, 14, 30], a: "cheek hip", b: [0, -6], hd: [10, 0, 10] }),
    c.s("1b", { on: "R", R: [-16, 0, 16], L: [10, 2, 14, 30], a: "hip cheek", b: [0, 6], hd: [-10, 0, -10] }),
    c.s("0.5b", { on: "L", L: [16, 0, 16], R: [-10, 0, 14, 28], a: "elbowOut", b: [0, 0, 14] }),
    c.s("0.5b", { on: "R", R: [-14, 0, 16], L: [12, 0, 14, 28], a: "elbowOut", b: [0, 0, -14] }),
    c.s("1p", { on: "L", L: [18, 0, 18], a: "outHi outHi", b: [-3] }),
  );
  const skip = join(
    c.s("0.5b", { on: "R", R: [-8, 0, 12], L: [10, 22, 10, 30, 34], jump: 4, a: "runB runF", b: [-2] }),
    c.s("0.5b", { on: "L", L: [10, 4, 12], a: "bentF", low: 8 }),
    c.s("0.5b", { on: "L", R: [-10, 22, 10, 30, 34], jump: 4, a: "runF runB", b: [-2] }),
    c.s("0.5b", { on: "R", R: [-10, 4, 12], a: "bentF", low: 8 }),
    c.s("1p", { on: "C", L: [16, 0, -6, 14], R: [-16, 0, -6, 14], a: "face2", low: 10, hd: [0, 4, 12] }),
    c.s("1p", { on: "L", L: [18, 0, 18], R: [-14, 0, 14, 28], a: "heart", hd: [8, 0, -10], b: [0, 6] }),
  );
  full("Cherry Soda", "Sweet, quick and bubbly", KPOP, 122, 0, 5, both(bop), skip, skip, "Finger heart 1p / <Finger heart 1p / Big heart 2s", both(bop), "Low bounce 1b / Star jump 1b / Spin 1s / Peace 1p", skip, "Flower face 2p / Blow a kiss 2s / Final pose 4p");
  seq("Cheek pop bop", "Hip, hip, elbows, arms up", "K-pop", 122, 0, both(bop));
  seq("Skip and heart", "Two skips, a wink and a heart", "K-pop", 122, 0, skip);
}
{
  const c = new Caller("Velvet", { low: 6, h: 14, f: 2 });
  const slink = join(
    c.s("1s", { on: "L", L: [6, 24, 8], a: "low5 hip", b: [-4, 0, 12], hd: [-10, 4] }),
    c.s("1s", { on: "R", R: [-5, 46, 8], a: "hair hip", b: [-4, 0, -12], hd: [10, 0, 8] }),
    c.s("1s", { on: "L", L: [22, 48, 18], a: "outLow hip", b: [0, 10], h: 18 }),
    c.s("1p", { on: "R", a: "waist", b: [0, -8, -8], h: 20, hd: [30] }),
  );
  const roll = join(
    c.s("1s", { on: "C", a: "low", b: [-14], lean: [-3, 0], low: 5, hd: [0, -14] }),
    c.s("1s", { on: "C", a: "waist", b: [-16], lean: [5, 0], low: 10, hd: [0, 6] }),
    c.s("1s", { on: "C", a: "waist", b: [14], lean: [-6, 0], low: 16, hd: [0, 14] }),
    c.s("1p", { on: "L", a: "hair waist", b: [-4, 8], low: 5, hd: [-20, -4] }),
  );
  const back = join(
    c.s("1s", { on: "R", R: [-8, 24, 20], a: "outLow low5", b: [2, -6, -10] }),
    c.s("1s", { on: "L", L: [10, 2, 20], a: "low5 outLow", b: [2, 6, 10] }),
    c.s("1s", { on: "R", R: [-12, 0, 18], a: "crossUp", b: [-4], hd: [0, -8] }),
    c.s("1p", { on: "R", L: [18, 4, 20, 26], a: "hip outHi", b: [0, -10], hd: [-20] }),
  );
  full("Velvet Night", "Slow burn, all hips and hands", KPOP, 104, 2, 3, slink, roll, back, "Hair sweep 1s / Head back 1s / Body roll 1s / Chest in 1s", flip(slink), flip(roll), flip(back), "Look back 2s / Shh 2p", slink, roll, back, "Spin 2s / Final pose 2p");
  seq("Velvet walk", "Slink forward, roll down, melt back", "K-pop", 104, 2, join(slink, roll, back));
}
{
  const c = new Caller("Thunder", { low: 9, h: 5, f: 4 });
  const hits = join(
    c.s("0.5p", { on: "L", L: [30, 0, 24], R: [-20, 0, 24], a: "elbowUp punch", b: [4, 0, 22] }),
    c.s("0.5p", { on: "C", a: "guard", b: [6] }),
    c.s("0.5p", { on: "R", a: "punch elbowUp", b: [4, 0, -22] }),
    c.s("0.5p", { on: "C", a: "guard", b: [6] }),
    c.s("1p", { on: "L", low: 20, a: "outHi acrossLow", b: [10, 8, 14], hd: [30, 4] }),
    c.s("1p", { on: "C", low: 6, a: "crossUp", b: [-4], hd: [0, 8] }),
  );
  const stomp = join(
    c.s("0.5p", { on: "L", R: [-14, 24, 14, 10, 40], a: "muscle", b: [8] }),
    c.s("0.5p", { on: "C", R: [-24, 0, 24], a: "lock", b: [16], low: 16 }),
    c.s("0.5p", { on: "R", L: [14, 24, 14, 10, 40], a: "muscle", b: [8] }),
    c.s("0.5p", { on: "C", L: [28, 0, 24], a: "lock", b: [16], low: 16 }),
    c.s("0.5p", { on: "L", a: "pointF hip", b: [2, 0, -16], hd: [0, 6] }),
    c.s("0.5p", { on: "R", a: "hip pointF", b: [2, 0, 16], hd: [0, 6] }),
    c.s("1p", { on: "C", a: "fold", b: [-3], low: 6, hd: [0, 6] }),
  );
  const slash = join(
    c.s("1p", { on: "R", a: "pointUp across", b: [-2, -10, -16], hd: [24, -6], low: 12 }),
    c.s("1p", { on: "L", a: "acrossLow outLow", b: [14, 8, -20], hd: [-10, 8], low: 18 }),
    c.s("0.5p", { on: "C", a: "elbowOut", b: [12], low: 12 }),
    c.s("0.5p", { on: "C", a: "elbowOut", b: [-12], low: 8 }),
    c.s("1p", { on: "C", a: "up", b: [-4], low: 5, hd: [0, -10] }),
  );
  full("Thunder Stage", "Big, sharp and loud", KPOP, 136, 1, 5, "Power stance 2p / Arms crossed high 2p", twice(hits), stomp, both(slash), "Reach down 1p / Tuck jump 1b / Hero landing 2p", twice(hits), stomp, stomp, slash, "Drop and point 2p / Power stance 2p");
  seq("Thunder hits", "Punch, punch, slash, cross", "K-pop", 136, 1, both(hits));
  seq("Stomp and point", "Stomp each foot, point it out", "K-pop", 136, 1, stomp);
}
{
  const c = new Caller("Moonlight", { low: 1, h: 5, f: 0 });
  const reach = join(
    c.s("2s", { on: "R", R: [-10, 0, 16], L: [14, 14, 18, 24], a: "reach chest", b: [6, 0, -12], hd: [10, -6] }),
    c.s("2s", { on: "L", L: [22, 8, 18], R: [-10, 0, 16, 30], a: "outHi chest", b: [-4, 10, 10], hd: [24, -10] }),
    c.s("2s", { on: "R", R: [-10, 0, 16], a: "heart", b: [12, -4], low: 7, hd: [0, 14] }),
    c.s("2s", { on: "C", L: [12, 0, 18], a: "second", b: [-6], low: -1, hd: [0, -10] }),
  );
  const sway = join(
    c.s("1s", { on: "L", L: [26, 0, 18], R: [-8, 0, 16, 26], a: "waveHi low5", b: [0, 12], hd: [16] }),
    c.s("1s", { on: "L", a: "waveMid first", b: [0, 6, 10], low: 4 }),
    c.s("1s", { on: "R", R: [-18, 0, 18], L: [16, 0, 16, 26], a: "low5 waveHi", b: [0, -12], hd: [-16] }),
    c.s("1s", { on: "R", a: "first waveMid", b: [0, -6, -10], low: 4 }),
  );
  const turn = join(
    c.s("1s", { on: "L", L: [18, 6, 40], a: "second first", b: [0, 0, 16], low: 5 }),
    c.s("2s", { on: "R", turn: 360, L: [6, 0, 20, 18], R: [-6, 0, 20, 18], a: "crown", low: -5, hd: [0, -8] }),
    c.s("1s", { on: "L", L: [20, 10, 24], R: [-12, -12, 22, 40], a: "reach outLow", b: [10, 0, -10], low: 10, hd: [0, -8] }),
  );
  const fall = join(
    c.s("2s", { on: "C", L: [16, 10, 20], R: [-14, -26, 20, 48], a: "chest", low: 40, b: [18], hd: [0, 14] }),
    c.s("2s", { on: "C", a: "up reach", low: 34, b: [-6], hd: [0, -16] }),
    c.s("2s", { on: "L", R: [-10, 6, 16], a: "outHi second", low: 0, b: [-5, 6], hd: [16, -10] }),
    c.s("2s", { on: "C", L: [10, 0, 14], R: [-10, 0, 14], a: "heart", b: [4], hd: [0, 6] }),
  );
  full("Moonlight Letter", "A slow song to someone far away", KPOP, 76, 18, 3, reach, twice(sway), turn, flip(reach), sway, turn, fall, "Finger heart 2s / Bow to partner 2s");
  seq("Moonlight reach", "Reach out, open up, hold it close", "K-pop", 76, 18, reach);
  seq("Wind sway", "Arms float from side to side", "K-pop", 76, 18, twice(sway));
}
{
  const c = new Caller("Arcade", { low: 4, h: 4, f: 1 });
  const tut = join(
    c.s("0.5h", { L: [14, 0, 14], R: [-14, 0, 14], on: "C", a: "slot", hd: [0] }),
    c.s("0.5h", { on: "C", a: "muscle slot", hd: [20] }),
    c.s("0.5h", { on: "C", a: "muscle", hd: [0] }),
    c.s("0.5h", { on: "C", a: "slot muscle", hd: [-20] }),
    c.s("0.5h", { on: "C", a: "elbowOut", hd: [0] }),
    c.s("0.5h", { on: "L", a: "out elbowOut", hd: [40] }),
    c.s("0.5h", { on: "R", a: "elbowOut out", hd: [-40] }),
    c.s("0.5h", { on: "C", a: "crossUp", hd: [0, 6] }),
  );
  const press = join(
    c.s("0.5b", { on: "L", a: "front bentB", b: [6, 0, -12], h: 10 }),
    c.s("0.5b", { on: "R", a: "bentB front", b: [6, 0, 12], h: 10 }),
    c.s("0.5b", { on: "L", a: "front bentB", b: [6, 0, -12], h: 10, low: 9 }),
    c.s("0.5b", { on: "R", a: "bentB front", b: [6, 0, 12], h: 10, low: 9 }),
    c.s("1b", { on: "C", a: "up", jump: 14, b: [-4], hd: [0, -8] }),
    c.s("1p", { on: "C", a: "outLow", low: 14, b: [6] }),
  );
  const slide = join(
    c.s("0.5b", { on: "L", L: [30, 0, 16], a: "pointOut bentF", b: [0, 6], hd: [24] }),
    c.s("0.5b", { on: "R", R: [14, 0, 14], a: "bentF bentF" }),
    c.s("0.5b", { on: "L", L: [50, 0, 16], a: "pointOut bentF", b: [0, 6], hd: [24] }),
    c.s("0.5b", { on: "L", R: [38, 10, 14, 30, 24], a: "clap", hd: [0] }),
    c.s("0.5b", { on: "R", R: [18, 0, 16], a: "bentF pointOut", b: [0, -6], hd: [-24] }),
    c.s("0.5b", { on: "L", L: [34, 0, 14], a: "bentF bentF" }),
    c.s("0.5b", { on: "R", R: [-10, 0, 16], a: "bentF pointOut", b: [0, -6], hd: [-24] }),
    c.s("0.5b", { on: "R", L: [6, 10, 14, 30, 24], a: "clap", hd: [0] }),
  );
  full("Arcade Heart", "Retro game moves with sharp angles", KPOP, 126, 13, 5, tut, press, twice(slide), tut, press, "Finger guns 1p / <Finger guns 1p / Spin 2s", slide, twice(tut), "Finger heart 2p / Final pose 2p");
  seq("Pixel arms", "Right angles, one box at a time", "K-pop", 126, 13, twice(tut));
  seq("Button masher", "Press, press, press, press, jump", "K-pop", 126, 13, press);
}
{
  const c = new Caller("Catwalk", { low: 2, h: 14, f: 4 });
  const strut = join(
    c.s("1b", { on: "L", L: [1, 30, 8], a: "back swF", b: [-5, 0, 10] }),
    c.s("1b", { on: "R", R: [-1, 60, 8], a: "swF back", b: [-5, 0, -10] }),
    c.s("1b", { on: "L", L: [1, 88, 8], a: "back swF", b: [-5, 0, 10] }),
    c.s("1p", { on: "R", R: [-16, 90, 18], L: [12, 96, 24, 26], a: "hip hip", b: [-4, -8], h: 20, hd: [24, -4] }),
  );
  const pose = join(
    c.s("1p", { on: "L", L: [16, 92, 18], a: "hair hip", b: [0, 10, 8], h: 20, hd: [-16, -6] }),
    c.s("1p", { on: "R", a: "hip outHi", b: [0, -10, -8], h: 20, hd: [16, -6] }),
    c.s("1s", { on: "R", turn: 180, go: [0, 180], R: [8, 0, 14], L: [16, 6, 14], a: "waist", low: 3 }),
    c.s("1p", { on: "L", a: "waist", h: 18, b: [0, 0, 20], hd: [50] }),
  );
  const home = join(
    c.s("1b", { on: "R", R: [0, 30, 8], a: "swF back", b: [-4, 0, -10] }),
    c.s("1b", { on: "L", L: [2, 60, 8], a: "back swF", b: [-4, 0, 10] }),
    c.s("1b", { on: "R", R: [0, 88, 8], a: "swF back", b: [-4, 0, -10] }),
    c.s("1s", { on: "L", turn: 180, go: [0, 0], L: [10, -88, 14], R: [-10, -84, 14], a: "first" }),
  );
  full("Runway", "Walk in, strike it, walk out", KPOP, 112, 2, 3, strut, pose, home, "Shoulder brush 1p / <Shoulder brush 1p / Frame it 1p / <Frame it 1p", "Behind the head 1s / Hair sweep 1s / Hip pop 1p / <Hip pop 1p", strut, pose, home, "Look back 2p / Shh 2p / Side slide 1s / <Side slide 1s / Final pose 2p");
  seq("Catwalk", "Strut to the front, two poses, strut back", "K-pop", 112, 2, join(strut, pose, home));
}
{
  const c = new Caller("Splash", { low: 5, h: 9, f: 3 });
  const surf = join(
    c.s("1b", { on: "C", L: [24, 6, 30], R: [-24, -6, 30], a: "outLow bow", low: 15, b: [8, 8, 12], hd: [20] }),
    c.s("1b", { on: "R", a: "bow outLow", low: 18, b: [8, -8, 12], hd: [20] }),
    c.s("1b", { on: "L", a: "outLow bow", low: 13, b: [8, 8, 12], hd: [20] }),
    c.s("1p", { on: "C", L: [18, 0, 18], R: [-18, 0, 18], a: "v", low: 5, b: [-4], hd: [0, -8] }),
  );
  const wave = join(
    c.s("1s", { on: "R", R: [-16, 0, 16], L: [16, 0, 16, 20], a: "waveLow bentF", b: [0, -6], hd: [24] }),
    c.s("1s", { on: "L", L: [16, 0, 16], R: [-16, 0, 16, 20], a: "waveHi waveMid", b: [0, 6] }),
    c.s("0.5b", { on: "R", R: [-16, 0, 16], a: "clapSide", b: [0, 0, 14] }),
    c.s("0.5b", { on: "R", a: "bentF" }),
    c.s("1p", { on: "L", a: "outHi", b: [-4] }),
  );
  const hop = join(
    c.s("0.5b", { on: "R", R: [-10, 0, 14], L: [20, 24, 16, -24], a: "outHi bentF", b: [-3, -6] }),
    c.s("0.5b", { on: "C", L: [10, 0, 14], a: "bentF", low: 10 }),
    c.s("0.5b", { on: "L", R: [-20, 24, 16, -24], a: "bentF outHi", b: [-3, 6] }),
    c.s("0.5b", { on: "C", R: [-10, 0, 14], a: "bentF", low: 10 }),
    c.s("1b", { on: "C", L: [28, 0, 20, 30], R: [-28, 0, 20, 30], jump: 18, a: "v", b: [-3] }),
    c.s("1p", { on: "C", L: [12, 0, 16], R: [-12, 0, 16], a: "clap", low: 10 }),
  );
  full("Summer Splash", "Surf, wave and jump", KPOP, 120, 0, 5, twice(surf), both(wave), twice(hop), surf, "Swim 1s / <Swim 1s / Swim 1s / <Swim 1s", both(wave), hop, "Spin 2s / Victory 2p");
  seq("Surf's up", "Ride the board, arms out", "K-pop", 120, 0, twice(surf));
  seq("Heel, heel, jump", "Two heels and a big jump", "K-pop", 120, 0, hop);
}
{
  const c = new Caller("Encore", { low: 5, h: 8, f: 3 });
  const pump = join(
    c.s("0.5b", { on: "L", L: [24, 0, 18], R: [-10, 0, 14, 28], a: "up bentB", b: [0, 6], hd: [0, -8] }),
    c.s("0.5b", { on: "L", a: "muscle bentB", low: 9 }),
    c.s("0.5b", { on: "R", R: [-20, 0, 18], L: [12, 0, 14, 28], a: "bentB up", b: [0, -6], hd: [0, -8] }),
    c.s("0.5b", { on: "R", a: "bentB muscle", low: 9 }),
    c.s("1b", { on: "C", L: [16, 0, 16], R: [-16, 0, 16], a: "v", jump: 12, b: [-4] }),
    c.s("1p", { on: "C", a: "heart", low: 10 }),
  );
  const circle = join(
    c.s("0.5p", { on: "R", a: "clapSide", b: [0, 0, 20], hd: [14] }),
    c.s("0.5p", { on: "R", a: "clapSide", b: [0, 0, 14], hd: [14], low: 8 }),
    c.s("0.5p", { on: "L", a: "acrossLow outLow", b: [8, 0, -20], low: 8 }),
    c.s("0.5p", { on: "L", a: "up outLow", b: [-2, 6] }),
    c.s("1s", { on: "C", a: "outHi", b: [-4] }),
    c.s("1p", { on: "C", a: "elbowOut", b: [8], low: 11 }),
  );
  full("Last Encore", "Everyone jumps, lights up", KPOP, 130, 0, 5, both(pump), both(circle), "Wings 1s / Arm wave 1s / <Arm wave 1s / Clap 1p", "Low bounce 1b / Star jump 1b / Low bounce 1b / Tuck jump 1b", both(pump), both(circle), "Spin 2s / Big heart 2s / Bow to partner 2s / Victory 2p");
  seq("Fan pump", "Fists up, jump, heart", "K-pop", 130, 0, both(pump));
}
