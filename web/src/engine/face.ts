import { CanvasTexture, SRGBColorSpace } from "three";
import type { BodyType } from "./rig";

const SIZE = 512;
const cache = new Map<string, CanvasTexture>();

/** Draws one expression, seen square on. Original line art: big eyes, small mouth, soft blush. */
export function faceTexture(type: BodyType, face: number, blink: boolean, dark: boolean): CanvasTexture {
  const key = `${type}${face}${blink ? 1 : 0}${dark ? 1 : 0}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const g = c.getContext("2d");
  if (g) paint(g, type, face, blink, dark);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

function paint(g: CanvasRenderingContext2D, type: BodyType, face: number, blink: boolean, dark: boolean): void {
  const f = type === "f";
  const ink = "#3a1f33";
  const iris = f ? ["#7b3fa0", "#e58ad0"] : ["#24407a", "#7fb6f0"];
  g.lineCap = "round";
  g.lineJoin = "round";
  const cx = 256, ey = 284, dx = 92;
  const ew = f ? 38 : 35, eh = f ? 46 : 38;

  for (const k of [-1, 1]) {
    const b = g.createRadialGradient(cx + k * 128, 338, 2, cx + k * 128, 338, 34);
    b.addColorStop(0, dark ? "rgba(255,90,120,0.38)" : "rgba(255,110,140,0.5)");
    b.addColorStop(1, "rgba(255,110,140,0)");
    g.fillStyle = b;
    g.fillRect(cx + k * 128 - 40, 298, 80, 80);
  }

  // Nose: one small soft mark.
  g.strokeStyle = dark ? "rgba(40,10,10,0.45)" : "rgba(170,80,70,0.55)";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(cx - 5, 338);
  g.quadraticCurveTo(cx + 2, 344, cx + 7, 337);
  g.stroke();

  const shut = (x: number, k: number, happy: boolean) => {
    g.strokeStyle = ink;
    g.lineWidth = 10;
    g.beginPath();
    if (happy) g.arc(x, ey + 24, 36, Math.PI * 1.14, Math.PI * 1.86);
    else g.arc(x, ey - 10, 36, Math.PI * 0.14, Math.PI * 0.86);
    g.stroke();
    if (f) {
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(x + k * 34, ey + (happy ? 8 : 6));
      g.lineTo(x + k * 47, ey + (happy ? -2 : 2));
      g.stroke();
    }
  };
  const open = (x: number, k: number) => {
    const lid = face === 3 ? 0.42 : face === 5 ? 0.3 : 0;
    const h = face === 4 ? eh * 1.12 : eh;
    g.save();
    g.beginPath();
    g.ellipse(x, ey, ew, h, 0, 0, Math.PI * 2);
    g.fillStyle = "#fff";
    g.fill();
    g.clip();
    const ir = g.createLinearGradient(0, ey - h, 0, ey + h);
    ir.addColorStop(0, iris[0] as string);
    ir.addColorStop(1, iris[1] as string);
    g.fillStyle = ir;
    g.beginPath();
    g.ellipse(x - k * 3, ey + 3, ew * 0.78, h * 0.86, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1e0f26";
    g.beginPath();
    g.ellipse(x - k * 3, ey + 4, ew * 0.38, h * 0.46, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.ellipse(x - 12, ey - h * 0.36, 11, 13, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(x + 11, ey + h * 0.42, 6, 7, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Upper lid and lashes.
    const top = ey - h + lid * h * 1.1;
    if (lid > 0) {
      g.save();
      g.globalCompositeOperation = "destination-out";
      g.fillRect(x - ew - 8, ey - h - 10, ew * 2 + 16, top - (ey - h) + 10);
      g.restore();
    }
    g.strokeStyle = ink;
    g.lineWidth = f ? 13 : 11;
    g.beginPath();
    if (lid > 0) {
      g.moveTo(x - ew - 1, top + (k < 0 ? -5 : 5));
      g.quadraticCurveTo(x, top - 7, x + ew + 1, top + (k < 0 ? 5 : -5));
    } else g.ellipse(x, ey, ew + 1, h, 0, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    if (f) {
      g.lineWidth = 7;
      const ly = lid > 0 ? top - 3 : ey - h * 0.42;
      for (const [a, b] of [[0, 0], [-5, 11]] as const) {
        g.beginPath();
        g.moveTo(x + k * (ew - 1 + a), ly - b * 0.8);
        g.lineTo(x + k * (ew + 14 + a), ly - 9 - b);
        g.stroke();
      }
    }
    g.strokeStyle = "rgba(58,31,51,0.55)";
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(x, ey, ew - 2, h - 1, 0, Math.PI * 0.3, Math.PI * 0.7);
    g.stroke();
  };
  for (const k of [-1, 1]) {
    const x = cx + k * dx;
    if (face === 1) shut(x, k, true);
    else if (face === 2 && k === 1) shut(x, k, true);
    else if (blink) shut(x, k, false);
    else open(x, k);
  }

  // Brows.
  g.strokeStyle = "#5a3a4e";
  g.lineWidth = f ? 8 : 12;
  const by = face === 4 ? 204 : face === 5 ? 232 : f ? 218 : 224;
  const slant = face === 5 ? 15 : face === 3 ? 7 : -3;
  for (const k of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + k * (dx - 32), by + slant);
    g.quadraticCurveTo(cx + k * (dx + 6), by - 11 - slant * 0.2, cx + k * (dx + 36), by + 6 - slant * 0.5);
    g.stroke();
  }

  // Mouth.
  const my = 382;
  g.strokeStyle = ink;
  g.lineWidth = 8;
  g.beginPath();
  if (face === 1 || face === 2) {
    g.moveTo(cx - 34, my - 8);
    g.quadraticCurveTo(cx, my - 1, cx + 34, my - 8);
    g.quadraticCurveTo(cx + 26, my + 34, cx, my + 35);
    g.quadraticCurveTo(cx - 26, my + 34, cx - 34, my - 8);
    g.closePath();
    g.fillStyle = "#b5284f";
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "#ff8fa8";
    g.beginPath();
    g.ellipse(cx, my + 34, 22, 14, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff";
    g.fillRect(cx - 30, my - 12, 60, 13);
    g.restore();
    g.stroke();
  } else if (face === 4) {
    g.ellipse(cx, my + 6, 14, 19, 0, 0, Math.PI * 2);
    g.fillStyle = "#b5284f";
    g.fill();
    g.stroke();
  } else if (face === 3) {
    g.moveTo(cx - 18, my + 2);
    g.quadraticCurveTo(cx + 8, my + 6, cx + 26, my - 9);
    g.stroke();
  } else if (face === 5) {
    g.moveTo(cx - 22, my + 3);
    g.quadraticCurveTo(cx, my - 4, cx + 22, my + 3);
    g.stroke();
  } else {
    g.moveTo(cx - 25, my - 6);
    g.quadraticCurveTo(cx, my + 17, cx + 25, my - 6);
    g.stroke();
  }
  if (f && face !== 1 && face !== 2) {
    g.fillStyle = "rgba(235,80,120,0.55)";
    g.beginPath();
    g.ellipse(cx, my + 15, 13, 5, 0, 0, Math.PI * 2);
    if (face !== 4) g.fill();
  }
}
