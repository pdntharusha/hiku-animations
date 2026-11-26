import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "fs";
import { CharSpec, drawCharacter } from "./character";
import { EXPR_NAMES } from "./face";

GlobalFonts.registerFromPath("/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf", "Montserrat");

const base: CharSpec = {
  id: "t", name: "Test", expr: "grin",
  hair: { style: "short", col: "#3a2a20" },
  body: { shape: "tunic", w: 190, h: 230, col: "#2e5fb8", details: [{ k: "belt", y: 0.7, col: "#5a3b24", buckle: "#e6c040" }] },
  legs: { len: 290 },
  arms: [{ pose: "down" }, { pose: "wave" }],
};
const W = 600, H = 1000;
const test: CharSpec[] = [
  base,
  { ...base, id: "v", expr: "furious", hat: { style: "viking" }, beard: { style: "viking", col: "#e0782e" }, body: { shape: "egg", w: 280, h: 300, col: "#7a5236", details: [{ k: "belt", y: 0.62, col: "#3a2a20", buckle: "#e6c040" }] }, legs: { len: 240, shoes: "boot", shoeCol: "#5a3b24" }, arms: [{ pose: "hold" }, { pose: "hold" }], props: { l: { k: "axe" }, r: { k: "shieldRound" } } },
  { ...base, id: "q", expr: "smug", hair: { style: "curly", col: "#e0782e" }, hat: { style: "crown" }, body: { shape: "dress", w: 230, h: 300, col: "#2a8a5a", details: [{ k: "collar", style: "ruff", col: "#fbf7ee" }, { k: "vstripe", w: 0.2, col: "#e6c040" }] }, legs: { len: 200, shoes: "heel" }, arms: [{ pose: "hip" }, { pose: "hold" }], props: { r: { k: "fan" } } },
  { ...base, id: "n", expr: "suspicious", mask: { style: "ninja", col: "#1d1b21" }, body: { shape: "slim", w: 150, h: 260, col: "#22212a", details: [{ k: "belt", y: 0.55, col: "#5a2a6a" }] }, legs: { len: 300 }, arms: [{ pose: "down" }, { pose: "holdHigh" }], props: { r: { k: "shuriken" } } },
  { ...base, id: "p", expr: "neutral", mask: { style: "beak", col2: "#d9c9a3" }, hat: { style: "wideBrim", col: "#1d1b21" }, body: { shape: "gown", w: 240, h: 500, col: "#1d1b21" }, legs: { len: 120 }, arms: [{ pose: "down" }, { pose: "hold" }], props: { r: { k: "cane" } } },
];
const cv = createCanvas(W * test.length * 0.5, H * 0.5);
const c = cv.getContext("2d");
c.fillStyle = "#efebe3"; c.fillRect(0, 0, cv.width, cv.height);
test.forEach((s, i) => { c.save(); c.translate(i * W * 0.5, 0); c.scale(0.5, 0.5); drawCharacter(c, s); c.restore(); });
writeFileSync("/tmp/test_chars.png", cv.toBuffer("image/png"));

// expression grid
const cols = 7, rows = Math.ceil(EXPR_NAMES.length / cols), cell = 260;
const ev = createCanvas(cols * cell, rows * cell);
const e = ev.getContext("2d");
e.fillStyle = "#efebe3"; e.fillRect(0, 0, ev.width, ev.height);
EXPR_NAMES.forEach((n, i) => {
  e.save(); e.translate((i % cols) * cell, Math.floor(i / cols) * cell);
  e.save(); e.scale(0.5, 0.5); e.translate(-300 + cell, -240);
  drawCharacter(e, { ...base, expr: n, hair: undefined, arms: [{ pose: "hidden" }, { pose: "hidden" }] });
  e.restore();
  e.font = "700 22px Montserrat"; e.fillStyle = "#333"; e.textAlign = "center"; e.fillText(n, cell / 2, cell - 14);
  e.restore();
});
writeFileSync("/tmp/test_expr.png", ev.toBuffer("image/png"));
console.log("ok");
