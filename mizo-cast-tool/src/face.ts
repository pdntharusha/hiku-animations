// Faces: eyes, brows, mouths and the named expression library.
import {
  Ctx, P, INK, WHITE, MOUTH_IN, TONGUE, BLUSH, draw, dot, line, fillOnly, clipTo, ellPath, heartPath, starPath, mix, rgba, rad, smoothOpen,
} from "./lib";

export type Head = { cx: number; cy: number; r: number; rx: number; ry: number };

export type Eye =
  | "dot" | "small" | "big" | "wide" | "closed" | "closedDown" | "line" | "squeeze" | "heart" | "star" | "spiral" | "x"
  | "half" | "sleepy" | "side" | "up" | "angry" | "shine" | "tearful" | "slit" | "none";
export type Brow = "none" | "neutral" | "raised" | "angry" | "sad" | "flat" | "worried" | "furious";
export type Mouth =
  | "smile" | "small" | "flat" | "frown" | "grin" | "bigGrin" | "laugh" | "o" | "smallO" | "scream" | "wavy" | "clench"
  | "smirk" | "tongue" | "kiss" | "evil" | "chatter" | "sadOpen" | "cat" | "teethSmile" | "shark" | "none" | "talk";
export type Fx =
  | "question" | "exclaim" | "sparkle" | "zzz" | "notes" | "hearts" | "sweat" | "sweat2" | "steam" | "vein" | "stars"
  | "shiver" | "bulb" | "tears" | "flies" | "gloom" | "shine" | "blushLines" | "anger";

export type Expr = {
  eyes: Eye | [Eye, Eye];
  brows?: Brow | [Brow, Brow];
  mouth: Mouth;
  tint?: string; // face tint colour
  tintK?: number;
  blush?: number;
  fx?: Fx[];
  look?: P; // pupil offset (-1..1)
  mouthX?: number; // mouth horizontal shift (-1..1)
};

// ---------------------------------------------------------------- expression library
export const EXPRESSIONS: Record<string, Expr> = {
  neutral: { eyes: "dot", brows: "none", mouth: "small" },
  happy: { eyes: "dot", brows: "neutral", mouth: "smile" },
  grin: { eyes: "dot", brows: "raised", mouth: "grin" },
  bigGrin: { eyes: "big", brows: "raised", mouth: "bigGrin" },
  laugh: { eyes: "closed", brows: "raised", mouth: "laugh", blush: 0.6 },
  joy: { eyes: "closed", brows: "none", mouth: "teethSmile", blush: 0.8, fx: ["sparkle"] },
  smug: { eyes: "half", brows: ["neutral", "raised"], mouth: "smirk" },
  wink: { eyes: ["closed", "dot"], brows: ["neutral", "raised"], mouth: "tongue" },
  love: { eyes: "heart", brows: "none", mouth: "smile", blush: 1, fx: ["hearts"] },
  starstruck: { eyes: "star", brows: "raised", mouth: "bigGrin", fx: ["sparkle"] },
  surprised: { eyes: "wide", brows: "raised", mouth: "smallO" },
  shocked: { eyes: "wide", brows: "raised", mouth: "scream", fx: ["exclaim", "sweat"] },
  scared: { eyes: "wide", brows: "worried", mouth: "chatter", tint: "#bcd3ff", tintK: 0.35, fx: ["sweat2", "shiver"] },
  sad: { eyes: "dot", brows: "sad", mouth: "frown", fx: ["gloom"] },
  crying: { eyes: "closedDown", brows: "sad", mouth: "sadOpen", fx: ["tears"] },
  angry: { eyes: "angry", brows: "angry", mouth: "frown", tint: "#ff8a7a", tintK: 0.25, fx: ["vein"] },
  furious: { eyes: "angry", brows: "furious", mouth: "clench", tint: "#ef4a3c", tintK: 0.85, fx: ["steam", "anger"] },
  strain: { eyes: "squeeze", brows: "furious", mouth: "clench", tint: "#ef5a48", tintK: 0.6, fx: ["sweat"] },
  disgusted: { eyes: ["half", "squeeze"], brows: ["raised", "angry"], mouth: "wavy", tint: "#cfe6a0", tintK: 0.35, fx: ["flies"] },
  confused: { eyes: ["dot", "small"], brows: ["raised", "flat"], mouth: "wavy", fx: ["question"] },
  thinking: { eyes: "up", brows: ["raised", "flat"], mouth: "smallO", mouthX: 0.35, fx: ["bulb"] },
  sleepy: { eyes: "line", brows: "none", mouth: "smallO", fx: ["zzz"] },
  sick: { eyes: "sleepy", brows: "worried", mouth: "wavy", tint: "#9fdc7a", tintK: 0.8, fx: ["sweat"] },
  cold: { eyes: "squeeze", brows: "worried", mouth: "chatter", tint: "#a9cdf5", tintK: 0.7, fx: ["shiver"] },
  embarrassed: { eyes: "side", brows: "worried", mouth: "wavy", blush: 1.2, fx: ["sweat", "blushLines"] },
  bored: { eyes: "half", brows: "flat", mouth: "flat" },
  evil: { eyes: "slit", brows: "furious", mouth: "evil", fx: ["gloom"] },
  dizzy: { eyes: "spiral", brows: "none", mouth: "wavy", fx: ["stars"] },
  suspicious: { eyes: "half", brows: ["angry", "flat"], mouth: "flat", look: [0.8, 0], mouthX: -0.3 },
  kissy: { eyes: "closed", brows: "raised", mouth: "kiss", blush: 1, fx: ["hearts"] },
  determined: { eyes: "angry", brows: "angry", mouth: "teethSmile" },
  proud: { eyes: "closed", brows: "raised", mouth: "smirk", fx: ["shine"] },
  ko: { eyes: "x", brows: "none", mouth: "tongue", fx: ["stars"] },
  talking: { eyes: "dot", brows: "neutral", mouth: "talk" },
};
export const EXPR_NAMES = Object.keys(EXPRESSIONS);

// ---------------------------------------------------------------- eyes
const eye = (c: Ctx, k: Eye, x: number, y: number, r: number, side: number, look: P) => {
  const u = r / 100; // unit relative to a 100-px head radius
  const lx = look[0] * 4 * u, ly = look[1] * 4 * u;
  switch (k) {
    case "none": return;
    case "dot": dot(c, x + lx, y + ly, 0, INK); ell(c, x + lx, y + ly, 8.5 * u, 12.5 * u); return;
    case "small": ell(c, x + lx, y + ly, 6 * u, 8 * u); return;
    case "big": ell(c, x + lx, y + ly, 11 * u, 15 * u); dot(c, x + lx - 3.5 * u, y + ly - 5 * u, 3.2 * u, WHITE); return;
    case "shine": ell(c, x + lx, y + ly, 10 * u, 14 * u); dot(c, x + lx - 3 * u, y + ly - 5 * u, 3.6 * u, WHITE); dot(c, x + lx + 3 * u, y + ly + 5 * u, 1.6 * u, WHITE); return;
    case "wide":
      draw(c, (c) => ellPath(c, x, y, 17 * u, 19 * u), WHITE, { lw: 4.5 * u });
      ell(c, x + lx * 1.6, y + ly * 1.6, 5.5 * u, 6.5 * u);
      return;
    case "up":
      draw(c, (c) => ellPath(c, x, y, 14 * u, 16 * u), WHITE, { lw: 4.5 * u });
      ell(c, x + side * 2 * u + 3 * u, y - 7 * u, 6 * u, 7 * u);
      return;
    case "side":
      ell(c, x + 7 * u * (look[0] || -1), y + 2 * u, 7.5 * u, 11 * u);
      return;
    case "closed": arc(c, x, y + 4 * u, 12 * u, 200, 340, 5.5 * u); return; // ^ ^
    case "closedDown": arc(c, x, y - 6 * u, 12 * u, 20, 160, 5.5 * u); return; // u u
    case "line": line(c, [[x - 12 * u, y + 2 * u], [x + 12 * u, y + 2 * u]], 5.5 * u); return;
    case "squeeze": {
      const s = side; // > <
      line(c, [[x - 11 * u * s, y - 10 * u], [x + 9 * u * s, y], [x - 11 * u * s, y + 10 * u]], 5.5 * u);
      return;
    }
    case "heart": fillOnly(c, (c) => heartPath(c, x, y, 13 * u), "#e8394f"); outline(c, (c) => heartPath(c, x, y, 13 * u), 3.5 * u); return;
    case "star": fillOnly(c, (c) => starPath(c, x, y, 17 * u, 0.45), "#ffd23f"); outline(c, (c) => starPath(c, x, y, 17 * u, 0.45), 3.5 * u); return;
    case "spiral": {
      c.save(); c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * Math.PI * 5 * side, rr = (i / 60) * 15 * u;
        const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.lineWidth = 3.8 * u; c.strokeStyle = INK; c.lineCap = "round"; c.stroke(); c.restore();
      return;
    }
    case "x":
      line(c, [[x - 10 * u, y - 10 * u], [x + 10 * u, y + 10 * u]], 5.5 * u);
      line(c, [[x + 10 * u, y - 10 * u], [x - 10 * u, y + 10 * u]], 5.5 * u);
      return;
    case "half": // dot with a flat lid on top
      clipTo(c, (c) => c.rect(x - 20 * u, y - 2 * u, 40 * u, 30 * u), () => ell(c, x + lx, y + ly + 2 * u, 9 * u, 12 * u));
      line(c, [[x - 13 * u, y - 2 * u], [x + 13 * u, y - 2 * u]], 5 * u);
      return;
    case "sleepy":
      clipTo(c, (c) => c.rect(x - 20 * u, y + 3 * u, 40 * u, 30 * u), () => ell(c, x, y + 4 * u, 9 * u, 11 * u));
      arc(c, x, y + 9 * u, 12 * u, 200, 340, 4.5 * u);
      return;
    case "angry": // dot cut by a diagonal lid
      clipTo(c, (c) => { c.moveTo(x - 20 * u, y - 4 * u + side * 8 * u); c.lineTo(x + 20 * u, y - 4 * u - side * 8 * u); c.lineTo(x + 20 * u, y + 30 * u); c.lineTo(x - 20 * u, y + 30 * u); c.closePath(); },
        () => ell(c, x + lx, y + ly + 2 * u, 9.5 * u, 12.5 * u));
      return;
    case "slit":
      c.save(); c.beginPath(); c.moveTo(x - 14 * u, y - side * 4 * u); c.quadraticCurveTo(x, y + 9 * u, x + 14 * u, y + side * 4 * u);
      c.quadraticCurveTo(x, y + 2 * u, x - 14 * u, y - side * 4 * u); c.fillStyle = INK; c.fill(); c.lineWidth = 3 * u; c.strokeStyle = INK; c.stroke(); c.restore();
      return;
    case "tearful":
      ell(c, x + lx, y + ly, 10 * u, 13 * u); dot(c, x - 3 * u, y - 5 * u, 3.6 * u, WHITE); dot(c, x + 3 * u, y + 4 * u, 2.2 * u, WHITE);
      fillOnly(c, (c) => ellPath(c, x, y + 13 * u, 11 * u, 3.5 * u), rgba("#7fc4ff", 0.9));
      return;
  }
};
const ell = (c: Ctx, x: number, y: number, rx: number, ry: number) => fillOnly(c, (c) => ellPath(c, x, y, rx, ry), INK);
const outline = (c: Ctx, b: (c: Ctx) => void, w: number) => { c.save(); c.beginPath(); b(c); c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); c.restore(); };
const arc = (c: Ctx, x: number, y: number, r: number, a0: number, a1: number, w: number) => {
  c.save(); c.beginPath(); c.arc(x, y, r, rad(a0), rad(a1)); c.lineWidth = w; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); c.restore();
};

// ---------------------------------------------------------------- brows
const brow = (c: Ctx, k: Brow, x: number, y: number, u: number, side: number) => {
  const w = 5.5 * u, by = y - 26 * u;
  const L = (a: P, b: P, m?: P) => (m ? curveLine(c, [a, m, b], w) : line(c, [a, b], w));
  // side = -1 for the viewer's left eye, +1 for the right; "in" is towards the nose.
  const inX = x - side * 13 * u, outX = x + side * 13 * u;
  switch (k) {
    case "none": return;
    case "neutral": return L([inX, by + 1 * u], [outX, by + 1 * u], [x, by - 3 * u]);
    case "raised": return L([inX, by - 6 * u], [outX, by - 6 * u], [x, by - 13 * u]);
    case "flat": return L([inX, by], [outX, by]);
    case "angry": return L([inX + side * 2 * u, by + 9 * u], [outX, by - 5 * u]);
    case "furious": return L([inX + side * 3 * u, by + 13 * u], [outX, by - 8 * u]);
    case "sad": return L([inX, by - 7 * u], [outX, by + 5 * u]);
    case "worried": return L([inX, by - 9 * u], [outX, by + 2 * u], [x, by - 7 * u]);
  }
};
const curveLine = (c: Ctx, pts: P[], w: number) => {
  c.save(); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  c.lineWidth = w; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); c.restore();
};

// ---------------------------------------------------------------- mouths
const mouth = (c: Ctx, k: Mouth, x: number, y: number, u: number) => {
  const w5 = 5.5 * u;
  switch (k) {
    case "none": return;
    case "small": return curveLine(c, [[x - 12 * u, y], [x, y + 6 * u], [x + 12 * u, y]], w5);
    case "smile": return curveLine(c, [[x - 24 * u, y - 4 * u], [x, y + 16 * u], [x + 24 * u, y - 4 * u]], w5);
    case "flat": return line(c, [[x - 16 * u, y + 3 * u], [x + 16 * u, y + 3 * u]], w5);
    case "frown": return curveLine(c, [[x - 20 * u, y + 10 * u], [x, y - 8 * u], [x + 20 * u, y + 10 * u]], w5);
    case "smirk": return curveLine(c, [[x - 18 * u, y + 4 * u], [x + 8 * u, y + 8 * u], [x + 22 * u, y - 6 * u]], w5);
    case "wavy": {
      c.save(); c.beginPath(); c.moveTo(x - 24 * u, y + 2 * u);
      for (let i = 1; i <= 4; i++) c.quadraticCurveTo(x - 24 * u + (i - 0.5) * 12 * u, y + (i % 2 ? -7 : 9) * u, x - 24 * u + i * 12 * u, y + 2 * u);
      c.lineWidth = w5; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); c.restore(); return;
    }
    case "cat": {
      c.save(); c.beginPath(); c.moveTo(x - 18 * u, y); c.quadraticCurveTo(x - 9 * u, y + 12 * u, x, y + 1 * u); c.quadraticCurveTo(x + 9 * u, y + 12 * u, x + 18 * u, y);
      c.lineWidth = w5; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); c.restore(); return;
    }
    case "kiss": {
      fillOnly(c, (c) => ellPath(c, x + 2 * u, y + 3 * u, 8 * u, 9 * u), "#d8455a");
      c.save(); c.beginPath(); c.moveTo(x - 5 * u, y - 6 * u); c.quadraticCurveTo(x + 10 * u, y - 2 * u, x, y + 3 * u); c.quadraticCurveTo(x + 10 * u, y + 7 * u, x - 4 * u, y + 12 * u);
      c.lineWidth = 4.5 * u; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); c.restore(); return;
    }
    case "smallO": return draw(c, (c) => ellPath(c, x, y + 4 * u, 8 * u, 10 * u), MOUTH_IN, { lw: 4.5 * u });
    case "o": return draw(c, (c) => ellPath(c, x, y + 6 * u, 14 * u, 17 * u), MOUTH_IN, { lw: 5 * u });
    case "talk": return openMouth(c, (c) => { c.moveTo(x - 20 * u, y); c.quadraticCurveTo(x, y - 3 * u, x + 20 * u, y); c.quadraticCurveTo(x, y + 26 * u, x - 20 * u, y); c.closePath(); }, u, { teeth: 6, tongue: true });
    case "grin": // the reference "D" grin: top teeth row, dark inside
      return openMouth(c, (c) => { c.moveTo(x - 34 * u, y - 6 * u); c.quadraticCurveTo(x, y - 2 * u, x + 34 * u, y - 6 * u); c.quadraticCurveTo(x + 30 * u, y + 34 * u, x, y + 34 * u); c.quadraticCurveTo(x - 30 * u, y + 34 * u, x - 34 * u, y - 6 * u); c.closePath(); }, u, { teeth: 11, tongue: true });
    case "bigGrin":
      return openMouth(c, (c) => { c.moveTo(x - 46 * u, y - 12 * u); c.quadraticCurveTo(x, y - 6 * u, x + 46 * u, y - 12 * u); c.quadraticCurveTo(x + 42 * u, y + 40 * u, x, y + 40 * u); c.quadraticCurveTo(x - 42 * u, y + 40 * u, x - 46 * u, y - 12 * u); c.closePath(); }, u, { teeth: 14, tongue: true, grid: true });
    case "teethSmile":
      return openMouth(c, (c) => { c.moveTo(x - 32 * u, y - 4 * u); c.quadraticCurveTo(x, y + 2 * u, x + 32 * u, y - 4 * u); c.quadraticCurveTo(x + 26 * u, y + 22 * u, x, y + 22 * u); c.quadraticCurveTo(x - 26 * u, y + 22 * u, x - 32 * u, y - 4 * u); c.closePath(); }, u, { teeth: 20, grid: true, full: true });
    case "laugh":
      return openMouth(c, (c) => { c.moveTo(x - 36 * u, y - 10 * u); c.quadraticCurveTo(x, y - 4 * u, x + 36 * u, y - 10 * u); c.quadraticCurveTo(x + 34 * u, y + 50 * u, x, y + 50 * u); c.quadraticCurveTo(x - 34 * u, y + 50 * u, x - 36 * u, y - 10 * u); c.closePath(); }, u, { teeth: 10, tongue: true });
    case "scream":
      return openMouth(c, (c) => ellPath(c, x, y + 18 * u, 20 * u, 30 * u), u, { teeth: 6, tongue: true });
    case "sadOpen":
      return openMouth(c, (c) => { c.moveTo(x - 26 * u, y + 18 * u); c.quadraticCurveTo(x - 14 * u, y - 10 * u, x, y - 8 * u); c.quadraticCurveTo(x + 14 * u, y - 10 * u, x + 26 * u, y + 18 * u); c.quadraticCurveTo(x, y + 12 * u, x - 26 * u, y + 18 * u); c.closePath(); }, u, { tongue: true });
    case "clench": {
      const b = (c: Ctx) => { c.moveTo(x - 34 * u, y - 6 * u); c.lineTo(x + 34 * u, y - 6 * u); c.quadraticCurveTo(x + 38 * u, y + 10 * u, x + 32 * u, y + 20 * u); c.lineTo(x - 32 * u, y + 20 * u); c.quadraticCurveTo(x - 38 * u, y + 10 * u, x - 34 * u, y - 6 * u); c.closePath(); };
      draw(c, b, WHITE, { lw: 0 });
      clipTo(c, b, () => {
        line(c, [[x - 40 * u, y + 7 * u], [x + 40 * u, y + 7 * u]], 3 * u);
        for (let i = -3; i <= 3; i++) line(c, [[x + i * 10 * u, y - 8 * u], [x + i * 10 * u, y + 22 * u]], 3 * u);
      });
      draw(c, b, null, { lw: 5 * u });
      return;
    }
    case "chatter": {
      const b = (c: Ctx) => { c.moveTo(x - 30 * u, y); for (let i = 0; i <= 6; i++) c.lineTo(x - 30 * u + i * 10 * u, y + (i % 2 ? -6 : 3) * u); c.lineTo(x + 30 * u, y + 18 * u); for (let i = 6; i >= 0; i--) c.lineTo(x - 30 * u + i * 10 * u, y + 18 * u + (i % 2 ? 4 : -2) * u); c.closePath(); };
      draw(c, b, WHITE, { lw: 0 });
      clipTo(c, b, () => { line(c, [[x - 40 * u, y + 8 * u], [x + 40 * u, y + 8 * u]], 3 * u); for (let i = -2; i <= 2; i++) line(c, [[x + i * 11 * u, y - 8 * u], [x + i * 11 * u, y + 24 * u]], 2.6 * u); });
      draw(c, b, null, { lw: 4.5 * u });
      return;
    }
    case "tongue": {
      curveLine(c, [[x - 24 * u, y - 4 * u], [x, y + 16 * u], [x + 24 * u, y - 4 * u]], w5);
      draw(c, (c) => { c.moveTo(x - 2 * u, y + 5 * u); c.quadraticCurveTo(x - 2 * u, y + 26 * u, x + 10 * u, y + 26 * u); c.quadraticCurveTo(x + 22 * u, y + 25 * u, x + 18 * u, y + 2 * u); }, TONGUE, { lw: 4 * u });
      return;
    }
    case "evil": case "shark": {
      const b = (c: Ctx) => { c.moveTo(x - 44 * u, y - 14 * u); c.quadraticCurveTo(x, y + 4 * u, x + 44 * u, y - 14 * u); c.quadraticCurveTo(x + 36 * u, y + 30 * u, x, y + 32 * u); c.quadraticCurveTo(x - 36 * u, y + 30 * u, x - 44 * u, y - 14 * u); c.closePath(); };
      draw(c, b, MOUTH_IN, { lw: 0 });
      clipTo(c, b, () => {
        // pointed teeth top and bottom
        c.save(); c.fillStyle = WHITE; c.beginPath();
        for (let i = 0; i < 9; i++) { const tx = x - 44 * u + i * 11 * u; c.moveTo(tx, y - 20 * u); c.lineTo(tx + 5.5 * u, y + 8 * u); c.lineTo(tx + 11 * u, y - 20 * u); }
        for (let i = 0; i < 8; i++) { const tx = x - 38 * u + i * 10 * u; c.moveTo(tx, y + 36 * u); c.lineTo(tx + 5 * u, y + 16 * u); c.lineTo(tx + 10 * u, y + 36 * u); }
        c.fill(); c.lineWidth = 2 * u; c.strokeStyle = INK; c.stroke(); c.restore();
      });
      draw(c, b, null, { lw: 5 * u });
      return;
    }
  }
};
const openMouth = (c: Ctx, b: (c: Ctx) => void, u: number, o: { teeth?: number; tongue?: boolean; grid?: boolean; full?: boolean }) => {
  draw(c, b, MOUTH_IN, { lw: 0 });
  clipTo(c, b, () => {
    c.save(); c.beginPath(); b(c); const bb = bounds(b); c.restore();
    const [x0, y0, x1, y1] = bb;
    if (o.tongue) fillOnly(c, (c) => ellPath(c, (x0 + x1) / 2 + 4 * u, y1 + 2 * u, (x1 - x0) * 0.32, (y1 - y0) * 0.38), TONGUE);
    if (o.teeth) {
      const th = o.full ? (y1 - y0) + 4 : Math.min(15 * u, (y1 - y0) * 0.38);
      fillOnly(c, (c) => c.rect(x0 - 5, y0 - 10, x1 - x0 + 10, th + 10), WHITE);
      if (o.grid) {
        const n = Math.max(3, Math.round(((x1 - x0) / (o.full ? 12 : 13)) / u * u));
        for (let i = 1; i < n; i++) { const tx = x0 + ((x1 - x0) * i) / n; line(c, [[tx, y0 - 5], [tx, y0 + th]], 2.4 * u); }
        if (o.full) line(c, [[x0 - 5, (y0 + y1) / 2 + 2 * u], [x1 + 5, (y0 + y1) / 2 + 2 * u]], 2.6 * u);
        else line(c, [[x0 - 5, y0 + th], [x1 + 5, y0 + th]], 2.6 * u);
      }
    }
  });
  draw(c, b, null, { lw: 5 * u });
};
// rough bounds of a mouth path by sampling isPointInPath on a grid would be slow; mouths are built
// from known numbers so we approximate the bounds by tracing the path with a recording context.
const bounds = (b: (c: Ctx) => void): [number, number, number, number] => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const add = (x: number, y: number) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  const rec: any = {
    moveTo: add, lineTo: add, closePath() {}, rect(x: number, y: number, w: number, h: number) { add(x, y); add(x + w, y + h); },
    quadraticCurveTo(cx: number, cy: number, x: number, y: number) { add((cx + x) / 2, (cy + y) / 2); add(x, y); },
    bezierCurveTo(a: number, b2: number, cc: number, d: number, x: number, y: number) { add(x, y); },
    ellipse(cx: number, cy: number, rx: number, ry: number) { add(cx - rx, cy - ry); add(cx + rx, cy + ry); },
    arc(cx: number, cy: number, r: number) { add(cx - r, cy - r); add(cx + r, cy + r); },
  };
  b(rec);
  // quadratic control points pull the curve only part-way: shrink the bottom a little
  return [x0, y0, x1, y1];
};

// ---------------------------------------------------------------- face
export type FaceOpts = { blink?: boolean; talk?: number; look?: P; skin?: string; noEyes?: boolean; noMouth?: boolean; eyeScale?: number; eyeGap?: number; mouthY?: number; blushAlways?: number };

export const faceLayout = (H: Head, o: FaceOpts = {}) => {
  const u = (H.r / 100);
  const gap = (o.eyeGap ?? 1) * 34 * u;
  return { u, eL: [H.cx - gap, H.cy - 4 * u] as P, eR: [H.cx + gap, H.cy - 4 * u] as P, m: [H.cx, H.cy + (o.mouthY ?? 40) * u] as P };
};

/** Draws eyes + brows (part 1, before beards/masks). */
export const drawEyes = (c: Ctx, H: Head, E: Expr, o: FaceOpts = {}) => {
  if (o.noEyes) return;
  const L = faceLayout(H, o);
  const u = L.u * (o.eyeScale ?? 1);
  const eyes: [Eye, Eye] = Array.isArray(E.eyes) ? E.eyes : [E.eyes, E.eyes];
  const brows: [Brow, Brow] = Array.isArray(E.brows) ? E.brows : [E.brows ?? "none", E.brows ?? "none"];
  const look = o.look ?? E.look ?? [0, 0];
  const blinkable = (k: Eye) => ["dot", "small", "big", "shine", "wide", "half", "angry", "up", "side", "tearful"].includes(k);
  [L.eL, L.eR].forEach((p, i) => {
    const side = i ? 1 : -1;
    let k = eyes[i];
    if (o.blink && blinkable(k)) k = "line";
    eye(c, k, p[0], p[1], 100 * u, side, look);
    brow(c, brows[i], p[0], p[1], u, side);
  });
};
export const drawBlush = (c: Ctx, H: Head, E: Expr, o: FaceOpts = {}) => {
  const b = Math.max(E.blush ?? 0, o.blushAlways ?? 0);
  if (b <= 0) return;
  const L = faceLayout(H, o);
  const u = L.u;
  [L.eL, L.eR].forEach((p) => {
    const g = c.createRadialGradient(p[0], p[1] + 24 * u, 0, p[0], p[1] + 24 * u, 20 * u);
    g.addColorStop(0, rgba(BLUSH, Math.min(1, 0.85 * b)));
    g.addColorStop(1, rgba(BLUSH, 0));
    fillOnly(c, (c) => ellPath(c, p[0] - (p[0] < H.cx ? 6 : -6) * u, p[1] + 24 * u, 21 * u, 13 * u), g);
  });
};
export const drawMouth = (c: Ctx, H: Head, E: Expr, o: FaceOpts = {}) => {
  if (o.noMouth) return;
  const L = faceLayout(H, o);
  let k = E.mouth;
  if (o.talk && o.talk > 0.5 && ["small", "smile", "flat", "smirk", "frown", "wavy"].includes(k)) k = "talk";
  mouth(c, k, L.m[0] + (E.mouthX ?? 0) * 30 * L.u, L.m[1], L.u * 1.22);
};
/** Tinted head fill colour for an expression. */
export const faceTint = (skin: string, E: Expr) => (E.tint ? mix(skin, E.tint, E.tintK ?? 0.5) : skin);
