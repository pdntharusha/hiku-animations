// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Torso shapes, clothing details, stick legs and stick arms.
import {
  Ctx, P, INK, WHITE, LW, LIMB, draw, dot, line, fillOnly, clipTo, ellPath, rrectPath, starPath, heartPath, shade, lighten, mix, rgba, rnd, rad, polyPath, Box,
} from "./lib";

export type Shape = "tunic" | "egg" | "barrel" | "dress" | "gown" | "coat" | "vtorso" | "slim" | "bulb" | "robe" | "kid" | "sheet" | "box" | "pear";
export type Detail =
  | { k: "band"; y0: number; y1: number; col: string }
  | { k: "belt"; y: number; col: string; buckle?: string; h?: number }
  | { k: "stripes"; n: number; col: string; y0?: number; y1?: number; w?: number }
  | { k: "vstripe"; w: number; col: string; x?: number; y0?: number }
  | { k: "buttons"; n: number; col: string; y0?: number; y1?: number; x?: number; r?: number; double?: boolean }
  | { k: "sash"; col: string; dir?: number; w?: number }
  | { k: "cross"; col: string; w?: number }
  | { k: "vneck"; col: string; depth?: number; w?: number }
  | { k: "lapels"; col: string; shirt?: string; tie?: string; bow?: boolean; depth?: number }
  | { k: "collar"; style: "ruff" | "round" | "ermine" | "gold" | "high" | "sailor" | "fur" | "pointed" | "beads"; col: string; col2?: string }
  | { k: "hem"; col: string; h?: number; style?: "plain" | "ermine" | "fur" | "zigzag" | "lace" | "gold" }
  | { k: "trim"; col: string; w?: number; ermine?: boolean }
  | { k: "pattern"; style: "dots" | "stars" | "diamonds" | "checks" | "scales" | "grid" | "plaid" | "flowers" | "spots" | "zigzag" | "harlequin" | "chain" | "waves" | "kasuri"; col: string; col2?: string; y0?: number; y1?: number; s?: number }
  | { k: "skirt"; y: number; col: string; pleats?: boolean }
  | { k: "apron"; col: string; y0: number; y1?: number; w?: number; bib?: boolean; pocket?: boolean; strings?: boolean }
  | { k: "overalls"; col: string; buttons?: string }
  | { k: "pocket"; x: number; y: number; col?: string; pen?: boolean; s?: number }
  | { k: "emblem"; shape: "star" | "circle" | "cross" | "bolt" | "lambda" | "badge" | "heart" | "diamond" | "anchor" | "skull" | "sun" | "dragon" | "s" | "flag" | "lotus"; col: string; col2?: string; y?: number; x?: number; s?: number }
  | { k: "chevron"; col: string; y?: number }
  | { k: "panel"; x0: number; x1: number; y0: number; y1: number; col: string; r?: number; line?: boolean }
  | { k: "rips"; col?: string }
  | { k: "patches"; cols: string[] }
  | { k: "strap"; col: string; dir?: number; w?: number }
  | { k: "plates"; col: string; rows: number; y0?: number; y1?: number }
  | { k: "lacing"; col: string; y0?: number; y1?: number }
  | { k: "tie"; col: string }
  | { k: "fold"; col?: string }
  | { k: "number"; txt: string; col: string; y?: number }
  | { k: "zip"; col?: string }
  | { k: "beads"; col: string; col2?: string; y?: number; rows?: number };

export type Body = { shape: Shape; w: number; h: number; col: string; details?: Detail[]; hemCurve?: number; soft?: number };

/** Half-width profile of a torso shape at t (0 = shoulders, 1 = hem), as a fraction of w/2. */
const PROFILE: Record<Shape, (t: number) => number> = {
  tunic: (t) => 0.8 + 0.2 * t,
  egg: (t) => Math.pow(Math.sin(Math.PI * (0.1 + 0.83 * Math.pow(t, 0.8))), 0.55) * (0.62 + 0.38 * Math.min(1, t * 1.6)),
  barrel: (t) => Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * t)), 0.5),
  pear: (t) => 0.62 + 0.38 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.75)), 0.6) * Math.min(1, t * 2.2 + 0.2),
  dress: (t) => 0.36 + 0.64 * Math.pow(t, 1.15),
  gown: (t) => 0.32 + 0.68 * Math.pow(t, 1.35),
  coat: (t) => 0.86 + 0.14 * t,
  robe: (t) => 0.78 + 0.22 * Math.pow(t, 1.3),
  vtorso: (t) => 1 - 0.32 * Math.pow(t, 1.2),
  slim: () => 0.92,
  bulb: (t) => Math.pow(Math.sin(Math.PI * (0.12 + 0.62 * t)), 0.6) * (1 - 0.25 * t),
  kid: (t) => 0.86 + 0.14 * t,
  sheet: (t) => 0.78 + 0.22 * Math.pow(t, 0.8),
  box: () => 1,
};
const ROUND: Record<Shape, [number, number]> = { // [top rounding, bottom rounding] as fraction of height
  tunic: [0.16, 0.06], egg: [0.02, 0.02], barrel: [0.02, 0.02], pear: [0.1, 0.12], dress: [0.12, 0.02], gown: [0.1, 0.02], coat: [0.12, 0.04],
  robe: [0.12, 0.03], vtorso: [0.16, 0.14], slim: [0.14, 0.06], bulb: [0.02, 0.12], kid: [0.18, 0.1], sheet: [0.0, 0.0], box: [0.06, 0.06],
};

export type Torso = { cx: number; top: number; bot: number; w: number; h: number; shape: Shape; hw: (t: number) => number; path: (c: Ctx) => void; box: Box };

export const torso = (cx: number, bot: number, B: Body): Torso => {
  const top = bot - B.h;
  const prof = PROFILE[B.shape];
  const [rt, rb] = ROUND[B.shape];
  const hw = (t: number) => {
    const tt = Math.max(0, Math.min(1, t));
    let k = prof(tt);
    if (rt > 0 && tt < rt) k *= Math.sqrt(1 - Math.pow(1 - tt / rt, 2));
    if (rb > 0 && tt > 1 - rb) k *= Math.sqrt(1 - Math.pow((tt - (1 - rb)) / rb, 2)) * 0.9 + 0.1;
    return (k * B.w) / 2;
  };
  const N = 48;
  const hemC = B.hemCurve ?? (B.shape === "dress" || B.shape === "gown" ? 10 : 0);
  const path = (c: Ctx) => {
    if (B.shape === "sheet") {
      // ghost: dome top + wavy hem
      c.moveTo(cx - B.w / 2, bot);
      c.lineTo(cx - B.w / 2, top + B.w / 2);
      c.arc(cx, top + B.w / 2, B.w / 2, Math.PI, 0);
      c.lineTo(cx + B.w / 2, bot);
      for (let i = 0; i < 4; i++) {
        const x0 = cx + B.w / 2 - (i * B.w) / 4;
        c.quadraticCurveTo(x0 - B.w / 8, bot - 26, x0 - B.w / 4, bot);
      }
      c.closePath();
      return;
    }
    for (let i = 0; i <= N; i++) { const t = i / N; const x = cx + hw(t), y = top + t * B.h; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.quadraticCurveTo(cx, bot + hemC * 2, cx - hw(1), bot);
    for (let i = N; i >= 0; i--) { const t = i / N; c.lineTo(cx - hw(t), top + t * B.h); }
    c.closePath();
  };
  return { cx, top, bot, w: B.w, h: B.h, shape: B.shape, hw, path, box: [cx - B.w / 2, top, cx + B.w / 2, bot] };
};

export const drawTorso = (c: Ctx, T: Torso, B: Body) => {
  draw(c, T.path, B.col, { soft: T.box, k: B.soft ?? 1, lw: 0 });
  clipTo(c, T.path, () => {
    for (const d of B.details ?? []) detail(c, T, d, B);
    // soft shading pass over details so stripes etc. pick up the same light
    const g = c.createLinearGradient(T.box[0], 0, T.box[2], 0);
    g.addColorStop(0, "rgba(255,255,255,0.06)");
    g.addColorStop(0.55, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(20,10,40,0.16)");
    fillOnly(c, (c) => c.rect(T.box[0] - 20, T.top - 20, T.w + 40, T.h + 60), g);
  });
  draw(c, T.path, null, { lw: LW });
};

// ---------------------------------------------------------------- details
const detail = (c: Ctx, T: Torso, d: Detail, B: Body) => {
  const { cx, top, h, w } = T;
  const Y = (f: number) => top + f * h;
  const X = (f: number) => cx + f * w * 0.5;
  const sh = (col: string) => ({ soft: [T.box[0], T.top, T.box[2], T.bot] as Box, k: 0.7 });
  switch (d.k) {
    case "band": draw(c, (c) => c.rect(cx - w, Y(d.y0), w * 2, Y(d.y1) - Y(d.y0)), d.col, { lw: 4.5, ...sh(d.col) }); return;
    case "belt": {
      const bh = d.h ?? 22;
      draw(c, (c) => c.rect(cx - w, Y(d.y) - bh / 2, w * 2, bh), d.col, { lw: 4.5 });
      if (d.buckle) draw(c, (c) => rrectPath(c, cx - 15, Y(d.y) - bh / 2 - 4, 30, bh + 8, 4), d.buckle, { lw: 4 });
      if (d.buckle) fillOnly(c, (c) => c.rect(cx - 7, Y(d.y) - bh / 2 + 3, 14, bh - 6), d.col);
      return;
    }
    case "stripes": {
      const y0 = Y(d.y0 ?? 0), y1 = Y(d.y1 ?? 1), n = d.n, sw = (d.w ?? 0.5) * ((y1 - y0) / n);
      for (let i = 0; i < n; i++) { const yy = y0 + ((i + 0.5) * (y1 - y0)) / n; fillOnly(c, (c) => c.rect(cx - w, yy - sw / 2, w * 2, sw), d.col); }
      return;
    }
    case "vstripe": draw(c, (c) => c.rect(X(d.x ?? 0) - (d.w * w) / 2, Y(d.y0 ?? -0.1), d.w * w, h * 1.3), d.col, { lw: 4 }); return;
    case "buttons": {
      const n = d.n, y0 = Y(d.y0 ?? 0.2), y1 = Y(d.y1 ?? 0.8), r = d.r ?? 7;
      for (let i = 0; i < n; i++) {
        const yy = n === 1 ? (y0 + y1) / 2 : y0 + ((y1 - y0) * i) / (n - 1);
        for (const dx of d.double ? [-0.2, 0.2] : [0]) draw(c, (c) => c.arc(X((d.x ?? 0) + dx), yy, r, 0, Math.PI * 2), d.col, { lw: 3 });
      }
      return;
    }
    case "sash": {
      const s = d.dir ?? 1, sw = (d.w ?? 0.2) * w;
      draw(c, (c) => polyPath(c, [[cx - s * w * 0.55, top - 10], [cx - s * w * 0.55 + s * sw, top - 10], [cx + s * w * 0.6, top + h * 0.95], [cx + s * w * 0.6 - s * sw, top + h * 1.0]]), d.col, { lw: 4.5, ...sh(d.col) });
      return;
    }
    case "strap": {
      const s = d.dir ?? 1, sw = d.w ?? 14;
      draw(c, (c) => polyPath(c, [[cx - s * w * 0.42, top - 10], [cx - s * w * 0.42 + s * sw, top - 10], [cx + s * w * 0.55, top + h * 0.75], [cx + s * w * 0.55 - s * sw, top + h * 0.78]]), d.col, { lw: 3.5 });
      return;
    }
    case "cross": {
      const sw = d.w ?? 18;
      for (const s of [-1, 1]) draw(c, (c) => polyPath(c, [[cx - s * w * 0.5, top], [cx - s * w * 0.5 + s * sw, top], [cx + s * w * 0.5, top + h * 0.75], [cx + s * w * 0.5 - s * sw, top + h * 0.75]]), d.col, { lw: 3.5 });
      return;
    }
    case "vneck": {
      const dep = (d.depth ?? 0.35) * h, vw = (d.w ?? 0.28) * w;
      draw(c, (c) => polyPath(c, [[cx - vw, top - 5], [cx, top + dep], [cx + vw, top - 5]]), d.col, { lw: 4 });
      return;
    }
    case "lapels": {
      const dep = (d.depth ?? 0.55) * h;
      draw(c, (c) => polyPath(c, [[cx - w * 0.22, top - 5], [cx, top + dep], [cx + w * 0.22, top - 5]]), d.shirt ?? WHITE, { lw: 4 });
      if (d.tie) {
        if (d.bow) draw(c, (c) => { polyPath(c, [[cx, top + 14], [cx - 24, top + 2], [cx - 24, top + 28]]); polyPath(c, [[cx, top + 14], [cx + 24, top + 2], [cx + 24, top + 28]]); }, d.tie, { lw: 3.5 });
        else draw(c, (c) => polyPath(c, [[cx - 8, top + 2], [cx + 8, top + 2], [cx + 12, top + dep * 0.85], [cx, top + dep * 0.98], [cx - 12, top + dep * 0.85]]), d.tie, { lw: 3.5 });
      }
      for (const s of [-1, 1]) draw(c, (c) => polyPath(c, [[cx + s * w * 0.22, top - 5], [cx + s * w * 0.36, top + h * 0.12], [cx + s * w * 0.2, top + h * 0.2], [cx + s * 4, top + dep]], true), shade(B.col, 0.9), { lw: 4 });
      return;
    }
    case "collar": {
      const cw = w * 0.5;
      switch (d.style) {
        case "round": draw(c, (c) => { c.moveTo(cx - cw * 0.7, top - 4); c.quadraticCurveTo(cx, top + 46, cx + cw * 0.7, top - 4); c.closePath(); }, d.col, { lw: 4 }); return;
        case "pointed": for (const s of [-1, 1]) draw(c, (c) => polyPath(c, [[cx, top + 4], [cx + s * cw * 0.6, top - 6], [cx + s * cw * 0.45, top + 36]]), d.col, { lw: 4 }); return;
        case "high": draw(c, (c) => c.rect(cx - cw * 0.55, top - 6, cw * 1.1, 34), d.col, { lw: 4 }); return;
        case "gold": case "beads": {
          draw(c, (c) => { c.moveTo(cx - w * 0.62, top - 4); c.quadraticCurveTo(cx, top + 120, cx + w * 0.62, top - 4); c.quadraticCurveTo(cx, top + 30, cx - w * 0.62, top - 4); c.closePath(); }, d.col, { lw: 4 });
          if (d.col2) for (let i = 0; i < 3; i++) { c.save(); c.beginPath(); c.moveTo(cx - w * 0.55, top + 6 + i * 14); c.quadraticCurveTo(cx, top + 56 + i * 22, cx + w * 0.55, top + 6 + i * 14); c.setLineDash(d.style === "beads" ? [2, 12] : []); c.lineWidth = d.style === "beads" ? 9 : 4; c.lineCap = "round"; c.strokeStyle = d.col2; c.stroke(); c.restore(); }
          return;
        }
        case "sailor": draw(c, (c) => polyPath(c, [[cx - w * 0.5, top - 4], [cx + w * 0.5, top - 4], [cx + w * 0.3, top + 50], [cx, top + 95], [cx - w * 0.3, top + 50]]), d.col, { lw: 4 });
          line(c, [[cx - w * 0.42, top + 8], [cx, top + 80], [cx + w * 0.42, top + 8]], 4, d.col2 ?? WHITE); return;
        case "ruff": case "ermine": case "fur": {
          const col = d.col, n = 9, rr = w * 0.62;
          for (let i = 0; i < n; i++) {
            const x = cx - rr + (i * 2 * rr) / (n - 1);
            draw(c, (c) => ellPath(c, x, top + 6 + Math.abs(i - (n - 1) / 2) * -1.5, rr / (n - 1) * 1.25, 24), col, { lw: 3.5 });
          }
          if (d.style === "ermine") for (let i = 0; i < 5; i++) dot(c, cx - rr * 0.8 + i * rr * 0.4, top + 10, 3.5, INK);
          return;
        }
      }
      return;
    }
    case "hem": {
      const hh = d.h ?? 26, y = T.bot - hh;
      if (d.style === "zigzag") { draw(c, (c) => { c.moveTo(cx - w, T.bot + 30); c.lineTo(cx - w, y); for (let i = 0; i <= 12; i++) c.lineTo(cx - w + (i * w * 2) / 12, y + (i % 2 ? hh * 0.8 : 0)); c.lineTo(cx + w, T.bot + 30); c.closePath(); }, d.col, { lw: 3.5 }); return; }
      draw(c, (c) => c.rect(cx - w, y, w * 2, hh + 40), d.col, { lw: 4 });
      if (d.style === "ermine") for (let i = 0; i < 8; i++) dot(c, cx - w * 0.45 + (i * w * 0.9) / 7, y + hh * 0.5, 3.5, INK);
      if (d.style === "lace") for (let i = 0; i < 14; i++) draw(c, (c) => c.arc(cx - w * 0.6 + (i * w * 1.2) / 13, y, 7, 0, Math.PI), WHITE, { lw: 2.5 });
      if (d.style === "gold") line(c, [[cx - w, y + hh * 0.5], [cx + w, y + hh * 0.5]], 3, shade(d.col, 0.6));
      return;
    }
    case "trim": {
      const tw = d.w ?? 26;
      draw(c, (c) => c.rect(cx - tw / 2, top - 10, tw, h + 40), d.col, { lw: 4 });
      if (d.ermine) for (let i = 0; i < 7; i++) dot(c, cx, top + 30 + i * (h / 7), 3.5, INK);
      return;
    }
    case "pattern": pattern(c, T, d); return;
    case "skirt": {
      draw(c, (c) => c.rect(cx - w, Y(d.y), w * 2, h), d.col, { lw: 4.5, ...sh(d.col) });
      if (d.pleats) for (let i = -3; i <= 3; i++) line(c, [[cx + i * w * 0.13, Y(d.y) + 8], [cx + i * w * 0.17, T.bot + 10]], 3, shade(d.col, 0.75));
      return;
    }
    case "apron": {
      const aw = (d.w ?? 0.7) * w;
      draw(c, (c) => rrectPath(c, cx - aw / 2, Y(d.y0), aw, Y(d.y1 ?? 1.05) - Y(d.y0), 10), d.col, { lw: 4, ...sh(d.col) });
      if (d.bib) draw(c, (c) => rrectPath(c, cx - aw * 0.32, Y(d.y0) - h * 0.3, aw * 0.64, h * 0.34, 8), d.col, { lw: 4 });
      if (d.bib) for (const s of [-1, 1]) line(c, [[cx + s * aw * 0.3, Y(d.y0) - h * 0.28], [cx + s * w * 0.32, top - 6]], 6, d.col);
      if (d.pocket) draw(c, (c) => rrectPath(c, cx - aw * 0.22, Y(d.y0) + h * 0.12, aw * 0.44, h * 0.16, 5), shade(d.col, 0.92), { lw: 3 });
      if (d.strings) line(c, [[cx - w, Y(d.y0) + 4], [cx + w, Y(d.y0) + 4]], 6, shade(d.col, 0.85));
      return;
    }
    case "overalls": {
      draw(c, (c) => { c.rect(cx - w, top + h * 0.55, w * 2, h); rrectPath(c, cx - w * 0.3, top + h * 0.22, w * 0.6, h * 0.4, 6); }, d.col, { lw: 4, ...sh(d.col) });
      for (const s of [-1, 1]) { line(c, [[cx + s * w * 0.27, top + h * 0.26], [cx + s * w * 0.36, top - 6]], 12, INK); line(c, [[cx + s * w * 0.27, top + h * 0.26], [cx + s * w * 0.36, top - 6]], 6, d.col); dot(c, cx + s * w * 0.24, top + h * 0.28, 6.5, d.buttons ?? "#e6c040"); }
      draw(c, (c) => rrectPath(c, cx - w * 0.14, top + h * 0.33, w * 0.28, h * 0.14, 4), shade(d.col, 0.9), { lw: 3 });
      return;
    }
    case "pocket": {
      const s = d.s ?? 1;
      draw(c, (c) => rrectPath(c, X(d.x) - 22 * s, Y(d.y), 44 * s, 36 * s, 4), d.col ?? shade(B.col, 0.92), { lw: 3.5 });
      if (d.pen) { line(c, [[X(d.x) - 8, Y(d.y) + 4], [X(d.x) - 8, Y(d.y) - 22]], 7, "#2d5bd6"); line(c, [[X(d.x) + 6, Y(d.y) + 4], [X(d.x) + 6, Y(d.y) - 18]], 7, "#d6332d"); }
      return;
    }
    case "emblem": emblem(c, X(d.x ?? 0), Y(d.y ?? 0.4), (d.s ?? 1) * 30, d); return;
    case "chevron": {
      const y = Y(d.y ?? 0.3);
      draw(c, (c) => polyPath(c, [[cx - w, y], [cx, y + h * 0.28], [cx + w, y], [cx + w, y + h * 0.14], [cx, y + h * 0.42], [cx - w, y + h * 0.14]]), d.col, { lw: 4 });
      return;
    }
    case "panel": draw(c, (c) => rrectPath(c, X(d.x0), Y(d.y0), X(d.x1) - X(d.x0), Y(d.y1) - Y(d.y0), d.r ?? 6), d.col, { lw: d.line === false ? 0 : 4, ...sh(d.col) }); return;
    case "rips": {
      for (let i = 0; i < 4; i++) {
        const x = cx + (rnd(i, 3) - 0.5) * w * 0.8, y = top + (0.25 + rnd(i, 7) * 0.6) * h;
        draw(c, (c) => polyPath(c, [[x - 18, y], [x - 6, y - 10], [x + 2, y + 2], [x + 12, y - 8], [x + 18, y + 4], [x + 4, y + 16], [x - 10, y + 10]]), d.col ?? "#e8e4da", { lw: 3 });
      }
      // ragged hem
      draw(c, (c) => { c.moveTo(cx - w, T.bot + 30); for (let i = 0; i <= 10; i++) c.lineTo(cx - w + (i * w * 2) / 10, T.bot - (i % 2 ? 22 : 4)); c.lineTo(cx + w, T.bot + 30); c.closePath(); }, "#f2efe6", { lw: 0 });
      return;
    }
    case "patches": d.cols.forEach((col, i) => draw(c, (c) => rrectPath(c, cx + (i % 2 ? 0.1 : -0.42) * w, top + (0.3 + i * 0.25) * h, w * 0.3, h * 0.16, 3), col, { lw: 3 })); return;
    case "plates": {
      const y0 = Y(d.y0 ?? 0.05), y1 = Y(d.y1 ?? 0.9), n = d.rows;
      for (let i = 0; i < n; i++) {
        const yy = y0 + ((y1 - y0) * i) / n;
        for (let j = -4; j <= 4; j++) draw(c, (c) => rrectPath(c, cx + j * w * 0.13 - w * 0.06 + (i % 2) * w * 0.065, yy, w * 0.12, (y1 - y0) / n - 4, 3), d.col, { lw: 2.6 });
      }
      return;
    }
    case "lacing": {
      const y0 = Y(d.y0 ?? 0.05), y1 = Y(d.y1 ?? 0.55);
      for (let i = 0; i < 5; i++) { const yy = y0 + ((y1 - y0) * i) / 4; line(c, [[cx - 12, yy], [cx + 12, yy + (y1 - y0) / 8]], 3, d.col); line(c, [[cx + 12, yy], [cx - 12, yy + (y1 - y0) / 8]], 3, d.col); }
      return;
    }
    case "tie": draw(c, (c) => polyPath(c, [[cx - 9, top], [cx + 9, top], [cx + 13, top + h * 0.5], [cx, top + h * 0.6], [cx - 13, top + h * 0.5]]), d.col, { lw: 3.5 }); return;
    case "fold": line(c, [[cx - 4, top + 10], [cx + 2, T.bot]], 3.5, d.col ?? rgba("#000000", 0.25)); return;
    case "number": {
      c.save(); c.font = `900 ${Math.round(h * 0.3)}px Montserrat`; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(d.txt, cx, Y(d.y ?? 0.45)); c.fillStyle = d.col; c.fillText(d.txt, cx, Y(d.y ?? 0.45)); c.restore();
      return;
    }
    case "zip": line(c, [[cx, top], [cx, T.bot + 10]], 4, d.col ?? INK); dot(c, cx, top + h * 0.25, 5, "#c8c8c8"); return;
    case "beads": {
      const rows = d.rows ?? 3;
      for (let r = 0; r < rows; r++) for (let i = -6; i <= 6; i++) {
        const x = cx + i * w * 0.08, y = Y(d.y ?? 0.1) + r * 22 + Math.abs(i) * -1;
        draw(c, (c) => c.arc(x, y, 6.5, 0, Math.PI * 2), (i + r) % 2 ? d.col : d.col2 ?? d.col, { lw: 2 });
      }
      return;
    }
  }
};

const emblem = (c: Ctx, x: number, y: number, s: number, d: Extract<Detail, { k: "emblem" }>) => {
  const col = d.col, col2 = d.col2 ?? INK;
  switch (d.shape) {
    case "star": draw(c, (c) => starPath(c, x, y, s), col, { lw: 3.5 }); return;
    case "circle": draw(c, (c) => c.arc(x, y, s * 0.8, 0, Math.PI * 2), col, { lw: 3.5 }); return;
    case "heart": draw(c, (c) => heartPath(c, x, y, s * 0.7), col, { lw: 3.5 }); return;
    case "diamond": draw(c, (c) => polyPath(c, [[x, y - s], [x + s * 0.75, y], [x, y + s], [x - s * 0.75, y]]), col, { lw: 3.5 }); return;
    case "cross": draw(c, (c) => { c.rect(x - s * 0.22, y - s, s * 0.44, s * 2); c.rect(x - s * 0.75, y - s * 0.45, s * 1.5, s * 0.44); }, col, { lw: 3 }); return;
    case "bolt": draw(c, (c) => polyPath(c, [[x + s * 0.2, y - s * 1.1], [x - s * 0.55, y + s * 0.1], [x - s * 0.05, y + s * 0.1], [x - s * 0.25, y + s * 1.1], [x + s * 0.6, y - s * 0.2], [x + s * 0.05, y - s * 0.2]]), col, { lw: 3.5 }); return;
    case "lambda": line(c, [[x - s * 0.7, y + s * 0.8], [x, y - s * 0.8], [x + s * 0.7, y + s * 0.8]], 7, col); return;
    case "badge": draw(c, (c) => starPath(c, x, y, s * 0.9, 0.55, 6), col, { lw: 3.5 }); dot(c, x, y, s * 0.22, shade(col, 0.7)); return;
    case "anchor": line(c, [[x, y - s * 0.8], [x, y + s * 0.8]], 6, col); line(c, [[x - s * 0.6, y + s * 0.3], [x - s * 0.4, y + s * 0.8], [x, y + s * 0.9], [x + s * 0.4, y + s * 0.8], [x + s * 0.6, y + s * 0.3]], 6, col, true); line(c, [[x - s * 0.4, y - s * 0.4], [x + s * 0.4, y - s * 0.4]], 6, col); return;
    case "skull": draw(c, (c) => { c.arc(x, y - s * 0.15, s * 0.6, 0, Math.PI * 2); }, col, { lw: 3 }); dot(c, x - s * 0.22, y - s * 0.15, s * 0.15); dot(c, x + s * 0.22, y - s * 0.15, s * 0.15); line(c, [[x - s * 0.7, y + s * 0.6], [x + s * 0.7, y + s * 1.0]], 5, col); line(c, [[x + s * 0.7, y + s * 0.6], [x - s * 0.7, y + s * 1.0]], 5, col); return;
    case "sun": for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; line(c, [[x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7], [x + Math.cos(a) * s * 1.1, y + Math.sin(a) * s * 1.1]], 4, col); } draw(c, (c) => c.arc(x, y, s * 0.55, 0, Math.PI * 2), col, { lw: 3 }); return;
    case "dragon": {
      c.save(); c.beginPath();
      for (let i = 0; i <= 40; i++) { const t = i / 40; const px = x - s * 1.2 + t * s * 2.4, py = y + Math.sin(t * Math.PI * 3) * s * 0.5; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.lineWidth = 9; c.strokeStyle = INK; c.lineCap = "round"; c.stroke(); c.lineWidth = 5; c.strokeStyle = col; c.stroke(); c.restore();
      draw(c, (c) => c.arc(x + s * 1.25, y, s * 0.28, 0, Math.PI * 2), col, { lw: 3 });
      return;
    }
    case "s": draw(c, (c) => polyPath(c, [[x - s, y - s * 0.7], [x + s, y - s * 0.7], [x + s * 0.8, y + s * 0.2], [x, y + s], [x - s * 0.8, y + s * 0.2]]), col, { lw: 3.5 });
      c.save(); c.font = `900 ${s * 1.1}px Montserrat`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col2; c.fillText("★", x, y - s * 0.05); c.restore(); return;
    case "flag": draw(c, (c) => c.rect(x - s, y - s * 0.6, s * 2, s * 1.2), col, { lw: 3 }); fillOnly(c, (c) => c.rect(x - s, y - s * 0.6, s * 0.7, s * 1.2), col2); return;
    case "lotus": for (const a of [-50, -25, 0, 25, 50]) { c.save(); c.translate(x, y + s * 0.4); c.rotate(rad(a)); draw(c, (c) => ellPath(c, 0, -s * 0.55, s * 0.22, s * 0.55), col, { lw: 3 }); c.restore(); } return;
  }
};

const pattern = (c: Ctx, T: Torso, d: Extract<Detail, { k: "pattern" }>) => {
  const { cx, top, h, w } = T;
  const y0 = top + (d.y0 ?? 0) * h, y1 = top + (d.y1 ?? 1.05) * h;
  const s = (d.s ?? 1) * 30;
  clipTo(c, (c) => c.rect(cx - w, y0, w * 2, y1 - y0), () => {
    let k = 0;
    for (let y = y0 + s * 0.5; y < y1 + s; y += s) {
      k++;
      for (let x = cx - w + ((k % 2) * s) / 2; x < cx + w + s; x += s) {
        switch (d.style) {
          case "dots": dot(c, x, y, s * 0.17, d.col); break;
          case "spots": draw(c, (c) => ellPath(c, x + rnd(x, y) * 8, y, s * 0.28, s * 0.2, rnd(y, x)), d.col, { lw: 0 }); break;
          case "stars": fillOnly(c, (c) => starPath(c, x, y, s * 0.22), d.col); break;
          case "flowers": for (let i = 0; i < 5; i++) dot(c, x + Math.cos(i * 1.256) * s * 0.17, y + Math.sin(i * 1.256) * s * 0.17, s * 0.12, d.col); dot(c, x, y, s * 0.09, d.col2 ?? "#ffd23f"); break;
          case "diamonds": fillOnly(c, (c) => polyPath(c, [[x, y - s * 0.45], [x + s * 0.3, y], [x, y + s * 0.45], [x - s * 0.3, y]]), d.col); break;
          case "scales": c.save(); c.beginPath(); c.arc(x, y, s * 0.5, 0, Math.PI); c.lineWidth = 3; c.strokeStyle = d.col; c.stroke(); c.restore(); break;
          case "zigzag": line(c, [[x - s / 2, y], [x, y - s * 0.3], [x + s / 2, y]], 4, d.col); break;
          case "waves": c.save(); c.beginPath(); c.arc(x, y, s * 0.35, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 3.5; c.strokeStyle = d.col; c.stroke(); c.restore(); break;
          case "chain": c.save(); c.beginPath(); c.ellipse(x, y, s * 0.3, s * 0.18, (k % 2) * 1.5, 0, Math.PI * 2); c.lineWidth = 3; c.strokeStyle = d.col; c.stroke(); c.restore(); break;
          case "kasuri": line(c, [[x - s * 0.2, y], [x + s * 0.2, y]], 5, d.col); line(c, [[x, y - s * 0.2], [x, y + s * 0.2]], 5, d.col); break;
        }
      }
    }
    if (d.style === "checks" || d.style === "plaid" || d.style === "grid") {
      for (let x = cx - w; x < cx + w; x += s) line(c, [[x, y0], [x, y1]], d.style === "grid" ? 3 : s * 0.35, d.style === "plaid" ? rgba(d.col, 0.55) : d.col);
      for (let y = y0; y < y1; y += s) line(c, [[cx - w, y], [cx + w, y]], d.style === "grid" ? 3 : s * 0.35, d.style === "plaid" ? rgba(d.col2 ?? d.col, 0.55) : d.col);
    }
    if (d.style === "harlequin") {
      let r = 0;
      for (let y = y0; y < y1 + s * 2; y += s * 1.4) { r++; for (let x = cx - w - s; x < cx + w + s; x += s * 1.4) fillOnly(c, (c) => polyPath(c, [[x, y - s * 0.7], [x + s * 0.7, y], [x, y + s * 0.7], [x - s * 0.7, y]]), (Math.round(x / (s * 1.4)) + r) % 2 ? d.col : d.col2 ?? d.col); }
    }
  });
};

// ---------------------------------------------------------------- legs
export type Shoes = "shoe" | "boot" | "heel" | "sneaker" | "sandal" | "bare" | "none" | "flipper" | "slipper" | "spat";
export type Legs = { len: number; gap?: number; shoes?: Shoes; shoeCol?: string; col?: string; splay?: number; socks?: string; stance?: "stand" | "wide" | "tiptoe" | "walk" | "kick" };

export const drawLegs = (c: Ctx, cx: number, hipY: number, feetY: number, L: Legs, walk = 0) => {
  if (L.shoes === "none") return;
  const gap = L.gap ?? 22;
  const col = L.col ?? INK;
  for (const s of [-1, 1]) {
    let hx = cx + s * gap, fx = cx + s * (gap + (L.splay ?? 4)), fy = feetY;
    if (L.stance === "wide") fx = cx + s * (gap + 42);
    if (walk) { const ph = Math.sin(walk + (s > 0 ? Math.PI : 0)); fx += ph * 26; fy -= Math.max(0, -ph) * 14; }
    const kick = L.stance === "kick" && s > 0;
    if (kick) { fx = cx + 120; fy = feetY - 120; }
    line(c, [[hx, hipY], [fx, fy - 6]], LIMB, col);
    if (L.socks) line(c, [[hx + (fx - hx) * 0.7, hipY + (fy - hipY) * 0.7], [fx, fy - 6]], LIMB + 4, L.socks);
    foot(c, fx, fy, kick ? 1 : s, L.shoes ?? "shoe", L.shoeCol ?? INK, L.stance === "tiptoe");
  }
};
const foot = (c: Ctx, x: number, y: number, s: number, k: Shoes, col: string, tip: boolean) => {
  switch (k) {
    case "shoe": draw(c, (c) => ellPath(c, x + s * 9, y - 6, 17, 8.5), col, { lw: col === INK ? 0 : 3.5 }); return;
    case "slipper": draw(c, (c) => ellPath(c, x + s * 8, y - 6, 19, 9), col, { lw: 3.5 }); return;
    case "boot": draw(c, (c) => { c.moveTo(x - 9, y - 44); c.lineTo(x + 9, y - 44); c.lineTo(x + 9, y - 14); c.quadraticCurveTo(x + s * 30, y - 14, x + s * 28, y); c.lineTo(x - s * 12, y); c.closePath(); }, col, { lw: 4 }); return;
    case "heel": draw(c, (c) => { c.moveTo(x - s * 8, y - 14); c.quadraticCurveTo(x + s * 26, y - 16, x + s * 22, y - 2); c.lineTo(x - s * 4, y - 2); c.lineTo(x - s * 8, y + 2); c.closePath(); }, col, { lw: 3.5 }); return;
    case "sneaker": draw(c, (c) => { c.moveTo(x - s * 10, y - 16); c.quadraticCurveTo(x + s * 22, y - 18, x + s * 24, y - 4); c.lineTo(x - s * 12, y); c.closePath(); }, col, { lw: 4 }); line(c, [[x - s * 12, y - 2], [x + s * 24, y - 2]], 5, WHITE); return;
    case "sandal": line(c, [[x - s * 6, y - 2], [x + s * 18, y - 2]], 7, col); line(c, [[x, y - 2], [x + s * 6, y - 12]], 4, col); return;
    case "bare": line(c, [[x, y - 4], [x + s * 14, y - 4]], LIMB, INK); return;
    case "flipper": draw(c, (c) => polyPath(c, [[x - 6, y - 10], [x + s * 40, y - 4], [x + s * 40, y + 4], [x - 6, y + 2]]), col, { lw: 3.5 }); return;
    case "spat": draw(c, (c) => ellPath(c, x + s * 9, y - 6, 18, 9), INK, { lw: 0 }); draw(c, (c) => rrectPath(c, x - 9, y - 26, 18, 18, 4), col, { lw: 3 }); return;
  }
};

// ---------------------------------------------------------------- arms
export type ArmPose = "down" | "relaxed" | "hip" | "hold" | "holdHigh" | "holdUp" | "raise" | "wave" | "point" | "out" | "chest" | "fist" | "shrug" | "behind" | "hidden" | "cross" | "chin" | "salute" | "forward" | "carry" | "low" | "mouth" | "cheer" | "head" | "pray" | "flex" | "shield";
/** Elbow and hand offsets from the shoulder for the viewer's RIGHT arm (x mirrored for the left). */
export const ARM: Record<ArmPose, [P, P] | null> = {
  down: [[26, 68], [36, 136]],
  relaxed: [[30, 64], [42, 128]],
  low: [[30, 60], [52, 112]],
  hip: [[56, 48], [10, 96]],
  hold: [[30, 66], [66, 72]],
  holdHigh: [[38, 40], [70, 10]],
  holdUp: [[46, 30], [62, -26]],
  raise: [[34, -54], [48, -126]],
  cheer: [[50, -46], [80, -110]],
  wave: [[60, -6], [76, -78]],
  point: [[58, -14], [122, -36]],
  out: [[62, 16], [126, 24]],
  forward: [[64, 4], [130, 4]],
  chest: [[34, 70], [-34, 44]],
  cross: [[40, 62], [-50, 52]],
  chin: [[44, 62], [-30, -26]],
  mouth: [[40, 58], [-44, -14]],
  head: [[58, -36], [-2, -88]],
  fist: [[58, 26], [46, -38]],
  flex: [[64, -2], [48, -66]],
  shrug: [[50, 26], [86, -14]],
  salute: [[56, -10], [-10, -104]],
  carry: [[40, 60], [-20, 92]],
  pray: [[34, 66], [-6, 22]],
  shield: [[34, 60], [40, 70]],
  behind: [[18, 44], [-8, 70]],
  hidden: null,
};
export type ArmSpec = { pose: ArmPose; col?: string; sleeve?: string; hand?: "dot" | "glove" | "mitt" | "claw" | "hook" | "none"; handCol?: string; len?: number };

export const armPts = (sh: P, side: number, a: ArmSpec): [P, P, P] | null => {
  const p = ARM[a.pose];
  if (!p) return null;
  const k = a.len ?? 1;
  return [sh, [sh[0] + side * p[0][0] * k, sh[1] + p[0][1] * k], [sh[0] + side * p[1][0] * k, sh[1] + p[1][1] * k]];
};
export const drawArm = (c: Ctx, pts: [P, P, P], a: ArmSpec, side: number) => {
  if (a.sleeve) {
    // short puffy sleeve stub at the shoulder
    const [s, e] = pts;
    const dx = e[0] - s[0], dy = e[1] - s[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    draw(c, (c) => ellPath(c, s[0] + ux * 16, s[1] + uy * 16, 26, 19, Math.atan2(uy, ux)), a.sleeve, { lw: 4.5 });
  }
  line(c, pts, LIMB, a.col ?? INK, false);
};
export const drawHand = (c: Ctx, p: P, a: ArmSpec, side: number) => {
  const k = a.hand ?? "dot";
  switch (k) {
    case "none": return;
    case "dot": dot(c, p[0], p[1], 9.5, a.handCol ?? INK); return;
    case "glove": draw(c, (c) => c.arc(p[0], p[1], 14, 0, Math.PI * 2), a.handCol ?? WHITE, { lw: 4 }); return;
    case "mitt": draw(c, (c) => ellPath(c, p[0], p[1], 24, 20), a.handCol ?? "#d6332d", { lw: 4.5, soft: [p[0] - 24, p[1] - 20, p[0] + 24, p[1] + 20] }); return;
    case "claw": for (const a2 of [-40, 0, 40]) { const r = rad(a2 - 90 * (p[1] > 0 ? -1 : 1)); line(c, [[p[0], p[1]], [p[0] + Math.cos(rad(a2)) * 16 * side, p[1] + Math.sin(rad(a2)) * 16]], 5); } dot(c, p[0], p[1], 8); return;
    case "hook": c.save(); c.beginPath(); c.arc(p[0] + side * 10, p[1] - 4, 13, rad(200), rad(110), side < 0); c.lineWidth = 7; c.strokeStyle = "#b9bcc4"; c.lineCap = "round"; c.stroke(); c.restore(); dot(c, p[0], p[1] + 6, 10, "#5a3b24"); return;
  }
};
