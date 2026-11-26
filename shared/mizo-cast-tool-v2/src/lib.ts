// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Low-level drawing helpers for the cast library.
// Works on any Canvas2D context (browser canvas, OffscreenCanvas, @napi-rs/canvas).
export type Ctx = any;
export type P = [number, number];

export const INK = "#1d1b21";
export const LW = 7; // standard outline width on the 600x1000 card
export const LIMB = 8.5; // stick arm / leg width
export const WHITE = "#ffffff";
export const MOUTH_IN = "#4a1620";
export const TONGUE = "#e8707a";
export const BLUSH = "#f4a3ad";

// ---------- colour ----------
const hex = (c: string): [number, number, number] => {
  let h = c.replace("#", "");
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export const shade = (c: string, k: number) => {
  const [r, g, b] = hex(c);
  return toHex(r * k, g * k, b * k);
};
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};
export const lighten = (c: string, t: number) => mix(c, "#ffffff", t);
export const rgba = (c: string, a: number) => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a})`;
};
export const luma = (c: string) => {
  const [r, g, b] = hex(c);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

// ---------- deterministic noise ----------
export const rnd = (seed: number, k: number) => {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const rad = (d: number) => (d * Math.PI) / 180;

// ---------- path building ----------
/** Smooth closed curve through points (Catmull-Rom -> Bezier). */
export const smoothClosed = (c: Ctx, pts: P[], t = 1) => {
  const n = pts.length;
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    c.bezierCurveTo(
      p1[0] + ((p2[0] - p0[0]) / 6) * t, p1[1] + ((p2[1] - p0[1]) / 6) * t,
      p2[0] - ((p3[0] - p1[0]) / 6) * t, p2[1] - ((p3[1] - p1[1]) / 6) * t,
      p2[0], p2[1],
    );
  }
  c.closePath();
};
/** Smooth open curve through points. */
export const smoothOpen = (c: Ctx, pts: P[], t = 1) => {
  const n = pts.length;
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    c.bezierCurveTo(
      p1[0] + ((p2[0] - p0[0]) / 6) * t, p1[1] + ((p2[1] - p0[1]) / 6) * t,
      p2[0] - ((p3[0] - p1[0]) / 6) * t, p2[1] - ((p3[1] - p1[1]) / 6) * t,
      p2[0], p2[1],
    );
  }
};
export const polyPath = (c: Ctx, pts: P[], close = true) => {
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  if (close) c.closePath();
};
export const rrectPath = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
export const ellPath = (c: Ctx, cx: number, cy: number, rx: number, ry: number, rot = 0) => {
  c.moveTo(cx + rx * Math.cos(rot), cy + rx * Math.sin(rot));
  c.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2);
};

// ---------- fills ----------
/** Soft cartoon shading: lit upper-left, darker lower-right rim (like the reference cast sheets). */
export const softFill = (c: Ctx, col: string, x0: number, y0: number, x1: number, y1: number, k = 1) => {
  const w = x1 - x0, h = y1 - y0;
  const cx = x0 + w * 0.38, cy = y0 + h * 0.3;
  const R = Math.max(w, h) * 0.85;
  const g = c.createRadialGradient(cx, cy, R * 0.08, cx, cy, R);
  g.addColorStop(0, lighten(col, 0.1 * k));
  g.addColorStop(0.55, col);
  g.addColorStop(1, shade(col, 1 - 0.24 * k));
  return g;
};
export const vFill = (c: Ctx, col: string, y0: number, y1: number, k = 1) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, lighten(col, 0.08 * k));
  g.addColorStop(1, shade(col, 1 - 0.18 * k));
  return g;
};

export type Box = [number, number, number, number];
/** Build a path, fill it (flat colour or soft shaded), stroke with ink. */
export const draw = (
  c: Ctx, build: (c: Ctx) => void, fill: string | null, opts: { lw?: number; ink?: string; soft?: Box | null; k?: number; evenodd?: boolean; alpha?: number } = {},
) => {
  const lw = opts.lw ?? LW;
  c.save();
  if (opts.alpha !== undefined) c.globalAlpha = opts.alpha;
  c.beginPath();
  build(c);
  if (fill) {
    c.fillStyle = opts.soft ? softFill(c, fill, ...opts.soft, opts.k ?? 1) : fill;
    opts.evenodd ? c.fill("evenodd") : c.fill();
  }
  if (lw > 0) {
    c.lineWidth = lw;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.strokeStyle = opts.ink ?? INK;
    c.stroke();
  }
  c.restore();
};
export const fillOnly = (c: Ctx, build: (c: Ctx) => void, fill: any, alpha = 1) => {
  c.save();
  c.globalAlpha = alpha;
  c.beginPath();
  build(c);
  c.fillStyle = fill;
  c.fill();
  c.restore();
};
export const line = (c: Ctx, pts: P[], w = LIMB, col = INK, smooth = false) => {
  c.save();
  c.beginPath();
  smooth && pts.length > 2 ? smoothOpen(c, pts) : polyPath(c, pts, false);
  c.lineWidth = w;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = col;
  c.stroke();
  c.restore();
};
export const dot = (c: Ctx, x: number, y: number, r: number, col = INK) => {
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = col;
  c.fill();
  c.restore();
};
/** Clip to a path for the duration of fn. */
export const clipTo = (c: Ctx, build: (c: Ctx) => void, fn: () => void) => {
  c.save();
  c.beginPath();
  build(c);
  c.clip();
  fn();
  c.restore();
};
export const text = (c: Ctx, s: string, x: number, y: number, size: number, col = INK, weight = "800", align = "center", font = "Montserrat") => {
  c.save();
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = col;
  c.fillText(s, x, y);
  c.restore();
};
/** 5-point star path. */
export const starPath = (c: Ctx, cx: number, cy: number, r: number, inner = 0.45, n = 5, rot = -90) => {
  for (let i = 0; i < n * 2; i++) {
    const a = rad(rot + (i * 180) / n), rr = i % 2 ? r * inner : r;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.closePath();
};
export const heartPath = (c: Ctx, cx: number, cy: number, s: number) => {
  c.moveTo(cx, cy + s * 0.9);
  c.bezierCurveTo(cx - s * 1.4, cy + s * 0.1, cx - s * 0.9, cy - s * 1.0, cx, cy - s * 0.35);
  c.bezierCurveTo(cx + s * 0.9, cy - s * 1.0, cx + s * 1.4, cy + s * 0.1, cx, cy + s * 0.9);
  c.closePath();
};
