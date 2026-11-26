// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Hair, hats, beards, eyewear and masks, all placed relative to the head circle.
import { Ctx, P, INK, WHITE, LW, draw, dot, line, fillOnly, clipTo, ellPath, rrectPath, starPath, heartPath, polyPath, smoothClosed, shade, lighten, mix, rgba, rnd, rad, Box } from "./lib";
import { Head, faceLayout } from "./face";

const sb = (H: Head, k = 1.4): Box => [H.cx - H.r * k, H.cy - H.r * k, H.cx + H.r * k, H.cy + H.r * k];
/** Closed blobby outline made of n bumps around an ellipse. */
const cloud = (c: Ctx, cx: number, cy: number, rx: number, ry: number, n: number, bump: number, a0 = 0, a1 = 360, seed = 1) => {
  const pts: P[] = [];
  const span = a1 - a0;
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + (span * i) / n);
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    const nx = mx - cx, ny = my - cy, L = Math.hypot(nx, ny) || 1;
    const b = bump * (0.8 + 0.4 * rnd(seed, i));
    c.quadraticCurveTo(mx + (nx / L) * b, my + (ny / L) * b, bx, by);
  }
  if (span >= 360) c.closePath();
};
const spikes = (c: Ctx, cx: number, cy: number, r: number, n: number, len: number, a0: number, a1: number) => {
  for (let i = 0; i <= n * 2; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / (n * 2));
    const rr = i % 2 ? r + len : r;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
};
export const headPath = (H: Head) => (c: Ctx) => ellPath(c, H.cx, H.cy, H.rx, H.ry);

// ================================================================ HAIR
export type HairStyle =
  | "none" | "short" | "side" | "bob" | "long" | "curly" | "afro" | "wild" | "spiky" | "bun" | "topBun" | "pigtails" | "ponytail" | "tonsure"
  | "sideTufts" | "mohawk" | "slick" | "wig" | "braids" | "topknot" | "messy" | "buzz" | "longCurly" | "bangs" | "widow" | "fringe" | "quiff" | "beehive" | "flowing";
export type Hair = { style: HairStyle; col: string; col2?: string };

/** Hair parts drawn BEHIND the head. */
export const hairBack = (c: Ctx, H: Head, h: Hair) => {
  const { cx, cy, r } = H, col = h.col, o = { soft: sb(H, 1.6), k: 0.8 } as const;
  switch (h.style) {
    case "bob": draw(c, (c) => { c.moveTo(cx - r * 1.14, cy + r * 0.62); c.quadraticCurveTo(cx - r * 1.3, cy - r * 1.25, cx, cy - r * 1.14); c.quadraticCurveTo(cx + r * 1.3, cy - r * 1.25, cx + r * 1.14, cy + r * 0.62); c.closePath(); }, col, o); return;
    case "long": case "flowing": draw(c, (c) => { c.moveTo(cx - r * 1.16, cy + r * 1.75); c.quadraticCurveTo(cx - r * 1.38, cy - r * 1.3, cx, cy - r * 1.14); c.quadraticCurveTo(cx + r * 1.38, cy - r * 1.3, cx + r * 1.16, cy + r * 1.75); c.quadraticCurveTo(cx, cy + r * 1.55, cx - r * 1.16, cy + r * 1.75); c.closePath(); }, col, o); return;
    case "longCurly": draw(c, (c) => cloud(c, cx, cy + r * 0.35, r * 1.18, r * 1.45, 18, r * 0.18, 0, 360, 3), col, o); return;
    case "curly": draw(c, (c) => cloud(c, cx, cy - r * 0.08, r * 1.2, r * 1.14, 16, r * 0.2, 0, 360, 5), col, o); return;
    case "afro": draw(c, (c) => cloud(c, cx, cy - r * 0.22, r * 1.42, r * 1.32, 18, r * 0.16, 0, 360, 7), col, o); return;
    case "wild": draw(c, (c) => { c.beginPath(); spikes(c, cx, cy - r * 0.05, r * 1.18, 15, r * 0.3, 0, 360); c.closePath(); }, col, o); return;
    case "wig": for (const s of [-1, 1]) draw(c, (c) => cloud(c, cx + s * r * 0.95, cy + r * 0.45, r * 0.42, r * 0.95, 10, r * 0.12, 0, 360, 2 + s), col, o); return;
    case "pigtails": for (const s of [-1, 1]) draw(c, (c) => { ellPath(c, cx + s * r * 1.22, cy + r * 0.25, r * 0.3, r * 0.62, s * 0.4); }, col, o); return;
    case "braids": for (const s of [-1, 1]) for (let i = 0; i < 5; i++) draw(c, (c) => ellPath(c, cx + s * r * 0.9, cy + r * 0.35 + i * r * 0.28, r * 0.17, r * 0.19), col, { lw: 4 }); return;
    case "ponytail": draw(c, (c) => { c.moveTo(cx + r * 0.7, cy - r * 0.7); c.quadraticCurveTo(cx + r * 1.7, cy - r * 0.7, cx + r * 1.45, cy + r * 0.9); c.quadraticCurveTo(cx + r * 1.2, cy - r * 0.1, cx + r * 0.85, cy - r * 0.25); c.closePath(); }, col, o); return;
    case "beehive": draw(c, (c) => ellPath(c, cx, cy - r * 0.9, r * 0.85, r * 1.0), col, o); return;
  }
};
/** Hair parts drawn ON TOP of the head (fringe, cap of hair). */
export const hairFront = (c: Ctx, H: Head, h: Hair) => {
  const { cx, cy, r } = H, col = h.col, o = { soft: sb(H, 1.4), k: 0.8 } as const;
  const cap = (depth: number, fringe: (c: Ctx) => void) => draw(c, (c) => { c.moveTo(cx - r * 1.02, cy - r * depth); c.quadraticCurveTo(cx - r * 1.12, cy - r * 1.2, cx, cy - r * 1.1); c.quadraticCurveTo(cx + r * 1.12, cy - r * 1.2, cx + r * 1.02, cy - r * depth); fringe(c); c.closePath(); }, col, o);
  switch (h.style) {
    case "none": return;
    case "short": return cap(0.25, (c) => { c.quadraticCurveTo(cx + r * 0.6, cy - r * 0.72, cx + r * 0.1, cy - r * 0.6); c.quadraticCurveTo(cx - r * 0.5, cy - r * 0.78, cx - r * 1.02, cy - r * 0.25); });
    case "messy": draw(c, (c) => { c.moveTo(cx - r * 1.04, cy - r * 0.2); spikes(c, cx, cy - r * 0.05, r * 1.0, 9, r * 0.22, 190, 350); c.lineTo(cx + r * 1.04, cy - r * 0.2); c.quadraticCurveTo(cx, cy - r * 0.9, cx - r * 1.04, cy - r * 0.2); c.closePath(); }, col, o); return;
    case "side": return cap(0.3, (c) => { c.quadraticCurveTo(cx + r * 0.3, cy - r * 0.55, cx - r * 0.35, cy - r * 0.85); c.quadraticCurveTo(cx - r * 0.75, cy - r * 0.6, cx - r * 1.02, cy - r * 0.3); });
    case "quiff": draw(c, (c) => { c.moveTo(cx - r * 1.0, cy - r * 0.3); c.quadraticCurveTo(cx - r * 1.0, cy - r * 1.45, cx + r * 0.2, cy - r * 1.4); c.quadraticCurveTo(cx + r * 1.15, cy - r * 1.35, cx + r * 1.0, cy - r * 0.3); c.quadraticCurveTo(cx + r * 0.2, cy - r * 0.95, cx - r * 1.0, cy - r * 0.3); c.closePath(); }, col, o); return;
    case "buzz": fillOnly(c, (c) => { c.moveTo(cx - r * 0.98, cy - r * 0.3); c.quadraticCurveTo(cx, cy - r * 1.45, cx + r * 0.98, cy - r * 0.3); c.quadraticCurveTo(cx, cy - r * 0.85, cx - r * 0.98, cy - r * 0.3); c.closePath(); }, rgba(col, 0.55)); return;
    case "bob": case "long": case "flowing": case "bangs": return cap(0.35, (c) => { c.lineTo(cx + r * 0.86, cy - r * 0.42); c.quadraticCurveTo(cx, cy - r * 0.6, cx - r * 0.86, cy - r * 0.42); c.lineTo(cx - r * 1.02, cy - r * 0.35); });
    case "fringe": return cap(0.3, (c) => { for (let i = 0; i <= 6; i++) c.lineTo(cx + r * 0.9 - (i * r * 1.8) / 6, cy - r * (i % 2 ? 0.48 : 0.6)); });
    case "widow": case "slick": return cap(0.35, (c) => { c.quadraticCurveTo(cx + r * 0.6, cy - r * 0.75, cx, cy - r * (h.style === "widow" ? 0.45 : 0.68)); c.quadraticCurveTo(cx - r * 0.6, cy - r * 0.75, cx - r * 1.02, cy - r * 0.35); });
    case "curly": case "longCurly": draw(c, (c) => { cloud(c, cx, cy - r * 0.62, r * 0.98, r * 0.48, 9, r * 0.17, 180, 360, 4); c.quadraticCurveTo(cx, cy - r * 0.35, cx - r * 0.98, cy - r * 0.62); c.closePath(); }, col, o); return;
    case "afro": return;
    case "wild": return;
    case "spiky": draw(c, (c) => { c.moveTo(cx - r * 1.04, cy - r * 0.15); spikes(c, cx, cy, r * 1.0, 7, r * 0.42, 190, 350); c.lineTo(cx + r * 1.04, cy - r * 0.15); c.quadraticCurveTo(cx, cy - r * 0.75, cx - r * 1.04, cy - r * 0.15); c.closePath(); }, col, o); return;
    case "bun": case "topBun": {
      draw(c, (c) => ellPath(c, cx + (h.style === "bun" ? r * 0.55 : 0), cy - r * (h.style === "bun" ? 0.95 : 1.22), r * 0.36, r * 0.32), col, o);
      return cap(0.4, (c) => { c.quadraticCurveTo(cx + r * 0.2, cy - r * 0.6, cx, cy - r * 0.78); c.quadraticCurveTo(cx - r * 0.2, cy - r * 0.6, cx - r * 1.02, cy - r * 0.4); });
    }
    case "pigtails": case "braids": case "ponytail": return cap(0.35, (c) => { c.quadraticCurveTo(cx + r * 0.4, cy - r * 0.55, cx, cy - r * 0.72); c.quadraticCurveTo(cx - r * 0.4, cy - r * 0.55, cx - r * 1.02, cy - r * 0.35); });
    case "beehive": return cap(0.4, (c) => { c.quadraticCurveTo(cx, cy - r * 0.62, cx - r * 1.02, cy - r * 0.4); });
    case "tonsure": for (const s of [-1, 1]) draw(c, (c) => { c.moveTo(cx + s * r * 0.55, cy - r * 0.82); c.quadraticCurveTo(cx + s * r * 1.25, cy - r * 0.75, cx + s * r * 1.04, cy + r * 0.05); c.quadraticCurveTo(cx + s * r * 0.86, cy - r * 0.4, cx + s * r * 0.55, cy - r * 0.82); c.closePath(); }, col, o);
      draw(c, (c) => { c.moveTo(cx - r * 0.62, cy - r * 0.78); c.quadraticCurveTo(cx, cy - r * 0.96, cx + r * 0.62, cy - r * 0.78); c.quadraticCurveTo(cx, cy - r * 0.62, cx - r * 0.62, cy - r * 0.78); c.closePath(); }, col, o); return;
    case "sideTufts": for (const s of [-1, 1]) draw(c, (c) => cloud(c, cx + s * r * 1.0, cy - r * 0.2, r * 0.22, r * 0.36, 6, r * 0.1, 0, 360, 9 + s), col, o); return;
    case "mohawk": draw(c, (c) => { c.moveTo(cx - r * 0.2, cy - r * 0.95); spikes(c, cx, cy + r * 0.1, r * 1.05, 5, r * 0.5, 230, 310); c.lineTo(cx + r * 0.2, cy - r * 0.95); c.closePath(); }, col, o); return;
    case "wig": return cap(0.3, (c) => { cloud(c, cx, cy - r * 0.55, r * 1.0, r * 0.3, 8, -r * 0.1, 0, 180, 4); });
    case "topknot": draw(c, (c) => { c.moveTo(cx - r * 0.98, cy - r * 0.3); c.quadraticCurveTo(cx, cy - r * 1.45, cx + r * 0.98, cy - r * 0.3); c.quadraticCurveTo(cx, cy - r * 0.75, cx - r * 0.98, cy - r * 0.3); c.closePath(); }, col, o);
      draw(c, (c) => { ellPath(c, cx, cy - r * 1.2, r * 0.24, r * 0.16); }, col, o); draw(c, (c) => ellPath(c, cx, cy - r * 1.35, r * 0.13, r * 0.2), col, o); return;
  }
};

// ================================================================ BEARDS
export type BeardStyle = "none" | "moustache" | "handlebar" | "pencil" | "full" | "long" | "goatee" | "chin" | "stubble" | "pharaoh" | "fu" | "walrus" | "curly" | "viking" | "chinstrap";
export type Beard = { style: BeardStyle; col: string };
/** Beard (under the mouth). Returns a mouth y-shift so the mouth sits inside big beards. */
export const drawBeard = (c: Ctx, H: Head, b: Beard) => {
  const { cx, cy, r } = H, col = b.col, o = { soft: sb(H, 1.4), k: 0.7 } as const;
  switch (b.style) {
    case "full": draw(c, (c) => { c.moveTo(cx - r * 0.98, cy + r * 0.05); c.quadraticCurveTo(cx - r * 0.95, cy + r * 1.25, cx, cy + r * 1.28); c.quadraticCurveTo(cx + r * 0.95, cy + r * 1.25, cx + r * 0.98, cy + r * 0.05); c.quadraticCurveTo(cx, cy + r * 0.35, cx - r * 0.98, cy + r * 0.05); c.closePath(); }, col, o); return;
    case "viking": case "curly": draw(c, (c) => { c.moveTo(cx - r * 1.0, cy + r * 0.0); cloud(c, cx, cy + r * 0.55, r * 1.0, r * 0.95, 12, r * 0.14, 180, 0, 6); c.quadraticCurveTo(cx, cy + r * 0.32, cx - r * 1.0, cy); c.closePath(); }, col, o);
      if (b.style === "viking") for (const s of [-1, 1]) draw(c, (c) => { c.moveTo(cx + s * r * 0.25, cy + r * 1.3); c.lineTo(cx + s * r * 0.45, cy + r * 1.85); c.lineTo(cx + s * r * 0.08, cy + r * 1.4); c.closePath(); }, col, o);
      return;
    case "long": draw(c, (c) => { c.moveTo(cx - r * 0.85, cy + r * 0.1); c.quadraticCurveTo(cx - r * 0.8, cy + r * 1.6, cx, cy + r * 2.25); c.quadraticCurveTo(cx + r * 0.8, cy + r * 1.6, cx + r * 0.85, cy + r * 0.1); c.quadraticCurveTo(cx, cy + r * 0.38, cx - r * 0.85, cy + r * 0.1); c.closePath(); }, col, o);
      for (let i = -2; i <= 2; i++) line(c, [[cx + i * r * 0.2, cy + r * 0.8], [cx + i * r * 0.12, cy + r * 1.7]], 3, shade(col, 0.78)); return;
    case "goatee": draw(c, (c) => { c.moveTo(cx - r * 0.22, cy + r * 0.78); c.quadraticCurveTo(cx, cy + r * 1.35, cx + r * 0.22, cy + r * 0.78); c.closePath(); }, col, o); return;
    case "chin": case "chinstrap": draw(c, (c) => { c.moveTo(cx - r * 0.98, cy + r * 0.05); c.quadraticCurveTo(cx - r * 0.85, cy + r * 1.25, cx, cy + r * 1.32); c.quadraticCurveTo(cx + r * 0.85, cy + r * 1.25, cx + r * 0.98, cy + r * 0.05); c.quadraticCurveTo(cx + r * 0.8, cy + r * 0.95, cx, cy + r * 0.92); c.quadraticCurveTo(cx - r * 0.8, cy + r * 0.95, cx - r * 0.98, cy + r * 0.05); c.closePath(); }, col, o); return;
    case "pharaoh": draw(c, (c) => rrectPath(c, cx - r * 0.13, cy + r * 0.82, r * 0.26, r * 0.6, r * 0.08), col, { lw: 4 });
      for (let i = 1; i < 4; i++) line(c, [[cx - r * 0.12, cy + r * (0.82 + i * 0.15)], [cx + r * 0.12, cy + r * (0.82 + i * 0.15)]], 3, shade(col, 0.6)); return;
    case "stubble": for (let i = 0; i < 36; i++) { const a = rad(20 + rnd(i, 2) * 140), rr = r * (0.62 + rnd(i, 5) * 0.32); dot(c, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.98 + r * 0.05, 2.4, rgba(col, 0.75)); } return;
  }
};
/** Moustache drawn OVER the mouth. */
export const drawMoustache = (c: Ctx, H: Head, b: Beard) => {
  const { cx, cy, r } = H, col = b.col;
  const my = faceLayout(H).m[1] - r * 0.08;
  const o = { soft: sb(H, 1.4), k: 0.6 } as const;
  switch (b.style) {
    case "moustache": case "full": case "long": case "viking": case "curly":
      draw(c, (c) => { c.moveTo(cx, my - r * 0.06); c.quadraticCurveTo(cx - r * 0.3, my - r * 0.2, cx - r * 0.5, my + r * 0.08); c.quadraticCurveTo(cx - r * 0.25, my + r * 0.02, cx, my + r * 0.06); c.quadraticCurveTo(cx + r * 0.25, my + r * 0.02, cx + r * 0.5, my + r * 0.08); c.quadraticCurveTo(cx + r * 0.3, my - r * 0.2, cx, my - r * 0.06); c.closePath(); }, col, o); return;
    case "walrus": draw(c, (c) => { c.moveTo(cx, my - r * 0.1); c.quadraticCurveTo(cx - r * 0.5, my - r * 0.2, cx - r * 0.55, my + r * 0.3); c.quadraticCurveTo(cx - r * 0.2, my + r * 0.12, cx, my + r * 0.12); c.quadraticCurveTo(cx + r * 0.2, my + r * 0.12, cx + r * 0.55, my + r * 0.3); c.quadraticCurveTo(cx + r * 0.5, my - r * 0.2, cx, my - r * 0.1); c.closePath(); }, col, o); return;
    case "handlebar": draw(c, (c) => { c.moveTo(cx, my - r * 0.04); c.quadraticCurveTo(cx - r * 0.35, my - r * 0.18, cx - r * 0.55, my); c.quadraticCurveTo(cx - r * 0.72, my - r * 0.1, cx - r * 0.66, my - r * 0.28); c.quadraticCurveTo(cx - r * 0.6, my + r * 0.12, cx, my + r * 0.06); c.quadraticCurveTo(cx + r * 0.6, my + r * 0.12, cx + r * 0.66, my - r * 0.28); c.quadraticCurveTo(cx + r * 0.72, my - r * 0.1, cx + r * 0.55, my); c.quadraticCurveTo(cx + r * 0.35, my - r * 0.18, cx, my - r * 0.04); c.closePath(); }, col, o); return;
    case "pencil": line(c, [[cx - r * 0.3, my + r * 0.02], [cx - r * 0.04, my - r * 0.04]], 5, col); line(c, [[cx + r * 0.3, my + r * 0.02], [cx + r * 0.04, my - r * 0.04]], 5, col); return;
    case "fu": for (const s of [-1, 1]) { line(c, [[cx, my - r * 0.04], [cx + s * r * 0.3, my], [cx + s * r * 0.42, my + r * 0.4], [cx + s * r * 0.36, my + r * 0.75]], 7, col, true); } return;
  }
};
export const beardHidesMouth = (b?: Beard) => !!b && ["walrus"].includes(b.style);

// ================================================================ EYEWEAR
export type Eyewear = "none" | "round" | "square" | "shades" | "aviator" | "monocle" | "patch" | "goggles" | "3d" | "star" | "halfmoon" | "visor" | "mask";
export const drawEyewear = (c: Ctx, H: Head, e: Eyewear, col = INK) => {
  const L = faceLayout(H), u = L.u, [l, r] = [L.eL, L.eR];
  switch (e) {
    case "none": return;
    case "round": case "halfmoon":
      for (const p of [l, r]) draw(c, (c) => (e === "round" ? c.arc(p[0], p[1], 22 * u, 0, Math.PI * 2) : (c.moveTo(p[0] - 22 * u, p[1]), c.arc(p[0], p[1], 22 * u, 0, Math.PI))), rgba("#ffffff", 0.25), { lw: 5 * u, ink: col });
      line(c, [[l[0] + 22 * u, l[1]], [r[0] - 22 * u, r[1]]], 5 * u, col); return;
    case "square": for (const p of [l, r]) draw(c, (c) => rrectPath(c, p[0] - 24 * u, p[1] - 18 * u, 48 * u, 36 * u, 8 * u), rgba("#ffffff", 0.2), { lw: 5 * u, ink: col });
      line(c, [[l[0] + 24 * u, l[1]], [r[0] - 24 * u, r[1]]], 5 * u, col); return;
    case "shades": draw(c, (c) => { c.moveTo(l[0] - 34 * u, l[1] - 16 * u); c.lineTo(r[0] + 34 * u, r[1] - 16 * u); c.lineTo(r[0] + 28 * u, r[1] + 10 * u); c.quadraticCurveTo(r[0], r[1] + 22 * u, r[0] - 26 * u, r[1] + 4 * u); c.lineTo(l[0] + 26 * u, l[1] + 4 * u); c.quadraticCurveTo(l[0], l[1] + 22 * u, l[0] - 28 * u, l[1] + 10 * u); c.closePath(); }, col === INK ? "#15141a" : col, { lw: 4 * u });
      line(c, [[l[0] - 18 * u, l[1] - 8 * u], [l[0] - 6 * u, l[1] - 8 * u]], 4 * u, "#ffffff"); line(c, [[r[0] - 18 * u, r[1] - 8 * u], [r[0] - 6 * u, r[1] - 8 * u]], 4 * u, "#ffffff"); return;
    case "aviator": for (const p of [l, r]) draw(c, (c) => { c.moveTo(p[0] - 26 * u, p[1] - 14 * u); c.lineTo(p[0] + 26 * u, p[1] - 14 * u); c.quadraticCurveTo(p[0] + 26 * u, p[1] + 26 * u, p[0], p[1] + 22 * u); c.quadraticCurveTo(p[0] - 28 * u, p[1] + 20 * u, p[0] - 26 * u, p[1] - 14 * u); c.closePath(); }, "#3a3f52", { lw: 4 * u, ink: "#c9a44a" });
      line(c, [[l[0] + 26 * u, l[1] - 12 * u], [r[0] - 26 * u, r[1] - 12 * u]], 4 * u, "#c9a44a"); return;
    case "monocle": draw(c, (c) => c.arc(r[0], r[1], 24 * u, 0, Math.PI * 2), rgba("#ffffff", 0.25), { lw: 5 * u, ink: "#c9a44a" }); line(c, [[r[0] + 18 * u, r[1] + 18 * u], [r[0] + 30 * u, r[1] + 90 * u]], 2.5 * u, "#c9a44a"); return;
    case "patch": line(c, [[H.cx - H.r * 0.98, H.cy - H.r * 0.45], [H.cx + H.r * 0.98, H.cy - H.r * 0.1]], 5 * u); draw(c, (c) => ellPath(c, r[0], r[1] + 2 * u, 22 * u, 19 * u), INK, { lw: 0 }); return;
    case "goggles": for (const p of [l, r]) draw(c, (c) => c.arc(p[0], p[1], 24 * u, 0, Math.PI * 2), rgba("#bfe6ff", 0.55), { lw: 8 * u, ink: col === INK ? "#5a4a3a" : col });
      line(c, [[H.cx - H.r, l[1]], [l[0] - 24 * u, l[1]]], 8 * u, col === INK ? "#5a4a3a" : col); line(c, [[r[0] + 24 * u, r[1]], [H.cx + H.r, r[1]]], 8 * u, col === INK ? "#5a4a3a" : col); return;
    case "3d": draw(c, (c) => c.rect(l[0] - 26 * u, l[1] - 16 * u, 52 * u, 32 * u), rgba("#e8394f", 0.6), { lw: 4 * u }); draw(c, (c) => c.rect(r[0] - 26 * u, r[1] - 16 * u, 52 * u, 32 * u), rgba("#3cc4f0", 0.6), { lw: 4 * u }); return;
    case "star": for (const p of [l, r]) draw(c, (c) => starPath(c, p[0], p[1], 30 * u, 0.5), rgba("#ff6fb5", 0.75), { lw: 4 * u }); return;
    case "visor": draw(c, (c) => rrectPath(c, l[0] - 36 * u, l[1] - 18 * u, r[0] - l[0] + 72 * u, 36 * u, 18 * u), rgba(col === INK ? "#4ad0ff" : col, 0.65), { lw: 5 * u }); return;
    case "mask": draw(c, (c) => { c.moveTo(l[0] - 40 * u, l[1] - 12 * u); c.quadraticCurveTo(H.cx, l[1] - 26 * u, r[0] + 40 * u, r[1] - 12 * u); c.quadraticCurveTo(r[0] + 34 * u, r[1] + 24 * u, H.cx, r[1] + 12 * u); c.quadraticCurveTo(l[0] - 34 * u, l[1] + 24 * u, l[0] - 40 * u, l[1] - 12 * u); c.closePath(); c.moveTo(l[0] + 14 * u, l[1]); c.ellipse(l[0], l[1] + 2 * u, 14 * u, 10 * u, 0, 0, Math.PI * 2); c.moveTo(r[0] + 14 * u, r[1]); c.ellipse(r[0], r[1] + 2 * u, 14 * u, 10 * u, 0, 0, Math.PI * 2); }, col === INK ? "#1d1b21" : col, { lw: 4 * u, evenodd: true }); return;
  }
};

// ================================================================ MASKS (cover the face after it is drawn)
export type Mask = "none" | "ninja" | "bandana" | "beak" | "bandage" | "surgical" | "scuba" | "skull";
export const drawMask = (c: Ctx, H: Head, m: Mask, col = INK, col2?: string) => {
  const { cx, cy, r } = H, L = faceLayout(H), u = L.u;
  switch (m) {
    case "none": return;
    case "ninja": // full hood with an eye slit
      draw(c, (c) => { ellPath(c, cx, cy, H.rx + 4, H.ry + 4); c.moveTo(cx - r * 0.82, cy - r * 0.24); c.quadraticCurveTo(cx, cy - r * 0.36, cx + r * 0.82, cy - r * 0.24); c.lineTo(cx + r * 0.78, cy + r * 0.16); c.quadraticCurveTo(cx, cy + r * 0.1, cx - r * 0.78, cy + r * 0.16); c.closePath(); }, col, { evenodd: true, soft: sb(H), k: 0.6 });
      draw(c, (c) => { c.moveTo(cx + r * 0.8, cy - r * 0.55); c.quadraticCurveTo(cx + r * 1.5, cy - r * 0.9, cx + r * 1.65, cy - r * 0.5); c.quadraticCurveTo(cx + r * 1.4, cy - r * 0.6, cx + r * 0.95, cy - r * 0.3); c.closePath(); }, col, {});
      return;
    case "bandana": draw(c, (c) => { c.moveTo(cx - H.rx * 1.0, cy + r * 0.12); c.quadraticCurveTo(cx, cy + r * 0.02, cx + H.rx * 1.0, cy + r * 0.12); c.quadraticCurveTo(cx + r * 0.7, cy + r * 0.9, cx, cy + r * 1.25); c.quadraticCurveTo(cx - r * 0.7, cy + r * 0.9, cx - H.rx * 1.0, cy + r * 0.12); c.closePath(); }, col, { soft: sb(H), k: 0.6 });
      for (let i = 0; i < 6; i++) dot(c, cx - r * 0.5 + (i % 3) * r * 0.5, cy + r * (0.4 + Math.floor(i / 3) * 0.32), 5, col2 ?? WHITE); return;
    case "beak": draw(c, (c) => { c.moveTo(cx - r * 0.42, cy + r * 0.12); c.quadraticCurveTo(cx - r * 0.1, cy + r * 1.6, cx + r * 0.1, cy + r * 2.15); c.quadraticCurveTo(cx + r * 0.32, cy + r * 1.2, cx + r * 0.42, cy + r * 0.12); c.quadraticCurveTo(cx, cy - r * 0.05, cx - r * 0.42, cy + r * 0.12); c.closePath(); }, col2 ?? "#d9c9a3", { soft: sb(H, 2), k: 0.6 });
      line(c, [[cx - r * 0.2, cy + r * 0.5], [cx + r * 0.22, cy + r * 0.5]], 3, shade(col2 ?? "#d9c9a3", 0.6));
      // glass goggles: light lenses so the expression's eyes can be drawn inside them afterwards
      for (const p of [L.eL, L.eR]) draw(c, (c) => c.arc(p[0], p[1], 22 * u, 0, Math.PI * 2), "#e4e8ec", { lw: 6 * u, ink: "#6b5a3a" });
      return;
    case "bandage":
      clipTo(c, headPath(H), () => {
        for (let i = 0; i < 9; i++) { const y = cy - r * 1.1 + i * r * 0.27; if (Math.abs(y - L.eL[1]) < r * 0.13) continue; draw(c, (c) => polyPath(c, [[cx - r * 1.2, y - r * 0.08 + i * 2], [cx + r * 1.2, y - r * 0.12 - i], [cx + r * 1.2, y + r * 0.1], [cx - r * 1.2, y + r * 0.14]]), i % 2 ? "#efe7d2" : "#e3d8bc", { lw: 3 }); }
      });
      return;
    case "surgical": draw(c, (c) => rrectPath(c, cx - r * 0.6, cy + r * 0.12, r * 1.2, r * 0.62, r * 0.18), col === INK ? "#9fd7e8" : col, { lw: 4 });
      for (const s of [-1, 1]) line(c, [[cx + s * r * 0.6, cy + r * 0.2], [cx + s * r * 0.98, cy - r * 0.05]], 3); return;
    case "scuba": draw(c, (c) => rrectPath(c, cx - r * 0.8, cy - r * 0.42, r * 1.6, r * 0.72, r * 0.3), rgba("#9fe0ff", 0.45), { lw: 8, ink: col === INK ? "#ffcc00" : col }); return;
    case "skull": return;
  }
};
