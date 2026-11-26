// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Style-guide images for the Figma file + the flat PNG pack the Figma plugin loads.
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "fs";
import { CharSpec, drawCharacter, rigOf, CARD_W, CARD_H, SOLE_Y } from "./character";
import { ALL, POSES } from "./roster";
import { applyPose } from "./variants";
import { EXPR_NAMES } from "./face";
import { Shape } from "./body";
import { INK, LIMB, LW } from "./lib";

GlobalFonts.registerFromPath("/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf", "Montserrat");
const OUT = process.argv[2] ?? "pack";
const what = process.argv[3] ?? "all";
mkdirSync(OUT, { recursive: true });
const BG = "#efebe3";
const card = (s: CharSpec, o = {}) => { const cv = createCanvas(CARD_W, CARD_H); drawCharacter(cv.getContext("2d"), s, o); return cv; };
const save = (name: string, cv: any) => writeFileSync(`${OUT}/${name}.png`, cv.toBuffer("image/png"));
const T = (c: any, s: string, x: number, y: number, size: number, w = "700", col = "#24222a", align = "left") => { c.font = `${w} ${size}px Montserrat`; c.fillStyle = col; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y); };

export const EVERYMAN: CharSpec = {
  id: "everyman", name: "Base character", expr: "happy", hair: { style: "short", col: "#3a2a20" },
  body: { shape: "tunic", w: 190, h: 235, col: "#2e5fb8", details: [{ k: "belt", y: 0.72, col: "#5a3b24", buckle: "#e6c040" }] },
  legs: { len: 285 }, arms: [{ pose: "down" }, { pose: "down" }],
};

if (what === "all" || what === "guide") {
  // ---------- anatomy / proportions
  {
    const W = 1800, H = 1250, cv = createCanvas(W, H), c = cv.getContext("2d");
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    T(c, "Anatomy & proportions (600 x 1000 card, soles at y = 975)", 50, 50, 34, "800");
    const ox = 120, oy = 120, k = 1.0;
    c.drawImage(card(EVERYMAN, { noFx: true }), ox, oy, CARD_W * k, CARD_H * k);
    c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 2; c.strokeRect(ox, oy, CARD_W * k, CARD_H * k);
    const R = rigOf(EVERYMAN);
    const H0 = R.head.cy - R.head.ry, H1 = R.head.cy + R.head.ry, B0 = R.torso.top, B1 = R.torso.bot, F = SOLE_Y;
    const bar = (y0: number, y1: number, x: number, col: string, label: string, sub: string) => {
      c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(ox + x, oy + y0); c.lineTo(ox + x, oy + y1); c.stroke();
      for (const y of [y0, y1]) { c.beginPath(); c.moveTo(ox + x - 14, oy + y); c.lineTo(ox + x + 14, oy + y); c.stroke(); }
      T(c, label, ox + x + 30, oy + (y0 + y1) / 2 - 16, 24, "800", col); T(c, sub, ox + x + 30, oy + (y0 + y1) / 2 + 16, 19, "500", "#555");
    };
    const tot = F - H0;
    bar(H0, H1, 640, "#d8312a", `Head  ${Math.round(((H1 - H0) / tot) * 100)}%`, "big round circle, r = 100");
    bar(B0, B1, 640, "#2e5fb8", `Torso  ${Math.round(((B1 - B0) / tot) * 100)}%`, "shape + clothes carry the identity");
    bar(B1, F, 640, "#2bb673", `Legs  ${Math.round(((F - B1) / tot) * 100)}%`, "two thin straight lines");
    const notes = [
      ["HEAD", "Perfect circle (r 88-110). White skin #fbfaf6 with a soft radial shade. No neck: the head overlaps the torso by ~28%. No nose, no ears (except special characters)."],
      ["FACE", "v2: heavy-lidded black eyes, thick tapered brows close above the lid, small mouths (big grins only at peaks), white pin eyes for shock and fury, no blush. 58 expressions."],
      ["OUTLINE", `One ink colour ${INK}. ${LW} px on every shape, round joins. Clothes get a soft light from the upper left and a darker lower-right rim.`],
      ["LIMBS", `Arms and legs are single ${LIMB} px black strokes. Hands = small black dots. Feet = tiny black ovals pointing outwards (or boots/heels/sandals).`],
      ["BODY", "The torso shape is the silhouette: tunic, egg, barrel, dress, gown, coat, v-torso, slim, robe, kid, box, sheet. Hats and props make the rest readable as a black silhouette."],
      ["SIZES", "Adults: legs 230-320, torso 200-330. Kids: head r 98-102, torso 140-190, legs 125-190. Tall = longer legs + taller coat, never a bigger head."],
      ["READABILITY", "Every character must be recognisable as a grey silhouette (see the strip under each cast sheet). Props are held, never floating."],
    ];
    let y = 160;
    for (const [h, t] of notes) {
      T(c, h, 1060, y, 24, "800", "#d8312a");
      c.font = "500 21px Montserrat"; c.fillStyle = "#33313a"; c.textAlign = "left";
      const words = t.split(" "); let line = "", ly = y + 34;
      for (const w of words) { if (c.measureText(line + w).width > 700) { c.fillText(line, 1060, ly); line = ""; ly += 28; } line += w + " "; }
      c.fillText(line, 1060, ly); y = ly + 52;
    }
    save("guide_anatomy", cv);
  }
  // ---------- 20 poses on the base character
  {
    const tw = 300, th = 500, cols = 10, W = tw * cols + 60, H = th * 2 + 200, cv = createCanvas(W, H), c = cv.getContext("2d");
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    T(c, "The 20 standard poses (face + body language) every character has", 40, 50, 34, "800");
    POSES.forEach((p, i) => {
      const { spec, opts } = applyPose(EVERYMAN, p);
      const x = 30 + (i % cols) * tw, y = 90 + Math.floor(i / cols) * (th + 50);
      c.drawImage(card(spec, opts), x, y, tw, th);
      T(c, `${p.id}  ${p.label}`, x + tw / 2, y + th + 8, 21, "800", "#24222a", "center");
      T(c, p.note, x + tw / 2, y + th + 34, 14, "500", "#55525c", "center");
    });
    save("guide_poses", cv);
  }
  // ---------- full face library
  {
    const cols = 9, cell = 220, rows = Math.ceil(EXPR_NAMES.length / cols), W = cols * cell + 40, H = rows * (cell + 40) + 100, cv = createCanvas(W, H), c = cv.getContext("2d");
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    T(c, `Face library v2: ${EXPR_NAMES.length} expressions (the 20 poses use these)`, 30, 46, 30, "800");
    const head: CharSpec = { ...EVERYMAN, hair: undefined, arms: [{ pose: "hidden" }, { pose: "hidden" }] };
    EXPR_NAMES.forEach((n, i) => {
      const x = 20 + (i % cols) * cell, y = 90 + Math.floor(i / cols) * (cell + 40);
      const R = rigOf(head);
      const sc = 0.78, cx = R.head.cx, cy = R.head.cy;
      c.save(); c.beginPath(); c.rect(x, y, cell, cell); c.clip();
      c.translate(x + cell / 2 - cx * sc, y + cell / 2 + 6 - cy * sc); c.scale(sc, sc);
      drawCharacter(c, head, { expr: n, shadow: false }); c.restore();
      T(c, n, x + cell / 2, y + cell + 16, 19, "700", "#24222a", "center");
    });
    save("guide_faces", cv);
  }
  // ---------- body shapes
  {
    const shapes: [Shape, number, number, number][] = [["tunic", 190, 235, 285], ["egg", 280, 290, 235], ["barrel", 320, 290, 205], ["pear", 230, 260, 250], ["dress", 220, 300, 200], ["gown", 260, 420, 120], ["coat", 190, 310, 280], ["robe", 220, 310, 200], ["vtorso", 250, 235, 265], ["slim", 150, 270, 300], ["bulb", 220, 220, 260], ["kid", 160, 160, 170], ["box", 210, 230, 265], ["sheet", 230, 270, 110]];
    const tw = 260, W = tw * 7 + 60, H = 2 * 470 + 120, cv = createCanvas(W, H), c = cv.getContext("2d");
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    T(c, "Torso shapes (the silhouette starts here)", 30, 46, 32, "800");
    shapes.forEach(([sh, w, h, len], i) => {
      const s: CharSpec = { ...EVERYMAN, expr: "neutral", hair: undefined, body: { shape: sh, w, h, col: "#9aa6c0" }, legs: { len, shoes: sh === "sheet" ? "none" : "shoe" }, float: sh === "sheet" ? 30 : 0 };
      const x = 30 + (i % 7) * tw, y = 80 + Math.floor(i / 7) * 470;
      c.drawImage(card(s), x, y, tw, tw * 1.6667);
      T(c, sh, x + tw / 2, y + tw * 1.6667 + 4, 22, "800", "#24222a", "center");
    });
    save("guide_bodies", cv);
  }
  // ---------- palette
  {
    const sw: [string, string][] = [["Ink", "#1d1b21"], ["Skin", "#fbfaf6"], ["Sheet BG", "#efebe3"], ["Red", "#d8312a"], ["Royal blue", "#2e5fb8"], ["Navy", "#24305a"], ["Gold", "#e6c040"], ["Green", "#2a8a5a"], ["Leaf", "#2bb673"], ["Orange", "#f29a2e"], ["Purple", "#7a3aa8"], ["Pink", "#f4a8c8"], ["Brown", "#7a4f2a"], ["Dark brown", "#3a2a20"], ["Steel", "#9aa0a8"], ["Blush", "#f4a3ad"], ["Angry tint", "#ef4a3c"], ["Sick tint", "#9fdc7a"], ["Cold tint", "#a9cdf5"], ["Mouth", "#4a1620"]];
    const W = 1800, H = 520, cv = createCanvas(W, H), c = cv.getContext("2d");
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    T(c, "Palette (flat colours, soft shading is added automatically)", 30, 46, 32, "800");
    sw.forEach(([n, col], i) => {
      const x = 30 + (i % 10) * 176, y = 90 + Math.floor(i / 10) * 210;
      c.fillStyle = col; c.beginPath(); c.roundRect(x, y, 150, 120, 16); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
      T(c, n, x, y + 145, 19, "800"); T(c, col, x, y + 172, 17, "500", "#55525c");
    });
    save("guide_palette", cv);
  }
  console.log("guide done");
}

if (what === "all" || what === "pack") {
  ALL.forEach((s) => {
    const base = `${String(s.num).padStart(3, "0")}_${s.id}`;
    writeFileSync(`${OUT}/${base}__00.png`, card(s).toBuffer("image/png"));
    POSES.forEach((p) => { const { spec, opts } = applyPose(s, p); writeFileSync(`${OUT}/${base}__${p.id}.png`, card(spec, opts).toBuffer("image/png")); });
  });
  console.log("pack done");
}
