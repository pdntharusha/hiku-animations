// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
import { SHEETS, ALL, POSES } from "./roster";
import { ROLES, describe } from "./meta";
const page = Number(process.argv[2]);
const sh = SHEETS[page - 1];
const chars = ALL.filter((c) => c.sheet === page).map((c) => [String(c.num).padStart(3, "0"), c.id, c.name, ROLES[c.id] ?? "", describe(c)]);
console.log(JSON.stringify({ n: page, title: sh.title, chars }));
