// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Renders: 10 cast sheets, per-character pose sheets (for review) and every pose as its own PNG.
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "fs";
import { CharSpec, drawCharacter, CARD_W, CARD_H } from "./character";
import { SHEETS, ALL, POSES } from "./roster";
import { applyPose } from "./variants";

GlobalFonts.registerFromPath("/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf", "Montserrat");
const OUT = process.argv[2] ?? "out";
const what = process.argv[3] ?? "sheets";
const only = process.argv[4];
mkdirSync(OUT, { recursive: true });

const BG = "#efebe3";
const card = (s: CharSpec, o = {}) => { const cv = createCanvas(CARD_W, CARD_H); drawCharacter(cv.getContext("2d"), s, o); return cv; };
const silhouette = (cv: any) => { const s = createCanvas(CARD_W, CARD_H); const c = s.getContext("2d"); c.drawImage(cv, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = "#6e6a66"; c.fillRect(0, 0, CARD_W, CARD_H); return s; };
const rrect = (c: any, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

if (what === "sheets") {
  SHEETS.forEach((sh, si) => {
    if (only && String(si + 1) !== only) return;
    const cw = 470, ch = 860, W = cw * 5 + 120, H = 140 + ch * 2 + 120 + 260;
    const cv = createCanvas(W, H), c = cv.getContext("2d");
    c.fillStyle = "#14141a"; c.fillRect(0, 0, W, H);
    rrect(c, 20, 20, W - 40, H - 40, 36); c.fillStyle = BG; c.fill();
    c.font = "800 38px Montserrat"; c.fillStyle = "#24222a"; c.textAlign = "left"; c.fillText(`Cast sheet ${String(si + 1).padStart(2, "0")}: ${sh.title}`, 70, 92);
    sh.chars.forEach((s, i) => {
      const col = i % 5, row = Math.floor(i / 5);
      const x = 60 + col * cw, y = 130 + row * (ch + 60);
      c.drawImage(card(s), x - 30, y - 20, cw + 60, (cw + 60) * (CARD_H / CARD_W));
      c.font = "700 24px Montserrat"; c.fillStyle = "#3a3740"; c.textAlign = "center"; c.fillText(s.name, x + cw / 2, y + ch + 34);
    });
    c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 130 + ch + 56); c.lineTo(W - 60, 130 + ch + 56); c.stroke();
    // silhouette strip
    const sy = H - 250;
    rrect(c, 50, sy, W - 100, 190, 20); c.fillStyle = "rgba(255,255,255,0.45)"; c.fill();
    sh.chars.forEach((s, i) => { const sw = 110; c.drawImage(silhouette(card(s, { noFx: true, shadow: false })), 90 + i * ((W - 180) / 10), sy + 10, sw, sw * (CARD_H / CARD_W)); });
    writeFileSync(`${OUT}/sheet_${String(si + 1).padStart(2, "0")}.png`, cv.toBuffer("image/png"));
    console.log("sheet", si + 1);
  });
}

if (what === "poses") {
  // review sheet per character: master + 20 poses
  ALL.forEach((s) => {
    if (only && s.id !== only && String(s.sheet) !== only) return;
    const tw = 240, th = 400, cols = 10, W = tw * cols + 40, H = th * 2 + 120;
    const cv = createCanvas(W, H), c = cv.getContext("2d");
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    c.font = "800 30px Montserrat"; c.fillStyle = "#24222a"; c.textAlign = "left"; c.fillText(`${String(s.num).padStart(3, "0")}  ${s.name}`, 24, 44);
    POSES.forEach((p, i) => {
      const { spec, opts } = applyPose(s, p);
      const x = 20 + (i % cols) * tw, y = 70 + Math.floor(i / cols) * (th + 20);
      c.drawImage(card(spec, opts), x, y, tw, th);
      c.font = "600 17px Montserrat"; c.fillStyle = "#3a3740"; c.textAlign = "center"; c.fillText(`${p.id} ${p.label}`, x + tw / 2, y + th + 6);
    });
    writeFileSync(`${OUT}/poses_${String(s.num).padStart(3, "0")}_${s.id}.png`, cv.toBuffer("image/png"));
  });
  console.log("poses done");
}

if (what === "pngs") {
  // final assets: one transparent PNG per character pose (+ the master pose), 600x1000
  ALL.forEach((s) => {
    if (only && String(s.sheet) !== only) return;
    const dir = `${OUT}/${String(s.num).padStart(3, "0")}_${s.id}`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/00_master.png`, card(s).toBuffer("image/png"));
    POSES.forEach((p) => { const { spec, opts } = applyPose(s, p); writeFileSync(`${dir}/${p.id}_${p.label.toLowerCase().replace(/[^a-z]+/g, "-")}.png`, card(spec, opts).toBuffer("image/png")); });
  });
  console.log("pngs done");
}
