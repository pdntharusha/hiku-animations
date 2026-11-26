// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Hats and headgear. Every hat is placed relative to the head (centre cx,cy, radius r).
import { Ctx, P, INK, WHITE, draw, dot, line, fillOnly, clipTo, ellPath, rrectPath, starPath, heartPath, polyPath, smoothClosed, shade, lighten, mix, rgba, rnd, rad, Box } from "./lib";
import { Head, faceLayout } from "./face";

export type HatStyle =
  | "none" | "crown" | "tiara" | "laurel" | "topHat" | "bicorne" | "tricorn" | "cowboy" | "beret" | "cap" | "capBack" | "policeCap" | "sailorCap" | "pilotCap"
  | "chef" | "hardHat" | "fireHelmet" | "roman" | "viking" | "knight" | "spartan" | "gladiator" | "kabuto" | "nemes" | "mianguan" | "mongol" | "turban"
  | "bearskin" | "nurse" | "headMirror" | "mortarboard" | "beanie" | "straw" | "witch" | "wizard" | "jester" | "hennin" | "featherCap" | "wideBrim" | "gat"
  | "pith" | "deerstalker" | "bandana" | "headband" | "headphones" | "bubble" | "halo" | "feathers" | "flowerCrown" | "antennae" | "hood" | "veil" | "conical"
  | "fez" | "kandyan" | "ves" | "headwrap" | "bow" | "hairpins" | "bobble" | "flatCap" | "sombrero" | "pirate" | "crownTall" | "horns" | "helmetCricket"
  | "swimCap" | "toque" | "visorCap" | "graduation" | "sunHat" | "bonnet" | "plumeHat" | "fedora" | "bowler" | "ushanka";
export type Hat = { style: HatStyle; col?: string; col2?: string; col3?: string; tilt?: number };

const B = (H: Head, k = 1.6): Box => [H.cx - H.r * k, H.cy - H.r * k * 1.4, H.cx + H.r * k, H.cy + H.r * 0.2];
const o = (H: Head) => ({ soft: B(H), k: 0.85 });

/** Parts that go BEHIND the head (veils, back flaps, plumes behind). */
export const hatBack = (c: Ctx, H: Head, h: Hat) => {
  const { cx, cy, r } = H, col = h.col ?? INK;
  switch (h.style) {
    case "veil": draw(c, (c) => { c.moveTo(cx - r * 0.9, cy - r * 0.7); c.quadraticCurveTo(cx - r * 1.5, cy + r * 0.5, cx - r * 1.25, cy + r * 1.5); c.lineTo(cx + r * 1.25, cy + r * 1.5); c.quadraticCurveTo(cx + r * 1.5, cy + r * 0.5, cx + r * 0.9, cy - r * 0.7); c.closePath(); }, h.col2 ?? "#f4f1ea", { soft: B(H, 2), k: 0.6 }); return;
    case "hennin": draw(c, (c) => { c.moveTo(cx + r * 0.6, cy - r * 2.6); c.quadraticCurveTo(cx + r * 1.6, cy - r * 0.6, cx + r * 1.35, cy + r * 1.6); c.lineTo(cx + r * 0.9, cy + r * 1.5); c.quadraticCurveTo(cx + r * 1.1, cy - r * 0.4, cx + r * 0.3, cy - r * 2.3); c.closePath(); }, rgba(h.col2 ?? "#ffd6e6", 0.85), { lw: 4 }); return;
    case "nemes": draw(c, (c) => { c.moveTo(cx - r * 1.2, cy - r * 0.3); c.lineTo(cx - r * 1.32, cy + r * 1.1); c.lineTo(cx + r * 1.32, cy + r * 1.1); c.lineTo(cx + r * 1.2, cy - r * 0.3); c.closePath(); }, h.col ?? "#2e5fb8", { soft: B(H, 1.8) }); return;
    case "hood": draw(c, (c) => ellPath(c, cx, cy - r * 0.05, r * 1.28, r * 1.3), col, o(H)); return;
    case "ushanka": for (const s of [-1, 1]) draw(c, (c) => rrectPath(c, cx + s * r * 1.02 - r * 0.25, cy - r * 0.3, r * 0.5, r * 0.95, r * 0.2), h.col2 ?? "#b58a62", o(H)); return;
    case "headwrap": draw(c, (c) => { c.moveTo(cx - r * 1.1, cy - r * 0.4); c.quadraticCurveTo(cx - r * 1.45, cy + r * 0.8, cx - r * 1.2, cy + r * 1.4); c.lineTo(cx - r * 0.7, cy + r * 1.1); c.lineTo(cx - r * 0.9, cy - r * 0.2); c.closePath(); }, col, o(H)); return;
  }
};

export const drawHat = (c: Ctx, H: Head, h: Hat) => {
  const { cx, cy, r } = H;
  const top = cy - H.ry;
  const col = h.col ?? INK, col2 = h.col2 ?? shade(col, 0.6), col3 = h.col3 ?? "#e6c040";
  c.save();
  if (h.tilt) { c.translate(cx, top); c.rotate(rad(h.tilt)); c.translate(-cx, -top); }
  const brim = (w: number, y: number, hh: number, cl = col) => draw(c, (c) => ellPath(c, cx, y, w, hh), cl, o(H));
  const crownBox = (w: number, y0: number, y1: number, cl = col, rr = 10) => draw(c, (c) => rrectPath(c, cx - w / 2, y0, w, y1 - y0, rr), cl, o(H));
  const band = (w: number, y: number, hh: number, cl: string) => draw(c, (c) => c.rect(cx - w / 2, y - hh / 2, w, hh), cl, { lw: 4 });
  switch (h.style) {
    case "none": break;
    case "crown": case "crownTall": {
      const tall = h.style === "crownTall" ? 1.35 : 1, w = r * 1.35, y1 = top + r * 0.32, y0 = y1 - r * 0.62 * tall;
      draw(c, (c) => { c.moveTo(cx - w / 2, y1); c.lineTo(cx - w / 2, y0 + r * 0.1); for (let i = 0; i <= 8; i++) c.lineTo(cx - w / 2 + (i * w) / 8, i % 2 ? y0 + r * 0.32 * tall : y0); c.lineTo(cx + w / 2, y1); c.closePath(); }, h.col ?? "#f2c230", o(H));
      for (let i = 0; i <= 4; i++) dot(c, cx - w / 2 + (i * w) / 4, y0 - 2, 7, WHITE);
      band(w, y1 - r * 0.1, r * 0.2, h.col2 ?? "#d23a3a");
      for (let i = 0; i < 3; i++) draw(c, (c) => polyPath(c, [[cx - w * 0.3 + i * w * 0.3, y1 - r * 0.2], [cx - w * 0.3 + i * w * 0.3 + 8, y1 - r * 0.1], [cx - w * 0.3 + i * w * 0.3, y1], [cx - w * 0.3 + i * w * 0.3 - 8, y1 - r * 0.1]]), i === 1 ? "#3ec26b" : "#4aa8ff", { lw: 2.5 });
      break;
    }
    case "tiara": draw(c, (c) => { c.moveTo(cx - r * 0.55, top + r * 0.18); c.quadraticCurveTo(cx, top - r * 0.5, cx + r * 0.55, top + r * 0.18); c.quadraticCurveTo(cx, top - r * 0.05, cx - r * 0.55, top + r * 0.18); c.closePath(); }, h.col ?? "#f2c230", { lw: 4 });
      draw(c, (c) => c.arc(cx, top - r * 0.1, 8, 0, Math.PI * 2), h.col2 ?? "#e8394f", { lw: 3 }); break;
    case "laurel": for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = rad(s > 0 ? 342 - i * 14 : 198 + i * 14); const x = cx + Math.cos(a) * r * 0.98, y = cy + Math.sin(a) * r * 0.98; draw(c, (c) => ellPath(c, x, y, 15, 8, a + Math.PI / 2 * s), h.col ?? "#5aa84a", { lw: 3 }); } break;
    case "topHat": brim(r * 1.05, top + r * 0.2, r * 0.18); crownBox(r * 1.3, top - r * 1.25, top + r * 0.16, col, 8); band(r * 1.3, top - r * 0.05, r * 0.22, h.col2 ?? "#3a3a44"); break;
    case "bicorne": draw(c, (c) => { c.moveTo(cx - r * 1.45, top + r * 0.3); c.quadraticCurveTo(cx - r * 0.6, top - r * 0.2, cx, top - r * 0.9); c.quadraticCurveTo(cx + r * 0.6, top - r * 0.2, cx + r * 1.45, top + r * 0.3); c.quadraticCurveTo(cx, top + r * 0.05, cx - r * 1.45, top + r * 0.3); c.closePath(); }, col, o(H));
      line(c, [[cx - r * 1.2, top + r * 0.2], [cx, top - r * 0.62], [cx + r * 1.2, top + r * 0.2]], 5, h.col3 ?? "#e6c040", true);
      draw(c, (c) => c.arc(cx + r * 0.05, top - r * 0.22, r * 0.17, 0, Math.PI * 2), h.col2 ?? "#2e5fb8", { lw: 3.5 }); dot(c, cx + r * 0.05, top - r * 0.22, r * 0.08, WHITE); dot(c, cx + r * 0.05, top - r * 0.22, r * 0.04, "#d23a3a"); break;
    case "plumeHat": brim(r * 1.25, top + r * 0.2, r * 0.22); crownBox(r * 1.05, top - r * 0.45, top + r * 0.18, col, 18);
      draw(c, (c) => { c.moveTo(cx + r * 0.3, top - r * 0.2); c.quadraticCurveTo(cx + r * 1.4, top - r * 1.6, cx + r * 0.6, top - r * 1.1); c.quadraticCurveTo(cx + r * 0.9, top - r * 0.6, cx + r * 0.3, top - r * 0.2); c.closePath(); }, h.col2 ?? "#e8394f", { lw: 4 }); break;
    case "tricorn": case "pirate": draw(c, (c) => { c.moveTo(cx - r * 1.35, top + r * 0.25); c.quadraticCurveTo(cx - r * 1.15, top - r * 0.75, cx - r * 0.4, top - r * 0.6); c.quadraticCurveTo(cx, top - r * 0.95, cx + r * 0.4, top - r * 0.6); c.quadraticCurveTo(cx + r * 1.15, top - r * 0.75, cx + r * 1.35, top + r * 0.25); c.quadraticCurveTo(cx, top - r * 0.05, cx - r * 1.35, top + r * 0.25); c.closePath(); }, col, o(H));
      line(c, [[cx - r * 1.25, top + r * 0.16], [cx - r * 0.4, top - r * 0.5], [cx, top - r * 0.8], [cx + r * 0.4, top - r * 0.5], [cx + r * 1.25, top + r * 0.16]], 4.5, h.col3 ?? "#e6c040", true);
      if (h.style === "pirate") { const x = cx, y = top - r * 0.25; draw(c, (c) => c.arc(x, y - 4, r * 0.18, 0, Math.PI * 2), WHITE, { lw: 3 }); dot(c, x - 6, y - 6, 4); dot(c, x + 6, y - 6, 4); line(c, [[x - r * 0.25, y + r * 0.12], [x + r * 0.25, y + r * 0.28]], 4, WHITE); line(c, [[x + r * 0.25, y + r * 0.12], [x - r * 0.25, y + r * 0.28]], 4, WHITE); }
      break;
    case "cowboy": case "sombrero": {
      const sw = h.style === "sombrero" ? 1.9 : 1.55;
      draw(c, (c) => { c.moveTo(cx - r * sw, top + r * 0.02); c.quadraticCurveTo(cx - r * sw * 0.9, top + r * 0.42, cx - r * 0.6, top + r * 0.28); c.quadraticCurveTo(cx, top + r * 0.38, cx + r * 0.6, top + r * 0.28); c.quadraticCurveTo(cx + r * sw * 0.9, top + r * 0.42, cx + r * sw, top + r * 0.02); c.quadraticCurveTo(cx, top + r * 0.12, cx - r * sw, top + r * 0.02); c.closePath(); }, col, o(H));
      draw(c, (c) => { c.moveTo(cx - r * 0.72, top + r * 0.24); c.quadraticCurveTo(cx - r * 0.8, top - r * 0.75, cx - r * 0.3, top - r * 0.62); c.quadraticCurveTo(cx, top - r * 0.45, cx + r * 0.3, top - r * 0.62); c.quadraticCurveTo(cx + r * 0.8, top - r * 0.75, cx + r * 0.72, top + r * 0.24); c.closePath(); }, col, o(H));
      band(r * 1.42, top + r * 0.1, r * 0.16, h.col2 ?? shade(col, 0.55));
      break;
    }
    case "fedora": brim(r * 1.3, top + r * 0.2, r * 0.22); draw(c, (c) => { c.moveTo(cx - r * 0.8, top + r * 0.2); c.quadraticCurveTo(cx - r * 0.85, top - r * 0.55, cx, top - r * 0.48); c.quadraticCurveTo(cx + r * 0.85, top - r * 0.55, cx + r * 0.8, top + r * 0.2); c.closePath(); }, col, o(H)); band(r * 1.6, top + r * 0.05, r * 0.18, h.col2 ?? "#2a2a30"); break;
    case "bowler": brim(r * 1.15, top + r * 0.2, r * 0.17); draw(c, (c) => { c.moveTo(cx - r * 0.82, top + r * 0.2); c.quadraticCurveTo(cx - r * 0.9, top - r * 0.72, cx, top - r * 0.72); c.quadraticCurveTo(cx + r * 0.9, top - r * 0.72, cx + r * 0.82, top + r * 0.2); c.closePath(); }, col, o(H)); break;
    case "wideBrim": case "gat": {
      const g = h.style === "gat";
      draw(c, (c) => ellPath(c, cx, top + r * 0.18, r * (g ? 1.55 : 1.5), r * 0.2), g ? rgba("#1d1b21", 0.75) : col, o(H));
      crownBox(r * (g ? 0.75 : 1.0), top - r * (g ? 0.85 : 0.55), top + r * 0.16, col, g ? 4 : 10);
      if (!g) band(r * 1.0, top + r * 0.04, r * 0.14, h.col2 ?? "#3a3a44");
      if (g) for (const s of [-1, 1]) line(c, [[cx + s * r * 0.88, top + r * 0.3], [cx + s * r * 0.5, cy + r * 1.0]], 3);
      break;
    }
    case "beret": draw(c, (c) => { c.moveTo(cx - r * 1.05, top + r * 0.35); c.quadraticCurveTo(cx - r * 1.3, top - r * 0.5, cx + r * 0.2, top - r * 0.4); c.quadraticCurveTo(cx + r * 1.4, top - r * 0.25, cx + r * 0.95, top + r * 0.3); c.quadraticCurveTo(cx, top + r * 0.45, cx - r * 1.05, top + r * 0.35); c.closePath(); }, col, o(H)); line(c, [[cx + r * 0.1, top - r * 0.42], [cx + r * 0.18, top - r * 0.62]], 6); break;
    case "cap": case "capBack": case "visorCap": case "flatCap": case "helmetCricket": {
      const back = h.style === "capBack", flat = h.style === "flatCap";
      if (h.style !== "visorCap") draw(c, (c) => { c.moveTo(cx - r * 1.02, top + r * 0.52); c.quadraticCurveTo(cx - r * 1.05, top - r * (flat ? 0.15 : 0.3), cx, top - r * (flat ? 0.15 : 0.28)); c.quadraticCurveTo(cx + r * 1.05, top - r * (flat ? 0.15 : 0.3), cx + r * 1.02, top + r * 0.52); c.closePath(); }, col, o(H));
      if (h.style === "helmetCricket") { draw(c, (c) => { c.rect(cx - r * 0.95, top + r * 0.55, r * 1.9, r * 0.12); }, col, { lw: 3.5 }); for (let i = -3; i <= 3; i++) line(c, [[cx + i * r * 0.22, cy - r * 0.35], [cx + i * r * 0.22, cy + r * 0.62]], 4, "#9aa0a8"); line(c, [[cx - r * 0.92, cy + r * 0.12], [cx + r * 0.92, cy + r * 0.12]], 4, "#9aa0a8"); }
      const vy = top + r * 0.5;
      if (back) draw(c, (c) => { c.moveTo(cx - r * 0.5, top - r * 0.1); c.quadraticCurveTo(cx, top - r * 0.6, cx + r * 0.5, top - r * 0.1); c.closePath(); }, h.col2 ?? shade(col, 0.8), { lw: 4 });
      else draw(c, (c) => { c.moveTo(cx - r * 0.9, vy); c.quadraticCurveTo(cx, vy - r * 0.12, cx + r * 1.0 + (flat ? 0 : r * 0.55), vy + r * 0.02); c.quadraticCurveTo(cx + r * 0.9, vy + r * 0.2, cx, vy + r * 0.16); c.quadraticCurveTo(cx - r * 0.6, vy + r * 0.16, cx - r * 0.9, vy); c.closePath(); }, h.col2 ?? shade(col, 0.82), o(H));
      if (!flat && h.style !== "visorCap" && h.style !== "helmetCricket") dot(c, cx, top - r * 0.28, 7, h.col2 ?? shade(col, 0.8));
      if (h.col3 && h.style === "cap") draw(c, (c) => c.arc(cx, top + r * 0.12, r * 0.16, 0, Math.PI * 2), h.col3, { lw: 3 });
      if (h.style === "visorCap") line(c, [[cx - r * 1.0, top + r * 0.48], [cx + r * 1.0, top + r * 0.48]], 10, col);
      break;
    }
    case "policeCap": case "pilotCap": case "sailorCap": {
      if (h.style === "sailorCap") { draw(c, (c) => { c.moveTo(cx - r * 0.8, top + r * 0.35); c.quadraticCurveTo(cx - r * 0.85, top - r * 0.35, cx, top - r * 0.32); c.quadraticCurveTo(cx + r * 0.85, top - r * 0.35, cx + r * 0.8, top + r * 0.35); c.closePath(); }, h.col ?? WHITE, o(H)); draw(c, (c) => ellPath(c, cx, top + r * 0.3, r * 0.88, r * 0.14), h.col ?? WHITE, o(H)); dot(c, cx, top - r * 0.3, 6, h.col2 ?? "#2e5fb8"); break; }
      draw(c, (c) => { c.moveTo(cx - r * 0.95, top + r * 0.38); c.lineTo(cx - r * 1.25, top - r * 0.25); c.quadraticCurveTo(cx, top - r * 0.62, cx + r * 1.25, top - r * 0.25); c.lineTo(cx + r * 0.95, top + r * 0.38); c.closePath(); }, col, o(H));
      band(r * 1.9, top + r * 0.3, r * 0.2, h.col2 ?? "#1d1b21");
      draw(c, (c) => { c.moveTo(cx - r * 0.85, top + r * 0.38); c.quadraticCurveTo(cx, top + r * 0.75, cx + r * 0.85, top + r * 0.38); c.closePath(); }, "#1d1b21", { lw: 3 });
      if (h.style === "policeCap") draw(c, (c) => starPath(c, cx, top - r * 0.05, r * 0.17, 0.55, 6), h.col3 ?? "#e6c040", { lw: 3 });
      else draw(c, (c) => { c.moveTo(cx - r * 0.4, top - r * 0.05); c.quadraticCurveTo(cx, top - r * 0.25, cx + r * 0.4, top - r * 0.05); c.quadraticCurveTo(cx, top + r * 0.05, cx - r * 0.4, top - r * 0.05); c.closePath(); }, h.col3 ?? "#e6c040", { lw: 3 });
      break;
    }
    case "chef": case "toque": draw(c, (c) => { c.rect(cx - r * 0.78, top - r * 0.3, r * 1.56, r * 0.55); }, WHITE, o(H));
      draw(c, (c) => { c.moveTo(cx - r * 0.82, top - r * 0.2); c.bezierCurveTo(cx - r * 1.5, top - r * 0.8, cx - r * 1.0, top - r * 1.55, cx - r * 0.45, top - r * 1.2); c.bezierCurveTo(cx - r * 0.3, top - r * 1.75, cx + r * 0.4, top - r * 1.75, cx + r * 0.48, top - r * 1.2); c.bezierCurveTo(cx + r * 1.05, top - r * 1.5, cx + r * 1.5, top - r * 0.8, cx + r * 0.82, top - r * 0.2); c.closePath(); }, WHITE, o(H));
      for (const s of [-1, 0, 1]) line(c, [[cx + s * r * 0.4, top - r * 0.25], [cx + s * r * 0.4, top - r * 0.65]], 3, "#c9c6be"); break;
    case "hardHat": case "fireHelmet": case "pith": {
      const fire = h.style === "fireHelmet", pith = h.style === "pith";
      draw(c, (c) => { c.moveTo(cx - r * 1.0, top + r * 0.45); c.quadraticCurveTo(cx - r * 1.05, top - r * 0.55, cx, top - r * 0.55); c.quadraticCurveTo(cx + r * 1.05, top - r * 0.55, cx + r * 1.0, top + r * 0.45); c.closePath(); }, h.col ?? (fire ? "#d8312a" : pith ? "#d6c79a" : "#ffc21a"), o(H));
      draw(c, (c) => { c.moveTo(cx - r * (fire ? 1.15 : 1.25), top + r * 0.45); c.quadraticCurveTo(cx, top + r * (fire ? 0.3 : 0.35), cx + r * (fire ? 1.6 : 1.25), top + r * (fire ? 0.65 : 0.45)); c.quadraticCurveTo(cx, top + r * 0.62, cx - r * (fire ? 1.15 : 1.25), top + r * 0.45); c.closePath(); }, shade(h.col ?? (fire ? "#d8312a" : pith ? "#d6c79a" : "#ffc21a"), 0.88), o(H));
      line(c, [[cx, top - r * 0.52], [cx, top + r * 0.35]], fire ? 12 : 9, shade(h.col ?? (fire ? "#d8312a" : pith ? "#d6c79a" : "#ffc21a"), 0.8));
      if (fire) { draw(c, (c) => rrectPath(c, cx - r * 0.3, top - r * 0.35, r * 0.6, r * 0.5, 6), "#f2c230", { lw: 3.5 }); c.save(); c.font = `900 ${r * 0.34}px Montserrat`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = INK; c.fillText("7", cx, top - r * 0.1); c.restore(); }
      if (pith) band(r * 1.95, top + r * 0.3, r * 0.12, "#8b6a3c");
      break;
    }
    case "roman": draw(c, (c) => { c.moveTo(cx - r * 1.02, top + r * 0.6); c.quadraticCurveTo(cx - r * 1.08, top - r * 0.3, cx, top - r * 0.3); c.quadraticCurveTo(cx + r * 1.08, top - r * 0.3, cx + r * 1.02, top + r * 0.6); c.lineTo(cx + r * 1.1, top + r * 0.7); c.lineTo(cx - r * 1.1, top + r * 0.7); c.closePath(); }, h.col2 ?? "#b9bcc4", o(H));
      for (const s of [-1, 1]) draw(c, (c) => polyPath(c, [[cx + s * r * 0.92, top + r * 0.6], [cx + s * r * 1.08, top + r * 0.6], [cx + s * r * 1.05, cy + r * 0.45], [cx + s * r * 0.86, cy + r * 0.38]]), h.col2 ?? "#b9bcc4", { lw: 4 });
      draw(c, (c) => { c.moveTo(cx - r * 1.0, top - r * 0.05); c.quadraticCurveTo(cx, top - r * 0.95, cx + r * 1.0, top - r * 0.05); c.quadraticCurveTo(cx, top - r * 0.4, cx - r * 1.0, top - r * 0.05); c.closePath(); }, h.col ?? "#d8312a", o(H));
      for (let i = 0; i < 9; i++) line(c, [[cx - r * 0.85 + i * r * 0.21, top - r * 0.3], [cx - r * 0.85 + i * r * 0.21, top - r * 0.55 + Math.abs(i - 4) * r * 0.06]], 3, shade(h.col ?? "#d8312a", 0.7));
      break;
    case "viking": draw(c, (c) => { for (const s of [-1, 1]) { c.moveTo(cx + s * r * 0.75, top + r * 0.15); c.quadraticCurveTo(cx + s * r * 1.55, top - r * 0.0, cx + s * r * 1.45, top - r * 1.05); c.quadraticCurveTo(cx + s * r * 1.3, top - r * 0.35, cx + s * r * 0.75, top - r * 0.2); c.closePath(); } }, h.col2 ?? "#f4efdf", o(H));
      draw(c, (c) => { c.moveTo(cx - r * 1.0, top + r * 0.5); c.quadraticCurveTo(cx - r * 1.05, top - r * 0.45, cx, top - r * 0.45); c.quadraticCurveTo(cx + r * 1.05, top - r * 0.45, cx + r * 1.0, top + r * 0.5); c.closePath(); }, h.col ?? "#9aa3ad", o(H));
      band(r * 2.0, top + r * 0.42, r * 0.18, shade(h.col ?? "#9aa3ad", 0.8)); line(c, [[cx, top - r * 0.44], [cx, top + r * 0.4]], 9, shade(h.col ?? "#9aa3ad", 0.8));
      draw(c, (c) => polyPath(c, [[cx - r * 0.09, top + r * 0.48], [cx + r * 0.09, top + r * 0.48], [cx + r * 0.07, cy + r * 0.1], [cx - r * 0.07, cy + r * 0.1]]), shade(h.col ?? "#9aa3ad", 0.85), { lw: 4 });
      for (let i = 0; i < 7; i++) dot(c, cx - r * 0.85 + i * r * 0.28, top + r * 0.42, 3.5, "#5a606a");
      break;
    case "knight": {
      const hc = h.col ?? "#b9bfc9";
      draw(c, (c) => { c.moveTo(cx - r * 1.05, cy + r * 0.95); c.lineTo(cx - r * 1.08, cy - r * 0.2); c.quadraticCurveTo(cx - r * 1.1, top - r * 0.35, cx, top - r * 0.38); c.quadraticCurveTo(cx + r * 1.1, top - r * 0.35, cx + r * 1.08, cy - r * 0.2); c.lineTo(cx + r * 1.05, cy + r * 0.95); c.quadraticCurveTo(cx, cy + r * 1.12, cx - r * 1.05, cy + r * 0.95); c.closePath(); c.moveTo(cx - r * 0.72, cy - r * 0.32); c.lineTo(cx + r * 0.72, cy - r * 0.32); c.lineTo(cx + r * 0.7, cy + r * 0.78); c.lineTo(cx - r * 0.7, cy + r * 0.78); c.closePath(); }, hc, { evenodd: true, soft: B(H, 1.4), k: 0.9 });
      for (let i = 0; i < 4; i++) line(c, [[cx - r * 0.7, cy - r * 0.32 + i * 3], [cx + r * 0.7, cy - r * 0.32 + i * 3]], 1, rgba("#000", 0));
      line(c, [[cx, top - r * 0.35], [cx, cy - r * 0.34]], 6, shade(hc, 0.75));
      for (let i = 0; i < 5; i++) dot(c, cx - r * 0.95, cy - r * 0.0 + i * r * 0.18, 3.5, shade(hc, 0.55)), dot(c, cx + r * 0.95, cy - r * 0.0 + i * r * 0.18, 3.5, shade(hc, 0.55));
      if (h.col2) { draw(c, (c) => { c.moveTo(cx + r * 0.1, top - r * 0.3); c.quadraticCurveTo(cx + r * 0.4, top - r * 1.5, cx + r * 1.25, top - r * 1.2); c.quadraticCurveTo(cx + r * 0.6, top - r * 1.05, cx + r * 0.95, top - r * 0.55); c.quadraticCurveTo(cx + r * 0.6, top - r * 0.7, cx + r * 0.35, top - r * 0.25); c.closePath(); }, h.col2, o(H)); }
      break;
    }
    case "gladiator": { // brimmed bronze helmet that sits above the eyes
      const hc = h.col ?? "#c99a3a", by = cy - r * 0.38;
      draw(c, (c) => { c.moveTo(cx - r * 0.98, by); c.quadraticCurveTo(cx - r * 1.05, top - r * 0.45, cx, top - r * 0.45); c.quadraticCurveTo(cx + r * 1.05, top - r * 0.45, cx + r * 0.98, by); c.closePath(); }, hc, o(H));
      draw(c, (c) => ellPath(c, cx, by, r * 1.32, r * 0.15), shade(hc, 0.9), o(H));
      const crest = h.col2 ?? "#e2a43a";
      draw(c, (c) => { c.moveTo(cx - r * 0.3, top - r * 0.38); c.quadraticCurveTo(cx - r * 0.1, top - r * 1.25, cx + r * 1.0, top - r * 0.6); c.quadraticCurveTo(cx + r * 0.3, top - r * 0.62, cx + r * 0.3, top - r * 0.35); c.closePath(); }, crest, o(H));
      for (let i = -2; i <= 2; i++) line(c, [[cx + i * r * 0.25, top - r * 0.2], [cx + i * r * 0.25, by - r * 0.12]], 2.5, rgba("#000000", 0.25));
      break;
    }
    case "spartan": {
      const hc = h.col ?? "#c99a3a", sp = h.style === "spartan";
      draw(c, (c) => { c.moveTo(cx - r * 1.06, cy + r * (sp ? 0.95 : 0.3)); c.quadraticCurveTo(cx - r * 1.12, top - r * 0.3, cx, top - r * 0.32); c.quadraticCurveTo(cx + r * 1.12, top - r * 0.3, cx + r * 1.06, cy + r * (sp ? 0.95 : 0.3)); c.lineTo(cx + r * (sp ? 0.55 : 1.06), cy + r * (sp ? 0.95 : 0.3)); if (sp) { c.lineTo(cx + r * 0.35, cy + r * 0.05); c.lineTo(cx + r * 0.12, cy - r * 0.15); c.lineTo(cx + r * 0.12, cy + r * 0.7); c.lineTo(cx - r * 0.12, cy + r * 0.7); c.lineTo(cx - r * 0.12, cy - r * 0.15); c.lineTo(cx - r * 0.35, cy + r * 0.05); c.lineTo(cx - r * 0.55, cy + r * 0.95); } c.closePath(); }, hc, o(H));
      if (!sp) { draw(c, (c) => ellPath(c, cx, cy + r * 0.32, r * 1.32, r * 0.16), shade(hc, 0.9), o(H)); }
      const crest = h.col2 ?? (sp ? "#d8312a" : "#e2a43a");
      draw(c, (c) => { c.moveTo(cx - r * (sp ? 1.15 : 0.15), top - r * (sp ? 0.05 : 0.3)); c.quadraticCurveTo(cx - r * 0.2, top - r * 1.3, cx + r * (sp ? 1.2 : 0.95), top - r * (sp ? 0.25 : 0.15)); c.quadraticCurveTo(cx + r * 0.2, top - r * 0.6, cx - r * (sp ? 1.15 : 0.15), top - r * (sp ? 0.05 : 0.3)); c.closePath(); }, crest, o(H));
      for (let i = 0; i < 8; i++) line(c, [[cx - r * 0.6 + i * r * 0.2, top - r * 0.5], [cx - r * 0.55 + i * r * 0.2, top - r * 0.75]], 2.5, shade(crest, 0.7));
      if (!sp) { for (let i = -2; i <= 2; i++) line(c, [[cx + i * r * 0.2, cy - r * 0.3], [cx + i * r * 0.2, cy + r * 0.1]], 2.5, rgba("#000000", 0.25)); }
      break;
    }
    case "kabuto": {
      const hc = h.col ?? "#2a2a36";
      draw(c, (c) => { c.moveTo(cx - r * 1.4, top + r * 0.75); c.quadraticCurveTo(cx - r * 1.1, top + r * 0.2, cx - r * 1.0, top + r * 0.1); c.quadraticCurveTo(cx - r * 1.05, top - r * 0.45, cx, top - r * 0.45); c.quadraticCurveTo(cx + r * 1.05, top - r * 0.45, cx + r * 1.0, top + r * 0.1); c.quadraticCurveTo(cx + r * 1.1, top + r * 0.2, cx + r * 1.4, top + r * 0.75); c.quadraticCurveTo(cx, top + r * 0.35, cx - r * 1.4, top + r * 0.75); c.closePath(); }, hc, o(H));
      for (let i = 1; i < 3; i++) line(c, [[cx - r * (1.0 + i * 0.12), top + r * (0.2 + i * 0.18)], [cx + r * (1.0 + i * 0.12), top + r * (0.2 + i * 0.18)]], 4, h.col2 ?? "#c0353a", true);
      for (const s of [-1, 1]) draw(c, (c) => { c.moveTo(cx + s * r * 0.1, top - r * 0.2); c.quadraticCurveTo(cx + s * r * 0.9, top - r * 0.6, cx + s * r * 0.75, top - r * 1.55); c.quadraticCurveTo(cx + s * r * 0.6, top - r * 0.8, cx + s * r * 0.05, top - r * 0.05); c.closePath(); }, h.col3 ?? "#e6c040", { lw: 4 });
      draw(c, (c) => c.arc(cx, top - r * 0.1, r * 0.16, 0, Math.PI * 2), h.col3 ?? "#e6c040", { lw: 3.5 });
      break;
    }
    case "nemes": {
      const g = h.col ?? "#2e5fb8", s2 = h.col2 ?? "#e6c040";
      const outer = (c: Ctx) => { c.moveTo(cx - r * 1.2, cy - r * 0.2); c.quadraticCurveTo(cx - r * 1.18, top - r * 0.38, cx, top - r * 0.38); c.quadraticCurveTo(cx + r * 1.18, top - r * 0.38, cx + r * 1.2, cy - r * 0.2); c.lineTo(cx + r * 1.4, cy + r * 1.05); c.lineTo(cx + r * 0.85, cy + r * 1.05); c.lineTo(cx + r * 0.82, cy - r * 0.35); c.quadraticCurveTo(cx, cy - r * 0.62, cx - r * 0.82, cy - r * 0.35); c.lineTo(cx - r * 0.85, cy + r * 1.05); c.lineTo(cx - r * 1.4, cy + r * 1.05); c.closePath(); };
      draw(c, outer, g, { lw: 0 });
      clipTo(c, outer, () => { for (let i = 0; i < 12; i++) fillOnly(c, (c) => c.rect(cx - r * 1.5, top - r * 0.4 + i * r * 0.2, r * 3, r * 0.1), s2); });
      draw(c, outer, null, {});
      draw(c, (c) => { c.moveTo(cx - r * 0.85, cy - r * 0.35); c.quadraticCurveTo(cx, cy - r * 0.65, cx + r * 0.85, cy - r * 0.35); c.lineTo(cx + r * 0.85, cy - r * 0.2); c.quadraticCurveTo(cx, cy - r * 0.5, cx - r * 0.85, cy - r * 0.2); c.closePath(); }, s2, { lw: 4 });
      draw(c, (c) => { c.moveTo(cx, cy - r * 0.62); c.quadraticCurveTo(cx - r * 0.12, cy - r * 0.85, cx, cy - r * 0.98); c.quadraticCurveTo(cx + r * 0.12, cy - r * 0.85, cx, cy - r * 0.62); }, s2, { lw: 3.5 });
      break;
    }
    case "mianguan": {
      draw(c, (c) => rrectPath(c, cx - r * 0.45, top - r * 0.42, r * 0.9, r * 0.6, 8), h.col ?? "#1d1b21", o(H));
      draw(c, (c) => polyPath(c, [[cx - r * 1.4, top - r * 0.62], [cx + r * 1.4, top - r * 0.62], [cx + r * 1.3, top - r * 0.38], [cx - r * 1.3, top - r * 0.38]]), h.col ?? "#1d1b21", o(H));
      for (let i = 0; i < 12; i++) { const x = cx - r * 1.25 + (i * r * 2.5) / 11; if (Math.abs(x - cx) < r * 0.55) continue; line(c, [[x, top - r * 0.4], [x, top + r * 0.5]], 2.5, "#8a6a2a"); for (let k = 0; k < 4; k++) dot(c, x, top - r * 0.25 + k * r * 0.2, 5, k % 2 ? "#e8394f" : "#e6c040"); }
      break;
    }
    case "mongol": draw(c, (c) => { c.moveTo(cx - r * 1.05, top + r * 0.45); c.quadraticCurveTo(cx - r * 0.7, top - r * 0.4, cx + r * 0.3, top - r * 1.1); c.lineTo(cx + r * 0.9, top - r * 1.25); c.quadraticCurveTo(cx + r * 0.75, top - r * 0.6, cx + r * 1.05, top + r * 0.45); c.closePath(); }, h.col ?? "#d8312a", o(H));
      draw(c, (c) => { c.moveTo(cx - r * 1.12, top + r * 0.55); c.quadraticCurveTo(cx - r * 1.2, top + r * 0.12, cx, top + r * 0.12); c.quadraticCurveTo(cx + r * 1.2, top + r * 0.12, cx + r * 1.12, top + r * 0.55); c.quadraticCurveTo(cx, top + r * 0.4, cx - r * 1.12, top + r * 0.55); c.closePath(); }, h.col2 ?? "#8a5a32", o(H));
      dot(c, cx + r * 0.9, top - r * 1.25, 9, h.col3 ?? "#e6c040");
      break;
    case "turban": draw(c, (c) => cloud(c, cx, top - r * 0.15, r * 1.12, r * 0.7, 10, r * 0.12, 180, 360, 3), h.col ?? "#f29a2e", o(H));
      draw(c, (c) => { c.moveTo(cx - r * 1.12, top - r * 0.15); c.quadraticCurveTo(cx, top + r * 0.55, cx + r * 1.12, top - r * 0.15); c.closePath(); }, h.col ?? "#f29a2e", o(H));
      for (let i = 0; i < 4; i++) line(c, [[cx - r * 0.95 + i * r * 0.15, top + r * 0.05 - i * r * 0.2], [cx + r * 0.6 + i * r * 0.1, top - r * 0.6 + i * r * 0.15]], 3.5, shade(h.col ?? "#f29a2e", 0.78), true);
      draw(c, (c) => c.arc(cx, top - r * 0.05, r * 0.13, 0, Math.PI * 2), h.col2 ?? "#2bb673", { lw: 3.5 });
      if (h.col3) draw(c, (c) => { c.moveTo(cx, top - r * 0.12); c.quadraticCurveTo(cx + r * 0.1, top - r * 1.2, cx + r * 0.45, top - r * 1.35); c.quadraticCurveTo(cx + r * 0.2, top - r * 0.8, cx + r * 0.08, top - r * 0.1); c.closePath(); }, h.col3, { lw: 3.5 });
      break;
    case "bearskin": draw(c, (c) => { c.moveTo(cx - r * 0.98, top + r * 0.6); c.bezierCurveTo(cx - r * 1.25, top - r * 0.8, cx - r * 0.9, top - r * 1.85, cx, top - r * 1.85); c.bezierCurveTo(cx + r * 0.9, top - r * 1.85, cx + r * 1.25, top - r * 0.8, cx + r * 0.98, top + r * 0.6); c.quadraticCurveTo(cx, top + r * 0.75, cx - r * 0.98, top + r * 0.6); c.closePath(); }, h.col ?? "#18171c", o(H));
      for (let i = 0; i < 16; i++) { const a = rnd(i, 1) * Math.PI * 2, rr = rnd(i, 4) * r * 0.75; line(c, [[cx + Math.cos(a) * rr, top - r * 0.6 + Math.sin(a) * rr], [cx + Math.cos(a) * rr + 4, top - r * 0.6 + Math.sin(a) * rr + 10]], 2.5, "#3a3944"); }
      line(c, [[cx - r * 0.8, cy + r * 0.2], [cx - r * 0.6, cy + r * 0.85], [cx + r * 0.6, cy + r * 0.85], [cx + r * 0.8, cy + r * 0.2]], 4, "#e6c040", true);
      break;
    case "nurse": draw(c, (c) => { c.moveTo(cx - r * 0.7, top + r * 0.28); c.lineTo(cx - r * 0.55, top - r * 0.32); c.lineTo(cx + r * 0.55, top - r * 0.32); c.lineTo(cx + r * 0.7, top + r * 0.28); c.quadraticCurveTo(cx, top + r * 0.12, cx - r * 0.7, top + r * 0.28); c.closePath(); }, WHITE, o(H));
      draw(c, (c) => (h.col2 === "heart" ? heartPath(c, cx, top - r * 0.05, r * 0.13) : (c.rect(cx - r * 0.06, top - r * 0.22, r * 0.12, r * 0.34), c.rect(cx - r * 0.17, top - r * 0.11, r * 0.34, r * 0.12))), h.col ?? "#e8394f", { lw: 2.5 });
      break;
    case "headMirror": line(c, [[cx - r * 1.0, top + r * 0.35], [cx + r * 1.0, top + r * 0.35]], 8, "#e8e8ea"); line(c, [[cx - r * 1.0, top + r * 0.35], [cx + r * 1.0, top + r * 0.35]], 1, INK);
      draw(c, (c) => c.arc(cx, top + r * 0.25, r * 0.3, 0, Math.PI * 2), "#d8dde3", { lw: 5 }); draw(c, (c) => c.arc(cx, top + r * 0.25, r * 0.08, 0, Math.PI * 2), "#2a2a30", { lw: 0 });
      for (let i = 0; i < 6; i++) { const a = rad(200 + i * 28); line(c, [[cx + Math.cos(a) * r * 0.4, top + r * 0.25 + Math.sin(a) * r * 0.4], [cx + Math.cos(a) * r * 0.52, top + r * 0.25 + Math.sin(a) * r * 0.52]], 3, "#ffd23f"); }
      break;
    case "mortarboard": case "graduation": draw(c, (c) => { c.moveTo(cx - r * 0.82, top + r * 0.45); c.quadraticCurveTo(cx, top - r * 0.2, cx + r * 0.82, top + r * 0.45); c.lineTo(cx + r * 0.8, top + r * 0.1); c.quadraticCurveTo(cx, top - r * 0.25, cx - r * 0.8, top + r * 0.1); c.closePath(); }, col, o(H));
      draw(c, (c) => polyPath(c, [[cx, top - r * 0.62], [cx + r * 1.3, top - r * 0.12], [cx, top + r * 0.28], [cx - r * 1.3, top - r * 0.12]]), col, o(H));
      line(c, [[cx, top - r * 0.17], [cx + r * 0.95, top + r * 0.05], [cx + r * 1.0, top + r * 0.65]], 4, h.col3 ?? "#e6c040"); dot(c, cx + r * 1.0, top + r * 0.7, 8, h.col3 ?? "#e6c040"); break;
    case "beanie": case "bobble": case "ushanka": {
      draw(c, (c) => { c.moveTo(cx - r * 1.03, top + r * 0.55); c.quadraticCurveTo(cx - r * 1.1, top - r * 0.48, cx, top - r * 0.48); c.quadraticCurveTo(cx + r * 1.1, top - r * 0.48, cx + r * 1.03, top + r * 0.55); c.closePath(); }, col, o(H));
      draw(c, (c) => rrectPath(c, cx - r * 1.08, top + r * 0.3, r * 2.16, r * 0.32, r * 0.14), h.style === "ushanka" ? h.col2 ?? "#b58a62" : shade(col, 0.88), o(H));
      if (h.style !== "ushanka") for (let i = -4; i <= 4; i++) line(c, [[cx + i * r * 0.22, top + r * 0.34], [cx + i * r * 0.22, top + r * 0.58]], 3, shade(col, 0.72));
      if (h.style === "bobble") draw(c, (c) => cloud(c, cx, top - r * 0.62, r * 0.22, r * 0.2, 8, r * 0.06, 0, 360, 2), h.col2 ?? WHITE, { lw: 4 });
      if (h.style === "ushanka") draw(c, (c) => rrectPath(c, cx - r * 0.9, top - r * 0.6, r * 1.8, r * 0.36, r * 0.16), h.col2 ?? "#b58a62", o(H));
      break;
    }
    case "straw": case "sunHat": {
      const sun = h.style === "sunHat";
      draw(c, (c) => ellPath(c, cx, top + r * 0.22, r * (sun ? 1.6 : 1.5), r * 0.26), col === INK ? "#e9c768" : col, o(H));
      draw(c, (c) => { c.moveTo(cx - r * 0.78, top + r * 0.22); c.quadraticCurveTo(cx - r * 0.85, top - r * 0.55, cx, top - r * 0.55); c.quadraticCurveTo(cx + r * 0.85, top - r * 0.55, cx + r * 0.78, top + r * 0.22); c.closePath(); }, col === INK ? "#e9c768" : col, o(H));
      band(r * 1.5, top + r * 0.08, r * 0.16, h.col2 ?? "#d8312a");
      if (!sun) for (let i = 0; i < 10; i++) line(c, [[cx - r * 1.4 + i * r * 0.31, top + r * 0.22], [cx - r * 1.32 + i * r * 0.31, top + r * 0.38]], 2.5, shade(col === INK ? "#e9c768" : col, 0.7));
      if (sun && h.col3) for (const dx of [0.45, 0.7]) draw(c, (c) => c.arc(cx + r * dx, top + r * 0.02, r * 0.12, 0, Math.PI * 2), h.col3, { lw: 3 });
      break;
    }
    case "witch": case "wizard": {
      const wz = h.style === "wizard";
      draw(c, (c) => ellPath(c, cx, top + r * 0.28, r * (wz ? 1.3 : 1.45), r * 0.22), col, o(H));
      draw(c, (c) => { c.moveTo(cx - r * 0.8, top + r * 0.28); c.quadraticCurveTo(cx - r * 0.3, top - r * 0.6, cx + r * 0.1, top - r * 1.55); c.quadraticCurveTo(cx + r * 0.6, top - r * 1.95, cx + r * 0.95, top - r * 1.45); c.quadraticCurveTo(cx + r * 0.45, top - r * 1.5, cx + r * 0.5, top - r * 0.6); c.lineTo(cx + r * 0.8, top + r * 0.28); c.closePath(); }, col, o(H));
      if (!wz) band(r * 1.45, top + r * 0.12, r * 0.18, h.col2 ?? "#7a3aa8");
      if (!wz) draw(c, (c) => rrectPath(c, cx - r * 0.14, top + r * 0.02, r * 0.28, r * 0.22, 3), h.col3 ?? "#e6c040", { lw: 3 });
      if (wz) { for (const [dx, dy, s] of [[-0.25, -0.2, 0.15], [0.25, -0.75, 0.12], [0.1, 0.0, 0.08], [0.55, -1.3, 0.09]]) draw(c, (c) => starPath(c, cx + r * dx, top + r * dy, r * s), h.col3 ?? "#ffd23f", { lw: 2.5 }); draw(c, (c) => { c.moveTo(cx - r * 0.15, top - r * 0.4); c.arc(cx - r * 0.05, top - r * 0.4, r * 0.11, rad(110), rad(250)); c.closePath(); }, h.col3 ?? "#ffd23f", { lw: 2.5 }); }
      break;
    }
    case "jester": {
      const cols = [h.col ?? "#d8312a", h.col2 ?? "#f2c230", h.col3 ?? "#2bb673"];
      draw(c, (c) => { c.moveTo(cx - r * 1.02, top + r * 0.5); c.quadraticCurveTo(cx - r * 1.05, top - r * 0.3, cx, top - r * 0.3); c.quadraticCurveTo(cx + r * 1.05, top - r * 0.3, cx + r * 1.02, top + r * 0.5); c.closePath(); }, cols[0], o(H));
      const tails: [P, P][] = [[[-1.0, -0.1], [-1.55, 0.6]], [[-0.3, -0.25], [-0.1, -1.4]], [[0.5, -0.25], [1.5, -0.7]]];
      tails.forEach(([[a, b], [ex, ey]], i) => {
        draw(c, (c) => { c.moveTo(cx + r * (a - 0.35), top + r * b + r * 0.1); c.quadraticCurveTo(cx + r * ex * 0.6, top + r * ey * 0.8 - r * 0.2, cx + r * ex, top + r * ey); c.quadraticCurveTo(cx + r * ex * 0.4, top + r * ey * 0.2, cx + r * (a + 0.35), top + r * b); c.closePath(); }, cols[(i + 1) % 3], o(H));
        draw(c, (c) => c.arc(cx + r * ex, top + r * ey, 10, 0, Math.PI * 2), "#f2c230", { lw: 3.5 });
      });
      break;
    }
    case "hennin": draw(c, (c) => { c.moveTo(cx - r * 0.75, top + r * 0.35); c.quadraticCurveTo(cx - r * 0.1, top - r * 1.0, cx + r * 0.55, top - r * 2.55); c.quadraticCurveTo(cx + r * 0.75, top - r * 0.8, cx + r * 0.85, top + r * 0.25); c.quadraticCurveTo(cx, top + r * 0.05, cx - r * 0.75, top + r * 0.35); c.closePath(); }, h.col ?? "#f4a8c8", o(H));
      band(r * 1.6, top + r * 0.22, r * 0.14, h.col3 ?? "#e6c040"); for (let i = 0; i < 3; i++) line(c, [[cx - r * 0.3 + i * r * 0.3, top + r * 0.1], [cx + r * 0.1 + i * r * 0.18, top - r * 1.4 + i * r * 0.3]], 3, shade(h.col ?? "#f4a8c8", 0.85)); break;
    case "featherCap": draw(c, (c) => { c.moveTo(cx - r * 1.1, top + r * 0.45); c.quadraticCurveTo(cx - r * 0.6, top - r * 0.6, cx + r * 0.3, top - r * 0.45); c.quadraticCurveTo(cx + r * 1.1, top - r * 0.2, cx + r * 1.4, top + r * 0.2); c.quadraticCurveTo(cx + r * 0.3, top + r * 0.12, cx - r * 1.1, top + r * 0.45); c.closePath(); }, h.col ?? "#3a9a4a", o(H));
      draw(c, (c) => { c.moveTo(cx + r * 0.2, top - r * 0.25); c.quadraticCurveTo(cx + r * 0.1, top - r * 1.2, cx - r * 0.3, top - r * 1.35); c.quadraticCurveTo(cx + r * 0.0, top - r * 0.8, cx + r * 0.05, top - r * 0.2); c.closePath(); }, h.col2 ?? "#d8312a", { lw: 3.5 }); break;
    case "bandana": draw(c, (c) => { c.moveTo(cx - r * 1.04, top + r * 0.55); c.quadraticCurveTo(cx - r * 1.1, top - r * 0.38, cx, top - r * 0.36); c.quadraticCurveTo(cx + r * 1.1, top - r * 0.38, cx + r * 1.04, top + r * 0.55); c.quadraticCurveTo(cx, top + r * 0.3, cx - r * 1.04, top + r * 0.55); c.closePath(); }, h.col ?? "#d8312a", o(H));
      for (let i = 0; i < 7; i++) dot(c, cx - r * 0.7 + (i % 4) * r * 0.45 + Math.floor(i / 4) * r * 0.22, top - r * 0.05 + Math.floor(i / 4) * r * 0.3, 5, h.col2 ?? WHITE);
      draw(c, (c) => { c.moveTo(cx + r * 0.95, top + r * 0.35); c.lineTo(cx + r * 1.45, top + r * 0.2); c.lineTo(cx + r * 1.35, top + r * 0.6); c.closePath(); c.moveTo(cx + r * 0.95, top + r * 0.4); c.lineTo(cx + r * 1.3, top + r * 0.85); c.lineTo(cx + r * 1.02, top + r * 0.9); c.closePath(); }, h.col ?? "#d8312a", { lw: 4 }); break;
    case "headband": draw(c, (c) => { c.moveTo(cx - r * 1.0, top + r * 0.42); c.quadraticCurveTo(cx, top + r * 0.12, cx + r * 1.0, top + r * 0.42); c.lineTo(cx + r * 0.98, top + r * 0.68); c.quadraticCurveTo(cx, top + r * 0.38, cx - r * 0.98, top + r * 0.68); c.closePath(); }, h.col ?? "#d8312a", o(H));
      if (h.col2) draw(c, (c) => { c.moveTo(cx + r * 0.95, top + r * 0.5); c.lineTo(cx + r * 1.5, top + r * 0.75); c.lineTo(cx + r * 1.3, top + r * 0.95); c.closePath(); }, h.col ?? "#d8312a", { lw: 3.5 }); break;
    case "headphones": c.save(); c.beginPath(); c.arc(cx, cy, r * 1.08, rad(195), rad(345)); c.lineWidth = 18; c.strokeStyle = INK; c.stroke(); c.lineWidth = 10; c.strokeStyle = h.col ?? "#2e5fb8"; c.stroke(); c.restore();
      for (const s of [-1, 1]) draw(c, (c) => rrectPath(c, cx + s * r * 1.05 - r * 0.2, cy - r * 0.35, r * 0.4, r * 0.6, r * 0.18), h.col ?? "#2e5fb8", o(H)); break;
    case "bubble": draw(c, (c) => c.arc(cx, cy - r * 0.05, r * 1.32, 0, Math.PI * 2), rgba("#cfefff", 0.28), { lw: 6, ink: "#8fb6cc" });
      c.save(); c.beginPath(); c.arc(cx, cy - r * 0.05, r * 1.18, rad(200), rad(250)); c.lineWidth = 9; c.strokeStyle = rgba("#ffffff", 0.85); c.lineCap = "round"; c.stroke(); c.restore();
      draw(c, (c) => rrectPath(c, cx - r * 1.0, cy + r * 1.05, r * 2.0, r * 0.3, r * 0.12), h.col ?? "#d8dde3", o(H)); break;
    case "halo": c.save(); c.beginPath(); c.ellipse(cx, top - r * 0.35, r * 0.6, r * 0.15, 0, 0, Math.PI * 2); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); c.lineWidth = 8; c.strokeStyle = h.col ?? "#ffd23f"; c.stroke(); c.restore(); break;
    case "feathers": {
      const cols = ["#d8312a", "#f29a2e", "#f2c230", "#2bb673", "#2e8bd8", "#7a3aa8"];
      for (let i = 0; i < 9; i++) { const a = rad(200 + i * 17.5); const x0 = cx + Math.cos(a) * r * 0.85, y0 = cy + Math.sin(a) * r * 0.85; const x1 = cx + Math.cos(a) * r * 1.9, y1 = cy + Math.sin(a) * r * 1.9; c.save(); c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(a); draw(c, (c) => ellPath(c, 0, 0, r * 0.55, r * 0.11), cols[i % cols.length], { lw: 3.5 }); line(c, [[-r * 0.5, 0], [r * 0.5, 0]], 2.5); c.restore(); }
      draw(c, (c) => { c.moveTo(cx - r * 1.02, top + r * 0.5); c.quadraticCurveTo(cx, top + r * 0.15, cx + r * 1.02, top + r * 0.5); c.lineTo(cx + r * 1.0, top + r * 0.75); c.quadraticCurveTo(cx, top + r * 0.42, cx - r * 1.0, top + r * 0.75); c.closePath(); }, h.col ?? "#8a5a32", o(H));
      for (let i = 0; i < 5; i++) dot(c, cx - r * 0.6 + i * r * 0.3, top + r * 0.48, 5, i % 2 ? "#2e8bd8" : "#d8312a");
      break;
    }
    case "flowerCrown": for (let i = 0; i < 7; i++) { const a = rad(195 + i * 25), x = cx + Math.cos(a) * r * 0.98, y = cy + Math.sin(a) * r * 0.98; for (let k = 0; k < 5; k++) draw(c, (c) => c.arc(x + Math.cos(k * 1.256) * 9, y + Math.sin(k * 1.256) * 9, 8, 0, Math.PI * 2), [h.col ?? "#ff7ab0", h.col2 ?? "#ffd23f", "#9fd8ff"][i % 3], { lw: 2.5 }); dot(c, x, y, 5, "#f29a2e"); } break;
    case "antennae": for (const s of [-1, 1]) { line(c, [[cx + s * r * 0.3, top + r * 0.1], [cx + s * r * 0.55, top - r * 0.6], [cx + s * r * 0.5, top - r * 0.9]], 6, INK, true); draw(c, (c) => c.arc(cx + s * r * 0.5, top - r * 0.95, r * 0.13, 0, Math.PI * 2), h.col ?? "#ffd23f", { lw: 4 }); } break;
    case "horns": for (const s of [-1, 1]) draw(c, (c) => { c.moveTo(cx + s * r * 0.35, top + r * 0.15); c.quadraticCurveTo(cx + s * r * 0.55, top - r * 0.55, cx + s * r * 0.85, top - r * 0.55); c.quadraticCurveTo(cx + s * r * 0.65, top - r * 0.2, cx + s * r * 0.7, top + r * 0.3); c.closePath(); }, h.col ?? "#d8312a", o(H)); break;
    case "hood": draw(c, (c) => { ellPath(c, cx, cy - r * 0.05, r * 1.26, r * 1.28); ellPath(c, cx, cy + r * 0.12, r * 0.9, r * 0.95); }, h.col ?? "#6b4a2e", { evenodd: true, soft: B(H), k: 0.8 }); break;
    case "veil": draw(c, (c) => { c.moveTo(cx - r * 1.02, cy - r * 0.1); c.quadraticCurveTo(cx - r * 1.1, top - r * 0.25, cx, top - r * 0.25); c.quadraticCurveTo(cx + r * 1.1, top - r * 0.25, cx + r * 1.02, cy - r * 0.1); c.quadraticCurveTo(cx + r * 0.9, top + r * 0.4, cx, top + r * 0.38); c.quadraticCurveTo(cx - r * 0.9, top + r * 0.4, cx - r * 1.02, cy - r * 0.1); c.closePath(); }, h.col ?? "#1d1b21", o(H));
      if (h.col3) { const w = r * 0.7, y1 = top - r * 0.02, y0 = y1 - r * 0.35; draw(c, (c) => { c.moveTo(cx - w / 2, y1); for (let i = 0; i <= 6; i++) c.lineTo(cx - w / 2 + (i * w) / 6, i % 2 ? y0 + r * 0.15 : y0); c.lineTo(cx + w / 2, y1); c.closePath(); }, h.col3, { lw: 3.5 }); }
      break;
    case "conical": draw(c, (c) => { c.moveTo(cx - r * 1.65, top + r * 0.42); c.lineTo(cx, top - r * 0.75); c.lineTo(cx + r * 1.65, top + r * 0.42); c.quadraticCurveTo(cx, top + r * 0.6, cx - r * 1.65, top + r * 0.42); c.closePath(); }, h.col ?? "#e3c47a", o(H));
      for (let i = 1; i < 6; i++) line(c, [[cx, top - r * 0.72], [cx - r * 1.65 + (i * r * 3.3) / 6, top + r * 0.46]], 2.5, shade(h.col ?? "#e3c47a", 0.72)); break;
    case "fez": draw(c, (c) => polyPath(c, [[cx - r * 0.55, top + r * 0.3], [cx - r * 0.42, top - r * 0.6], [cx + r * 0.42, top - r * 0.6], [cx + r * 0.55, top + r * 0.3]]), h.col ?? "#c0262d", o(H));
      line(c, [[cx, top - r * 0.6], [cx + r * 0.55, top - r * 0.4], [cx + r * 0.6, top + r * 0.05]], 4, INK); dot(c, cx + r * 0.6, top + r * 0.1, 7, INK); break;
    case "kandyan": { // tiered royal crown of the Kandyan kings
      const g = h.col ?? "#e6c040";
      draw(c, (c) => { c.moveTo(cx - r * 0.95, top + r * 0.5); c.lineTo(cx - r * 0.85, top - r * 0.05); c.lineTo(cx + r * 0.85, top - r * 0.05); c.lineTo(cx + r * 0.95, top + r * 0.5); c.closePath(); }, g, o(H));
      for (let i = 0; i < 3; i++) draw(c, (c) => polyPath(c, [[cx - r * (0.75 - i * 0.18), top - r * (0.05 + i * 0.35)], [cx - r * (0.62 - i * 0.18), top - r * (0.4 + i * 0.35)], [cx + r * (0.62 - i * 0.18), top - r * (0.4 + i * 0.35)], [cx + r * (0.75 - i * 0.18), top - r * (0.05 + i * 0.35)]]), shade(g, 1 - i * 0.05), o(H));
      draw(c, (c) => { c.moveTo(cx - r * 0.1, top - r * 1.1); c.quadraticCurveTo(cx, top - r * 1.6, cx + r * 0.1, top - r * 1.1); c.closePath(); }, g, { lw: 3.5 });
      for (let i = 0; i < 5; i++) dot(c, cx - r * 0.6 + i * r * 0.3, top + r * 0.22, 6, i % 2 ? "#e8394f" : "#2bb673");
      break;
    }
    case "ves": { // silver Kandyan dancer headdress with radiating leaves
      const s = h.col ?? "#d9dde3";
      for (let i = 0; i < 11; i++) { const a = rad(195 + i * 15); c.save(); c.translate(cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * 1.15); c.rotate(a + Math.PI / 2); draw(c, (c) => { c.moveTo(0, r * 0.15); c.quadraticCurveTo(-r * 0.14, -r * 0.2, 0, -r * 0.45); c.quadraticCurveTo(r * 0.14, -r * 0.2, 0, r * 0.15); c.closePath(); }, s, { lw: 3 }); c.restore(); }
      draw(c, (c) => { c.moveTo(cx - r * 1.02, top + r * 0.55); c.quadraticCurveTo(cx - r * 1.08, top - r * 0.25, cx, top - r * 0.25); c.quadraticCurveTo(cx + r * 1.08, top - r * 0.25, cx + r * 1.02, top + r * 0.55); c.quadraticCurveTo(cx, top + r * 0.32, cx - r * 1.02, top + r * 0.55); c.closePath(); }, s, o(H));
      for (let i = 0; i < 7; i++) dot(c, cx - r * 0.75 + i * r * 0.25, top + r * 0.2, 5, i % 2 ? "#e8394f" : "#e6c040");
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) dot(c, cx + sd * r * 1.05, cy + r * 0.1 + i * r * 0.18, 6, s);
      break;
    }
    case "headwrap": draw(c, (c) => { c.moveTo(cx - r * 1.08, cy + r * 0.05); c.quadraticCurveTo(cx - r * 1.15, top - r * 0.3, cx, top - r * 0.3); c.quadraticCurveTo(cx + r * 1.15, top - r * 0.3, cx + r * 1.08, cy + r * 0.05); c.quadraticCurveTo(cx + r * 0.9, top + r * 0.45, cx, top + r * 0.42); c.quadraticCurveTo(cx - r * 0.9, top + r * 0.45, cx - r * 1.08, cy + r * 0.05); c.closePath(); }, h.col ?? "#e8394f", o(H));
      if (h.col2) for (let i = 0; i < 5; i++) dot(c, cx - r * 0.6 + i * r * 0.3, top - r * 0.0, 5, h.col2); break;
    case "bow": for (const s of [-1, 1]) draw(c, (c) => { c.moveTo(cx + r * 0.55, top + r * 0.05); c.quadraticCurveTo(cx + r * 0.55 + s * r * 0.55, top - r * 0.45, cx + r * 0.55 + s * r * 0.5, top + r * 0.2); c.closePath(); }, h.col ?? "#e8394f", { lw: 4 }); dot(c, cx + r * 0.55, top + r * 0.05, 10, shade(h.col ?? "#e8394f", 0.8)); break;
    case "hairpins": for (const s of [-1, 1]) { line(c, [[cx + s * r * 0.5, top + r * 0.1], [cx + s * r * 1.05, top - r * 0.35]], 5, h.col2 ?? "#e6c040"); }
      for (const [dx, dy] of [[-0.75, -0.0], [-0.55, 0.2], [-0.9, 0.25]]) for (let k = 0; k < 5; k++) draw(c, (c) => c.arc(cx + r * dx + Math.cos(k * 1.256) * 8, top + r * dy + Math.sin(k * 1.256) * 8, 7, 0, Math.PI * 2), h.col ?? "#ff7ab0", { lw: 2.5 });
      break;
    case "swimCap": draw(c, (c) => { c.moveTo(cx - r * 1.03, top + r * 0.6); c.quadraticCurveTo(cx - r * 1.1, top - r * 0.42, cx, top - r * 0.42); c.quadraticCurveTo(cx + r * 1.1, top - r * 0.42, cx + r * 1.03, top + r * 0.6); c.quadraticCurveTo(cx, top + r * 0.38, cx - r * 1.03, top + r * 0.6); c.closePath(); }, h.col ?? "#d8312a", o(H)); break;
    case "bonnet": draw(c, (c) => { c.moveTo(cx - r * 1.1, cy + r * 0.35); c.quadraticCurveTo(cx - r * 1.35, top - r * 0.5, cx, top - r * 0.45); c.quadraticCurveTo(cx + r * 1.35, top - r * 0.5, cx + r * 1.1, cy + r * 0.35); c.quadraticCurveTo(cx + r * 0.95, top + r * 0.2, cx, top + r * 0.25); c.quadraticCurveTo(cx - r * 0.95, top + r * 0.2, cx - r * 1.1, cy + r * 0.35); c.closePath(); }, h.col ?? "#f4e3c3", o(H));
      line(c, [[cx - r * 0.95, cy + r * 0.35], [cx - r * 0.3, cy + r * 1.0]], 5, h.col2 ?? "#e8394f"); line(c, [[cx + r * 0.95, cy + r * 0.35], [cx + r * 0.3, cy + r * 1.0]], 5, h.col2 ?? "#e8394f"); break;
    case "deerstalker": draw(c, (c) => { c.moveTo(cx - r * 1.04, top + r * 0.5); c.quadraticCurveTo(cx - r * 1.1, top - r * 0.42, cx, top - r * 0.42); c.quadraticCurveTo(cx + r * 1.1, top - r * 0.42, cx + r * 1.04, top + r * 0.5); c.closePath(); }, h.col ?? "#9a7a52", o(H));
      clipTo(c, (c) => { c.moveTo(cx - r * 1.04, top + r * 0.5); c.quadraticCurveTo(cx - r * 1.1, top - r * 0.42, cx, top - r * 0.42); c.quadraticCurveTo(cx + r * 1.1, top - r * 0.42, cx + r * 1.04, top + r * 0.5); c.closePath(); }, () => { for (let i = -6; i <= 6; i++) { line(c, [[cx + i * r * 0.18, top - r * 0.5], [cx + i * r * 0.18, top + r * 0.6]], 3, rgba("#5a4026", 0.45)); line(c, [[cx - r * 1.2, top - r * 0.3 + (i + 6) * r * 0.1], [cx + r * 1.2, top - r * 0.3 + (i + 6) * r * 0.1]], 3, rgba("#5a4026", 0.35)); } });
      draw(c, (c) => { c.moveTo(cx - r * 0.6, top + r * 0.45); c.quadraticCurveTo(cx, top + r * 0.38, cx + r * 0.6, top + r * 0.45); c.quadraticCurveTo(cx, top + r * 0.72, cx - r * 0.6, top + r * 0.45); c.closePath(); }, shade(h.col ?? "#9a7a52", 0.85), { lw: 4 });
      dot(c, cx, top - r * 0.42, 6, shade(h.col ?? "#9a7a52", 0.7)); break;
  }
  c.restore();
};
const cloud = (c: Ctx, cx: number, cy: number, rx: number, ry: number, n: number, bump: number, a0 = 0, a1 = 360, seed = 1) => {
  const pts: P[] = [];
  for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n); pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; const mx = (ax + bx) / 2, my = (ay + by) / 2; const nx = mx - cx, ny = my - cy, L = Math.hypot(nx, ny) || 1; const b = bump * (0.8 + 0.4 * rnd(seed, i)); c.quadraticCurveTo(mx + (nx / L) * b, my + (ny / L) * b, bx, by); }
  if (a1 - a0 >= 360) c.closePath();
};
