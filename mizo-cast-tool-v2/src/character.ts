// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Character assembly: a CharSpec drawn onto the standard 600x1000 card (soles at y = 975).
import { Ctx, P, INK, WHITE, LW, draw, dot, line, fillOnly, ellPath, rrectPath, polyPath, shade, lighten, rgba, Box } from "./lib";
import { Head, Expr, EXPRESSIONS, FaceOpts, drawEyes, drawMouth, drawBlush, faceTint, faceLayout, Fx } from "./face";
import { drawFx } from "./fx";
import { Body, Legs, ArmSpec, torso, drawTorso, drawLegs, armPts, drawArm, drawHand } from "./body";
import { Hair, Beard, Eyewear, Mask, hairBack, hairFront, drawBeard, drawMoustache, drawEyewear, drawMask, beardHidesMouth } from "./headwear";
import { Hat, hatBack, drawHat } from "./hats";
import { PropKind, PROP_BACK, PROP_COVERS_HAND, drawProp, BackItem, drawBack } from "./props";

export const CARD_W = 600, CARD_H = 1000, SOLE_Y = 975;

export type PropSpec = { k: PropKind; col?: string; col2?: string };
export type Extra = "earrings" | "necklace" | "pearls" | "stethoscope" | "medal" | "freckles" | "scar" | "bowtie" | "scarf" | "lei" | "chain" | "cheekMark" | "bindi" | "whiskers" | "bolt" | "nametag" | "garland" | "earmuffs";
export type CharSpec = {
  id: string;
  name: string;
  head?: { r?: number; skin?: string; squash?: number; shape?: "round" | "square" | "egg" | "wide"; ears?: "pointy" | "round" | "big" | "none"; nose?: "none" | "dot" | "big" | "long" | "clown" | "button"; earCol?: string };
  face?: FaceOpts;
  expr: string;
  exprMod?: Partial<Expr>;
  hair?: Hair;
  hat?: Hat;
  beard?: Beard;
  eyewear?: { style: Eyewear; col?: string };
  mask?: { style: Mask; col?: string; col2?: string };
  body: Body;
  legs: Legs;
  arms: [ArmSpec, ArmSpec]; // [viewer's left, viewer's right]
  props?: { l?: PropSpec; r?: PropSpec };
  back?: { k: BackItem; col?: string; col2?: string }[];
  extras?: { k: Extra; col?: string }[];
  fx?: Fx[];
  float?: number; // lift off the ground (ghosts, fairies)
  shadow?: boolean;
};

export type DrawOpts = { expr?: string; blink?: boolean; talk?: number; look?: P; walk?: number; t?: number; arms?: [ArmSpec["pose"]?, ArmSpec["pose"]?]; noFx?: boolean; shadow?: boolean };

const FACE_POSES = new Set(["mouth", "chin", "head", "salute"]);
/** Arm joints; poses that touch the face are anchored to the head instead of the shoulder. */
const solveArm = (sh: P, side: number, a: ArmSpec, H: Head): [P, P, P] | null => {
  const pts = armPts(sh, side, a);
  if (!pts || !FACE_POSES.has(a.pose)) return pts;
  const r = H.r;
  const hand: P = a.pose === "mouth" ? [H.cx + side * r * 0.3, H.cy + r * 0.55]
    : a.pose === "chin" ? [H.cx + side * r * 0.2, H.cy + r * 0.98]
    : a.pose === "head" ? [H.cx + side * r * 0.92, H.cy - r * 0.62]
    : [H.cx + side * r * 0.78, H.cy - r * 0.42];
  const elbow: P = [Math.max(sh[0] * side, hand[0] * side) * side + side * (a.pose === "head" || a.pose === "salute" ? 70 : 46), (sh[1] + hand[1]) / 2 + (a.pose === "head" ? 10 : 30)];
  return [sh, elbow, hand];
};
export const isFacePose = (p: string) => FACE_POSES.has(p);

export type Rig = { head: Head; torso: ReturnType<typeof torso>; hands: [P | null, P | null]; shoulders: [P, P]; top: number };

export const rigOf = (s: CharSpec, o: DrawOpts = {}): Rig => {
  const cx = CARD_W / 2;
  const lift = s.float ?? 0;
  const hipY = SOLE_Y - s.legs.len - lift;
  const T = torso(cx, hipY + 6, s.body);
  const r = s.head?.r ?? 100;
  const sq = s.head?.squash ?? 1;
  const H: Head = { cx, cy: T.top - r * 0.72 * sq, r, rx: r, ry: r * sq };
  const ts = s.body.shape === "dress" || s.body.shape === "gown" ? 0.12 : 0.18;
  const shY = T.top + T.h * ts;
  const shX = Math.max(T.hw(ts) * 0.9, 26);
  const shoulders: [P, P] = [[cx - shX, shY], [cx + shX, shY]];
  const hands: [P | null, P | null] = [null, null];
  [0, 1].forEach((i) => {
    const a = { ...s.arms[i], pose: o.arms?.[i] ?? s.arms[i].pose };
    const pts = solveArm(shoulders[i], i ? 1 : -1, a, H);
    hands[i] = pts ? pts[2] : null;
  });
  return { head: H, torso: T, hands, shoulders, top: H.cy - H.ry };
};

const resolveExpr = (s: CharSpec, o: DrawOpts): Expr => {
  const base = EXPRESSIONS[o.expr ?? s.expr] ?? EXPRESSIONS.neutral;
  const e: Expr = { ...base, ...(o.expr ? {} : s.exprMod ?? {}) };
  if (s.fx && !o.expr) e.fx = [...(e.fx ?? []), ...s.fx];
  return e;
};

export const drawCharacter = (c: Ctx, s: CharSpec, o: DrawOpts = {}) => {
  const R = rigOf(s, o);
  const H = R.head, T = R.torso;
  const E = resolveExpr(s, o);
  const cx = CARD_W / 2;
  const lift = s.float ?? 0;
  const skin = s.head?.skin ?? "#fbfaf6";

  // contact shadow
  if (o.shadow ?? s.shadow ?? true) fillOnly(c, (c) => ellPath(c, cx, SOLE_Y - 2, Math.max(70, T.w * 0.45) * (lift ? 0.7 : 1), 13), rgba("#2a2030", lift ? 0.1 : 0.16));

  // 1. back items
  for (const b of s.back ?? []) if (b.k !== "parrot" && b.k !== "cat") drawBack(c, b.k, cx, T.top, T.bot, T.w, b.col, b.col2);
  // 2. behind-head parts
  if (s.hat) hatBack(c, H, s.hat);
  if (s.hair) hairBack(c, H, s.hair);
  ears(c, H, s, skin, E);
  // 3. long props held behind the body
  const propAt = (i: 0 | 1, layer: "back" | "front" | "cover") => {
    const ps = i ? s.props?.r : s.props?.l, hp = R.hands[i];
    if (!ps || !hp) return;
    const L = PROP_BACK.has(ps.k) ? "back" : PROP_COVERS_HAND.has(ps.k) ? "cover" : "front";
    // two-handed props are centred between both hands
    const both = ps.k === "barbell" && R.hands[0] && R.hands[1];
    const at: P = both ? [(R.hands[0]![0] + R.hands[1]![0]) / 2, (R.hands[0]![1] + R.hands[1]![1]) / 2] : hp;
    if (L === layer) drawProp(c, ps.k, at, i ? 1 : -1, ps.col, ps.col2);
  };
  propAt(0, "back"); propAt(1, "back");
  // 4. legs
  drawLegs(c, cx, T.bot - 14, SOLE_Y - lift, s.legs, o.walk ?? 0);
  // 5. torso
  drawTorso(c, T, s.body);
  // neck extras that sit on the torso
  for (const x of s.extras ?? []) torsoExtra(c, x.k, T, H, x.col);
  // 6. arms
  const armPtsAll: ([P, P, P] | null)[] = [0, 1].map((i) => {
    const a = { ...s.arms[i], pose: o.arms?.[i] ?? s.arms[i].pose };
    return solveArm(R.shoulders[i], i ? 1 : -1, a, H);
  });
  const poseOf = (i: number) => o.arms?.[i] ?? s.arms[i].pose;
  armPtsAll.forEach((pts, i) => pts && !isFacePose(poseOf(i)) && drawArm(c, pts, s.arms[i], i ? 1 : -1));
  // 7. props held in front, 8. hands, 9. props that cover the hand
  propAt(0, "front"); propAt(1, "front");
  armPtsAll.forEach((pts, i) => pts && !isFacePose(poseOf(i)) && drawHand(c, pts[2], s.arms[i], i ? 1 : -1));
  propAt(0, "cover"); propAt(1, "cover");
  // 10. head
  const fo: FaceOpts = { ...(s.face ?? {}), blink: o.blink, talk: o.talk, look: o.look };
  drawHead(c, H, s, skin, E);
  const mask = s.mask?.style ?? "none";
  if (mask === "ninja") {
    drawMask(c, H, "ninja", s.mask?.col, s.mask?.col2);
    drawEyes(c, H, E, fo);
  } else if (mask === "beak") {
    drawMask(c, H, "beak", s.mask?.col, s.mask?.col2);
    drawEyes(c, H, E, { ...fo, eyeScale: 0.85 });
  } else {
    if (mask === "bandage") drawMask(c, H, "bandage");
    drawEyes(c, H, E, fo);
    drawBlush(c, H, E, fo);
    nose(c, H, s);
    if (s.beard) drawBeard(c, H, s.beard);
    if (!beardHidesMouth(s.beard)) drawMouth(c, H, E, fo);
    if (s.beard) drawMoustache(c, H, s.beard);
    if (mask === "bandana" || mask === "surgical" || mask === "scuba") drawMask(c, H, mask, s.mask?.col, s.mask?.col2);
    headExtras(c, H, s);
  }
  if (s.eyewear) drawEyewear(c, H, s.eyewear.style, s.eyewear.col);
  if (s.hair) hairFront(c, H, s.hair);
  if (s.hat) drawHat(c, H, s.hat);
  // arms that touch the face go over the head
  armPtsAll.forEach((pts, i) => { if (pts && isFacePose(poseOf(i))) { drawArm(c, pts, s.arms[i], i ? 1 : -1); drawHand(c, pts[2], s.arms[i], i ? 1 : -1); } });
  for (const b of s.back ?? []) if (b.k === "parrot" || b.k === "cat") drawBack(c, b.k, cx, T.top, T.bot, T.w, b.col, b.col2);
  if (!o.noFx) drawFx(c, H, E.fx, o.t ?? 0);
  return R;
};

const drawHead = (c: Ctx, H: Head, s: CharSpec, skin: string, E: Expr) => {
  const col = faceTint(skin, E);
  const box: Box = [H.cx - H.rx, H.cy - H.ry, H.cx + H.rx, H.cy + H.ry];
  const g = c.createRadialGradient(H.cx - H.rx * 0.25, H.cy - H.ry * 0.3, H.r * 0.1, H.cx, H.cy, H.r * 1.08);
  g.addColorStop(0, lighten(col, 0.35));
  g.addColorStop(0.6, col);
  g.addColorStop(1, shade(col, 0.86));
  c.save();
  c.beginPath();
  headShape(c, H, s);
  c.fillStyle = g;
  c.fill();
  c.lineWidth = LW;
  c.strokeStyle = INK;
  c.stroke();
  c.restore();
};
const headShape = (c: Ctx, H: Head, s: CharSpec) => {
  const sh = s.head?.shape ?? "round";
  if (sh === "square") rrectPath(c, H.cx - H.rx * 0.95, H.cy - H.ry * 0.9, H.rx * 1.9, H.ry * 1.8, H.r * 0.28);
  else if (sh === "egg") { c.moveTo(H.cx, H.cy - H.ry * 1.08); c.bezierCurveTo(H.cx + H.rx * 0.95, H.cy - H.ry * 1.08, H.cx + H.rx * 1.05, H.cy + H.ry, H.cx, H.cy + H.ry); c.bezierCurveTo(H.cx - H.rx * 1.05, H.cy + H.ry, H.cx - H.rx * 0.95, H.cy - H.ry * 1.08, H.cx, H.cy - H.ry * 1.08); c.closePath(); }
  else if (sh === "wide") ellPath(c, H.cx, H.cy, H.rx * 1.12, H.ry * 0.96);
  else ellPath(c, H.cx, H.cy, H.rx, H.ry);
};
const ears = (c: Ctx, H: Head, s: CharSpec, skin: string, E: Expr) => {
  const e = s.head?.ears ?? "none";
  if (e === "none") return;
  const col = s.head?.earCol ?? faceTint(skin, E);
  for (const k of [-1, 1]) {
    if (e === "pointy") draw(c, (c) => polyPath(c, [[H.cx + k * H.rx * 0.85, H.cy - H.r * 0.25], [H.cx + k * H.rx * 1.55, H.cy - H.r * 0.7], [H.cx + k * H.rx * 0.9, H.cy + H.r * 0.2]]), col, {});
    else draw(c, (c) => ellPath(c, H.cx + k * H.rx * 0.98, H.cy + H.r * 0.02, H.r * (e === "big" ? 0.32 : 0.18), H.r * (e === "big" ? 0.42 : 0.24)), col, {});
  }
};
const nose = (c: Ctx, H: Head, s: CharSpec) => {
  const n = s.head?.nose ?? "none";
  const L = faceLayout(H, s.face);
  const x = H.cx, y = (L.eL[1] + L.m[1]) / 2 + H.r * 0.04, u = L.u;
  switch (n) {
    case "none": return;
    case "dot": dot(c, x, y, 5 * u); return;
    case "button": draw(c, (c) => ellPath(c, x, y, 9 * u, 7 * u), shade(s.head?.skin ?? "#fbfaf6", 0.85), { lw: 3.5 * u }); return;
    case "big": draw(c, (c) => ellPath(c, x, y, 16 * u, 13 * u), shade(s.head?.skin ?? "#fbfaf6", 0.9), { lw: 4 * u }); return;
    case "clown": draw(c, (c) => c.arc(x, y, 16 * u, 0, Math.PI * 2), "#e0322e", { lw: 4 * u }); dot(c, x - 5 * u, y - 5 * u, 4 * u, rgba("#ffffff", 0.8)); return;
    case "long": draw(c, (c) => { c.moveTo(x - 8 * u, y - 22 * u); c.quadraticCurveTo(x + 4 * u, y + 10 * u, x + 34 * u, y + 18 * u); c.quadraticCurveTo(x + 8 * u, y + 24 * u, x - 8 * u, y + 10 * u); c.closePath(); }, s.head?.skin ?? "#fbfaf6", { lw: 4 * u }); dot(c, x + 12 * u, y + 2 * u, 4 * u, "#5a8a3a"); return;
  }
};
const headExtras = (c: Ctx, H: Head, s: CharSpec) => {
  const L = faceLayout(H, s.face), u = L.u;
  for (const x of s.extras ?? []) {
    switch (x.k) {
      case "earrings": for (const k of [-1, 1]) { line(c, [[H.cx + k * H.rx * 0.95, H.cy + H.r * 0.3], [H.cx + k * H.rx * 0.95, H.cy + H.r * 0.48]], 3); draw(c, (c) => c.arc(H.cx + k * H.rx * 0.95, H.cy + H.r * 0.55, 9 * u, 0, Math.PI * 2), x.col ?? "#e6c040", { lw: 3 }); } break;
      case "freckles": for (const k of [-1, 1]) for (let i = 0; i < 3; i++) dot(c, L[k < 0 ? "eL" : "eR"][0] + (i - 1) * 9 * u, L.eL[1] + (24 + (i % 2) * 6) * u, 2.6 * u, "#b77a52"); break;
      case "scar": line(c, [[L.eR[0] - 12 * u, L.eR[1] - 30 * u], [L.eR[0] + 10 * u, L.eR[1] + 28 * u]], 3.5 * u, "#b04a4a"); for (let i = 0; i < 3; i++) line(c, [[L.eR[0] - 10 * u + i * 8 * u, L.eR[1] - 14 * u + i * 16 * u], [L.eR[0] + 2 * u + i * 8 * u, L.eR[1] - 18 * u + i * 16 * u]], 2.5 * u, "#b04a4a"); break;
      case "cheekMark": for (const k of [-1, 1]) line(c, [[H.cx + k * 46 * u, L.eL[1] + 22 * u], [H.cx + k * 62 * u, L.eL[1] + 22 * u]], 6 * u, x.col ?? "#d8312a"); break;
      case "bindi": dot(c, H.cx, L.eL[1] - 30 * u, 6 * u, x.col ?? "#d8312a"); break;
      case "whiskers": for (const k of [-1, 1]) for (let i = -1; i <= 1; i++) line(c, [[H.cx + k * 30 * u, L.m[1] - 12 * u], [H.cx + k * 80 * u, L.m[1] - 18 * u + i * 12 * u]], 2.5 * u); break;
      case "bolt": for (const k of [-1, 1]) draw(c, (c) => rrectPath(c, H.cx + k * H.rx * 1.02 - 10, H.cy + H.r * 0.1, 20, 30, 4), "#9aa0a8", { lw: 3.5 }); break;
      case "earmuffs": for (const k of [-1, 1]) draw(c, (c) => c.arc(H.cx + k * H.rx, H.cy, H.r * 0.28, 0, Math.PI * 2), x.col ?? "#ff7ab0", { lw: 4 }); break;
    }
  }
};
const torsoExtra = (c: Ctx, k: Extra, T: ReturnType<typeof torso>, H: Head, col?: string) => {
  const cx = T.cx, top = T.top;
  switch (k) {
    case "necklace": case "pearls": c.save(); c.beginPath(); c.moveTo(cx - T.hw(0.05) * 0.7, top + 6); c.quadraticCurveTo(cx, top + 70, cx + T.hw(0.05) * 0.7, top + 6); c.setLineDash(k === "pearls" ? [1, 13] : []); c.lineWidth = k === "pearls" ? 11 : 4; c.lineCap = "round"; c.strokeStyle = col ?? (k === "pearls" ? "#f8f4ea" : "#e6c040"); c.stroke(); c.restore(); if (k === "necklace") dot(c, cx, top + 40, 8, col ?? "#e6c040"); break;
    case "chain": c.save(); c.beginPath(); c.moveTo(cx - 40, top + 4); c.quadraticCurveTo(cx, top + 90, cx + 40, top + 4); c.setLineDash([7, 4]); c.lineWidth = 7; c.strokeStyle = col ?? "#e6c040"; c.stroke(); c.restore(); draw(c, (c) => c.arc(cx, top + 60, 14, 0, Math.PI * 2), col ?? "#e6c040", { lw: 3 }); break;
    case "stethoscope": c.save(); c.beginPath(); c.moveTo(cx - 44, top - 4); c.quadraticCurveTo(cx - 52, top + 90, cx - 10, top + 110); c.moveTo(cx + 44, top - 4); c.quadraticCurveTo(cx + 40, top + 60, cx + 18, top + 120); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.restore(); draw(c, (c) => c.arc(cx + 18, top + 128, 13, 0, Math.PI * 2), "#c3c8d0", { lw: 4 }); break;
    case "medal": line(c, [[cx - 30, top], [cx - 30, top + 70]], 7, "#2e5fb8"); draw(c, (c) => c.arc(cx - 30, top + 82, 14, 0, Math.PI * 2), "#f2c230", { lw: 3.5 }); break;
    case "bowtie": draw(c, (c) => { polyPath(c, [[cx, top + 12], [cx - 26, top], [cx - 26, top + 26]]); polyPath(c, [[cx, top + 12], [cx + 26, top], [cx + 26, top + 26]]); }, col ?? "#d8312a", { lw: 3.5 }); dot(c, cx, top + 12, 6, shade(col ?? "#d8312a", 0.8)); break;
    case "scarf": draw(c, (c) => rrectPath(c, cx - T.hw(0.05) - 6, top - 10, T.hw(0.05) * 2 + 12, 34, 14), col ?? "#d8312a", { lw: 4 }); draw(c, (c) => rrectPath(c, cx + 14, top + 10, 30, 90, 8), col ?? "#d8312a", { lw: 4 }); break;
    case "lei": case "garland": for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * (i / 8)); const x = cx - Math.cos(a) * T.hw(0.1) * 0.85, y = top + Math.sin(a) * 50; draw(c, (c) => c.arc(x, y, 11, 0, Math.PI * 2), i % 2 ? col ?? "#ff7ab0" : "#ffd23f", { lw: 2.5 }); } break;
    case "nametag": draw(c, (c) => rrectPath(c, cx + T.hw(0.3) * 0.2, top + T.h * 0.25, 54, 30, 4), WHITE, { lw: 3 }); line(c, [[cx + T.hw(0.3) * 0.2 + 8, top + T.h * 0.25 + 15], [cx + T.hw(0.3) * 0.2 + 46, top + T.h * 0.25 + 15]], 3, "#2e5fb8"); break;
  }
};

/** Render one character to a new canvas (works with any createCanvas-compatible factory). */
export const renderCard = (mk: (w: number, h: number) => any, s: CharSpec, o: DrawOpts = {}) => {
  const cv = mk(CARD_W, CARD_H);
  const c = cv.getContext("2d");
  drawCharacter(c, s, o);
  return cv;
};
