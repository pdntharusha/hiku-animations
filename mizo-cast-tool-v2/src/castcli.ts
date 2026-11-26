// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Story cast tool.
//   node cast.js plan  story_briefs.json                  -> which story characters reuse the cast, which are new
//   node cast.js build story_briefs.json [--out dir]      -> creates the new characters, renders master + 20 poses each,
//                                                           a story cast sheet, pose review sheets and Figma data,
//                                                           and appends the new characters to the registry
//   node cast.js list                                     -> every character (built-in + custom)
// briefs file: { "story": "The Snowman Who Refused to Melt", "characters": [ Brief, ... ] }
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { CharSpec, drawCharacter, CARD_W, CARD_H } from "./character";
import { ALL, POSES } from "./roster";
import { ROLES, describe } from "./meta";
import { applyPose } from "./variants";
import { Brief, CastEntry, matchBrief, buildFromBrief, entryKey, specificity } from "./brief";

GlobalFonts.registerFromPath("/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf", "Montserrat");
const REG = process.env.CAST_REGISTRY ?? `${__dirname}/../data/custom_cast.json`;
type RegEntry = { num: number; story: string; brief: Brief; spec: CharSpec };
const loadReg = (): RegEntry[] => (existsSync(REG) ? JSON.parse(readFileSync(REG, "utf8")) : []);
const saveReg = (r: RegEntry[]) => { mkdirSync(REG.replace(/\/[^/]+$/, ""), { recursive: true }); writeFileSync(REG, JSON.stringify(r, null, 1)); };
const castAll = (): CastEntry[] => [
  ...ALL.map((c) => ({ ...c, role: ROLES[c.id] })),
  ...loadReg().map((r) => ({ ...r.spec, num: r.num, story: r.story, theme: `Story: ${r.story}`, role: r.brief.role })),
];

const [cmd, file, ...rest] = process.argv.slice(2);
const opt = (k: string, d: string) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : d; };
const card = (s: CharSpec, o = {}) => { const cv = createCanvas(CARD_W, CARD_H); drawCharacter(cv.getContext("2d"), s, o); return cv; };
const REUSE_AT = 0.75;

const plan = (briefs: Brief[], cast: CastEntry[]) => briefs.map((b) => {
  const m = matchBrief(b, cast);
  const forced = b.use ? cast.find((c) => c.id === b.use || entryKey(c) === b.use || c.name.toLowerCase() === b.use!.toLowerCase()) : undefined;
  const already = cast.find((c) => c.id === (b.id ?? b.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")) && c.num > 100);
  // reuse a stock character only when the brief is generic ("a doctor"); a detailed look gets its own character
  const generic = specificity(b) < 2;
  const reuse = forced ?? already ?? (!b.base && generic && m[0] && m[0].score >= REUSE_AT ? m[0].entry : undefined);
  return { brief: b, matches: m, reuse };
});

if (cmd === "list") {
  for (const c of castAll()) console.log(`${String(c.num).padStart(3, "0")}  ${c.id.padEnd(22)} ${c.name.padEnd(24)} ${c.story ? "[" + c.story + "]" : c.theme ?? ""}`);
} else if (cmd === "plan" || cmd === "build") {
  const data = JSON.parse(readFileSync(file, "utf8")) as { story: string; characters: Brief[] };
  const cast = castAll();
  const P = plan(data.characters, cast);
  const lines = [`# Cast plan: ${data.story}`, "", "| Story character | Decision | Best existing matches |", "|---|---|---|"];
  for (const p of P) lines.push(`| ${p.brief.name} | ${p.reuse ? `REUSE ${entryKey(p.reuse)}` : p.brief.base ? `NEW (based on ${p.brief.base})` : "NEW"} | ${p.matches.map((m) => `${entryKey(m.entry)} ${m.score.toFixed(2)}`).join(", ") || "none"} |`);
  console.log(lines.join("\n"));
  if (cmd === "build") {
    const out = opt("out", `story_${data.story.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 30)}`);
    mkdirSync(`${out}/cast_pack`, { recursive: true });
    const reg = loadReg();
    let next = Math.max(100, ...cast.map((c) => c.num)) + 1;
    const storyCast: (CastEntry & { isNew: boolean })[] = [];
    const notes: string[] = [];
    for (const p of P) {
      if (p.reuse) { storyCast.push({ ...p.reuse, isNew: false }); continue; }
      const r = buildFromBrief(p.brief, cast);
      const existing = reg.find((e) => e.spec.id === r.spec.id);
      const num = existing?.num ?? next++;
      const entry: RegEntry = { num, story: data.story, brief: p.brief, spec: r.spec };
      if (existing) reg.splice(reg.indexOf(existing), 1, entry); else reg.push(entry);
      storyCast.push({ ...r.spec, num, story: data.story, role: p.brief.role, isNew: true });
      if (r.notes.length) notes.push(`${p.brief.name}: ${r.notes.join("; ")}`);
    }
    saveReg(reg);
    // render the new characters: master + 20 poses each
    const fresh = storyCast.filter((c) => c.isNew);
    for (const c of fresh) {
      const base = entryKey(c);
      writeFileSync(`${out}/cast_pack/${base}__00.png`, card(c).toBuffer("image/png"));
      for (const p of POSES) { const { spec, opts } = applyPose(c, p); writeFileSync(`${out}/cast_pack/${base}__${p.id}.png`, card(spec, opts).toBuffer("image/png")); }
      // review sheet
      const tw = 240, th = 400, cols = 10, W = tw * cols + 40, H = th * 2 + 120;
      const cv = createCanvas(W, H), x = cv.getContext("2d");
      x.fillStyle = "#efebe3"; x.fillRect(0, 0, W, H);
      x.font = "800 30px Montserrat"; x.fillStyle = "#24222a"; x.fillText(`${base}  ${c.name}`, 24, 44);
      POSES.forEach((p, i) => { const { spec, opts } = applyPose(c, p); const px = 20 + (i % cols) * tw, py = 70 + Math.floor(i / cols) * (th + 20); x.drawImage(card(spec, opts), px, py, tw, th); x.font = "600 17px Montserrat"; x.textAlign = "center"; x.fillText(`${p.id} ${p.label}`, px + tw / 2, py + th + 6); x.textAlign = "left"; });
      writeFileSync(`${out}/poses_${base}.png`, cv.toBuffer("image/png"));
    }
    // story cast sheet (everyone in the story, new ones marked)
    const n = storyCast.length, cw = 470, cols = Math.min(5, n), rows = Math.ceil(n / cols);
    const W = cw * cols + 120, H = 150 + rows * 920;
    const cv = createCanvas(W, H), x = cv.getContext("2d");
    x.fillStyle = "#efebe3"; x.fillRect(0, 0, W, H);
    x.font = "800 38px Montserrat"; x.fillStyle = "#24222a"; x.fillText(`Story cast: ${data.story}`, 60, 70);
    storyCast.forEach((c, i) => {
      const px = 60 + (i % cols) * cw, py = 110 + Math.floor(i / cols) * 920;
      x.drawImage(card(c), px - 30, py - 20, cw + 60, (cw + 60) * (CARD_H / CARD_W));
      x.textAlign = "center"; x.font = "700 24px Montserrat"; x.fillStyle = "#3a3740"; x.fillText(c.name, px + cw / 2, py + 878);
      x.font = "600 18px Montserrat"; x.fillStyle = c.isNew ? "#d8312a" : "#55525c"; x.fillText(c.isNew ? `NEW ${entryKey(c)}` : `reused ${entryKey(c)}`, px + cw / 2, py + 906); x.textAlign = "left";
    });
    writeFileSync(`${out}/story_cast.png`, cv.toBuffer("image/png"));
    // data for the Figma section (same frame layout as the main cast)
    const figma = { title: `Story · ${data.story}`, chars: fresh.map((c) => [String(c.num).padStart(3, "0"), c.id, c.name, c.role ?? "", describe(c)]) };
    writeFileSync(`${out}/figma_data.json`, JSON.stringify(figma));
    writeFileSync(`${out}/plan.md`, lines.join("\n") + (notes.length ? `\n\nNotes:\n- ${notes.join("\n- ")}` : "") + "\n");
    console.log(`\nnew: ${fresh.length}, reused: ${storyCast.length - fresh.length} -> ${out}/`);
    if (notes.length) console.log("notes:\n- " + notes.join("\n- "));
  }
} else {
  console.log("usage: cast.js plan|build <briefs.json> [--out dir] | list");
}
