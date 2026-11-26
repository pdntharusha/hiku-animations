// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Effect marks drawn around a character's head ("?", sparkles, Zzz, sweat, steam ...).
import { Ctx, INK, WHITE, draw, dot, line, fillOnly, ellPath, heartPath, starPath, text, rgba, rad } from "./lib";
import { Head, Fx } from "./face";

const sparkle = (c: Ctx, x: number, y: number, s: number, col = "#ffd23f") => {
  draw(c, (c) => { c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.closePath(); }, col, { lw: 3.2 });
};
const drop = (c: Ctx, x: number, y: number, s: number, col = "#8fd0ff") => {
  draw(c, (c) => { c.moveTo(x, y - s * 1.6); c.quadraticCurveTo(x + s * 1.1, y - s * 0.1, x + s * 0.9, y + s * 0.5); c.arc(x, y + s * 0.4, s * 0.9, 0.1, Math.PI - 0.1); c.quadraticCurveTo(x - s * 1.1, y - s * 0.1, x, y - s * 1.6); c.closePath(); }, col, { lw: 3.2 });
  dot(c, x - s * 0.35, y + s * 0.2, s * 0.22, WHITE);
};

export const drawFx = (c: Ctx, H: Head, list: Fx[] = [], t = 0) => {
  const { cx, cy, r } = H;
  const u = r / 100;
  const bob = Math.sin(t * 0.25) * 4 * u;
  for (const f of list) {
    switch (f) {
      case "question":
        text(c, "?", cx + r * 1.12, cy - r * 0.95 + bob, 56 * u, INK, "900");
        text(c, "?", cx - r * 1.1, cy - r * 0.7 - bob, 40 * u, INK, "900");
        break;
      case "exclaim":
        text(c, "!", cx + r * 1.1, cy - r * 1.0 + bob, 62 * u, "#e8394f", "900");
        text(c, "!", cx + r * 1.38, cy - r * 0.75 + bob, 44 * u, "#e8394f", "900");
        break;
      case "sparkle":
        sparkle(c, cx + r * 1.15, cy - r * 0.9 + bob, 17 * u);
        sparkle(c, cx - r * 1.12, cy - r * 0.55 - bob, 12 * u);
        sparkle(c, cx + r * 1.35, cy - r * 0.45, 9 * u);
        break;
      case "shine":
        sparkle(c, cx + r * 0.62, cy - r * 0.7, 13 * u, WHITE);
        break;
      case "zzz":
        text(c, "z", cx + r * 1.0, cy - r * 0.75 + bob, 34 * u, INK, "900");
        text(c, "z", cx + r * 1.25, cy - r * 1.05 + bob, 44 * u, INK, "900");
        text(c, "Z", cx + r * 1.55, cy - r * 1.42 + bob, 56 * u, INK, "900");
        break;
      case "notes": {
        const note = (x: number, y: number, s: number) => {
          dot(c, x, y, 7 * s * u); line(c, [[x + 6 * s * u, y], [x + 6 * s * u, y - 30 * s * u], [x + 18 * s * u, y - 24 * s * u]], 4 * u);
        };
        note(cx + r * 1.1, cy - r * 0.6 + bob, 1.1); note(cx - r * 1.25, cy - r * 0.9 - bob, 0.9); note(cx + r * 1.35, cy - r * 1.2, 0.8);
        break;
      }
      case "hearts":
        draw(c, (c) => heartPath(c, cx + r * 1.12, cy - r * 0.85 + bob, 13 * u), "#e8394f", { lw: 3.2 });
        draw(c, (c) => heartPath(c, cx - r * 1.15, cy - r * 0.6 - bob, 9 * u), "#ff7a92", { lw: 3 });
        break;
      case "sweat":
        drop(c, cx + r * 0.95, cy - r * 0.45, 11 * u);
        break;
      case "sweat2":
        drop(c, cx + r * 0.98, cy - r * 0.45, 11 * u);
        drop(c, cx - r * 1.02, cy - r * 0.2, 9 * u);
        break;
      case "tears":
        for (const s of [-1, 1]) {
          const x = cx + s * 34 * u;
          fillOnly(c, (c) => { c.moveTo(x - 7 * u, cy + 4 * u); c.quadraticCurveTo(x - 10 * u, cy + 50 * u, x + s * 4 * u, cy + 70 * u); c.lineTo(x + s * 14 * u, cy + 66 * u); c.quadraticCurveTo(x + 6 * u, cy + 40 * u, x + 7 * u, cy + 4 * u); c.closePath(); }, rgba("#6ec3ff", 0.85));
        }
        drop(c, cx - r * 1.05, cy + r * 0.2, 8 * u);
        drop(c, cx + r * 1.05, cy + r * 0.35, 7 * u);
        break;
      case "steam":
        for (const s of [-1, 1]) {
          const x = cx + s * r * 0.95, y = cy - r * 0.95;
          draw(c, (c) => { c.arc(x, y, 14 * u, 0, Math.PI * 2); c.moveTo(x + s * 26 * u, y - 18 * u); c.arc(x + s * 14 * u, y - 18 * u, 12 * u, 0, Math.PI * 2); c.moveTo(x + s * 30 * u, y - 40 * u); c.arc(x + s * 22 * u, y - 40 * u, 8 * u, 0, Math.PI * 2); }, "#f2f2f2", { lw: 3 });
        }
        break;
      case "vein": case "anger": {
        const x = cx + r * 0.6, y = cy - r * 0.62, s = 13 * u;
        for (const [dx, dy, a] of [[-1, -1, 0], [1, -1, 90], [1, 1, 180], [-1, 1, 270]] as const) {
          c.save(); c.translate(x + dx * s * 0.55, y + dy * s * 0.55); c.rotate(rad(a));
          c.beginPath(); c.moveTo(-s * 0.5, -s * 0.05); c.quadraticCurveTo(-s * 0.05, -s * 0.05, -s * 0.05, -s * 0.5);
          c.lineWidth = 5 * u; c.strokeStyle = "#d61f2c"; c.lineCap = "round"; c.stroke(); c.restore();
        }
        break;
      }
      case "stars":
        for (let i = 0; i < 4; i++) {
          const a = t * 0.12 + (i * Math.PI) / 2;
          const x = cx + Math.cos(a) * r * 1.05, y = cy - r * 1.02 + Math.sin(a) * r * 0.22;
          draw(c, (c) => starPath(c, x, y, 13 * u), "#ffd23f", { lw: 3 });
        }
        break;
      case "shiver":
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
          const x = cx + s * (r * 1.12 + i * 10 * u), y = cy - r * 0.3 + i * 16 * u;
          line(c, [[x, y - 12 * u], [x + s * 5 * u, y - 4 * u], [x - s * 2 * u, y + 4 * u], [x + s * 4 * u, y + 12 * u]], 3.5 * u);
        }
        break;
      case "bulb": {
        const x = cx + r * 1.05, y = cy - r * 1.15 + bob;
        for (let i = 0; i < 7; i++) { const a = rad(-160 + i * 23); line(c, [[x + Math.cos(a) * 28 * u, y + Math.sin(a) * 28 * u], [x + Math.cos(a) * 38 * u, y + Math.sin(a) * 38 * u]], 3.5 * u, "#e0a800"); }
        draw(c, (c) => { c.arc(x, y, 19 * u, rad(150), rad(30)); c.lineTo(x + 8 * u, y + 24 * u); c.lineTo(x - 8 * u, y + 24 * u); c.closePath(); }, "#ffe45c", { lw: 3.5 * u });
        draw(c, (c) => c.rect(x - 8 * u, y + 24 * u, 16 * u, 9 * u), "#9aa0a8", { lw: 3 * u });
        break;
      }
      case "flies":
        for (let i = 0; i < 3; i++) {
          const a = t * 0.2 + i * 2.1, x = cx + r * (0.8 + 0.3 * Math.cos(a)) * (i % 2 ? -1 : 1), y = cy - r * (1.0 + 0.15 * Math.sin(a * 1.3));
          dot(c, x, y, 4.5 * u);
          fillOnly(c, (c) => { ellPath(c, x - 5 * u, y - 5 * u, 5 * u, 3 * u, -0.6); ellPath(c, x + 5 * u, y - 5 * u, 5 * u, 3 * u, 0.6); }, rgba("#b9d8f0", 0.9));
          c.save(); c.setLineDash([3 * u, 5 * u]); line(c, [[x, y], [x - 18 * u, y + 10 * u], [x - 30 * u, y - 4 * u]], 2 * u); c.restore();
        }
        break;
      case "gloom":
        for (let i = 0; i < 5; i++) { const x = cx - r * 0.55 + i * r * 0.27; line(c, [[x, cy - r * 0.92], [x, cy - r * 0.6]], 3.5 * u, rgba("#3c3f7a", 0.55)); }
        break;
      case "streams": // v2: blue tear streams running from both eyes to the chin
        for (const s of [-1, 1]) {
          const x = cx + s * 34 * u;
          fillOnly(c, (c) => { c.moveTo(x - 6 * u, cy + 6 * u); c.lineTo(x + 6 * u, cy + 6 * u); c.quadraticCurveTo(x + 9 * u, cy + 50 * u, x + 7 * u, cy + 92 * u); c.lineTo(x - 7 * u, cy + 92 * u); c.quadraticCurveTo(x - 9 * u, cy + 50 * u, x - 6 * u, cy + 6 * u); c.closePath(); }, "#5fb6ff");
        }
        break;
      case "blushLines":
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = cx + s * 36 * u + (i - 1) * 7 * u; line(c, [[x + 3 * u, cy + 14 * u], [x - 3 * u, cy + 26 * u]], 2.4 * u, "#c9505e"); }
        break;
    }
  }
};
export { sparkle, drop };
