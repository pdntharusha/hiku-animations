// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Story briefs -> characters.
// A brief is a short plain-English description of one character in a story. This module
//  1. matches a brief against the existing cast (reuse when a character already fits), and
//  2. builds a brand-new CharSpec from the brief when nothing fits, using the parts library.
import { CharSpec } from "./character";
import { Shape, Detail, ArmPose, Shoes } from "./body";
import { HairStyle, BeardStyle, Eyewear } from "./headwear";
import { HatStyle } from "./hats";
import { PropKind, BackItem } from "./props";
import { EXPRESSIONS } from "./face";

export type Brief = {
  name: string;            // "Lila"
  look: string;            // free text: "little girl, yellow raincoat, red striped scarf, pigtails"
  role?: string;           // what they do in the story: "builds the snowman"
  props?: string;          // "holds a kettle, basket on her back"
  expr?: string;           // default face (any EXPRESSIONS key) or a word like "grumpy"
  use?: string;            // force reuse of an existing character id, e.g. "021_knight" or "knight"
  base?: string;           // start from an existing character and change it
  id?: string;             // optional slug
};

// ------------------------------------------------------------------ vocabulary
const COLORS: Record<string, string> = {
  red: "#d8312a", crimson: "#b02a2a", maroon: "#8a2a4a", pink: "#f4a8c8", "hot pink": "#e8396a", magenta: "#c0266a", orange: "#f29a2e", saffron: "#f29a2e",
  yellow: "#f2c230", gold: "#e6c040", golden: "#e6c040", mustard: "#d9a441", cream: "#f4efe0", beige: "#d9c9a3", tan: "#d9b98a", khaki: "#c9b48a",
  brown: "#7a4f2a", "dark brown": "#4a3020", chocolate: "#5a3b24", green: "#2a8a5a", "dark green": "#2f7a3a", "light green": "#9fe6c0", lime: "#8fd14f",
  olive: "#6b7a3a", teal: "#2a8a8a", turquoise: "#3cc4c0", blue: "#2e5fb8", "light blue": "#8ab6e0", "sky blue": "#8ab6e0", "royal blue": "#2e5fb8",
  navy: "#24305a", "dark blue": "#24305a", purple: "#7a3aa8", violet: "#7a3aa8", lavender: "#b9a0e8", lilac: "#c9a0d8", black: "#1d1b21", white: "#fbf7ee",
  grey: "#9aa0a8", gray: "#9aa0a8", silver: "#c3c8d0", "dark grey": "#4a4f5a", charcoal: "#2a2a36",
};
const syn = <T extends string>(m: Record<string, T>) => Object.entries(m).sort((a, b) => b[0].length - a[0].length);
const HATS = syn<HatStyle>({
  crown: "crown", tiara: "tiara", laurel: "laurel", "top hat": "topHat", "tophat": "topHat", bicorne: "bicorne", tricorn: "tricorn", "pirate hat": "pirate",
  "cowboy hat": "cowboy", stetson: "cowboy", beret: "beret", "baseball cap": "cap", cap: "cap", "backwards cap": "capBack", "police cap": "policeCap", "sailor hat": "sailorCap",
  "sailor cap": "sailorCap", "pilot cap": "pilotCap", "chef hat": "chef", toque: "chef", "hard hat": "hardHat", "fire helmet": "fireHelmet", "roman helmet": "roman",
  "viking helmet": "viking", "knight helmet": "knight", "spartan helmet": "spartan", "samurai helmet": "kabuto", "nurse cap": "nurse", "head mirror": "headMirror",
  "graduation cap": "mortarboard", mortarboard: "mortarboard", beanie: "beanie", "bobble hat": "bobble", "woolly hat": "bobble", "straw hat": "straw", "witch hat": "witch",
  "wizard hat": "wizard", "jester hat": "jester", "pointed princess hat": "hennin", "feather cap": "featherCap", "wide brim hat": "wideBrim", "wide hat": "wideBrim",
  "safari hat": "pith", "pith helmet": "pith", deerstalker: "deerstalker", bandana: "bandana", headband: "headband", headphones: "headphones", "space helmet": "bubble",
  halo: "halo", "feather headdress": "feathers", "flower crown": "flowerCrown", antennae: "antennae", hood: "hood", veil: "veil", "rice hat": "conical", "conical hat": "conical",
  fez: "fez", turban: "turban", "head wrap": "headwrap", headscarf: "headwrap", "hair bow": "bow", bow: "bow", "flat cap": "flatCap", sombrero: "sombrero",
  fedora: "fedora", "bowler hat": "bowler", "fur hat": "ushanka", ushanka: "ushanka", "sun hat": "sunHat", bonnet: "bonnet", "swim cap": "swimCap", horns: "horns",
  "plumed hat": "plumeHat", "kandyan crown": "kandyan", ves: "ves", bearskin: "bearskin", "visor": "visorCap",
});
const HAIR = syn<HairStyle>({
  bald: "none", "no hair": "none", "short hair": "short", "side part": "side", bob: "bob", "long hair": "long", "flowing hair": "flowing", "curly hair": "curly", curly: "curly",
  "long curly": "longCurly", afro: "afro", "wild hair": "wild", "messy hair": "messy", messy: "messy", spiky: "spiky", bun: "topBun", "hair bun": "topBun", "side bun": "bun",
  pigtails: "pigtails", ponytail: "ponytail", "balding": "sideTufts", tonsure: "tonsure", mohawk: "mohawk", "slicked": "slick", "slick hair": "slick", wig: "wig",
  braids: "braids", plaits: "braids", topknot: "topknot", "buzz cut": "buzz", buzz: "buzz", bangs: "fringe", fringe: "fringe", quiff: "quiff", beehive: "beehive", "widow's peak": "widow",
});
const BEARDS = syn<BeardStyle>({
  "long beard": "long", "curly beard": "curly", "big beard": "full", "full beard": "full", beard: "full", "handlebar moustache": "handlebar", "handlebar mustache": "handlebar",
  "walrus moustache": "moustache", moustache: "moustache", mustache: "moustache", "thin moustache": "pencil", goatee: "goatee", stubble: "stubble", "chin beard": "chin",
  "fu manchu": "fu", "braided beard": "viking",
});
const EYEWEAR = syn<Eyewear>({ sunglasses: "shades", shades: "shades", "round glasses": "round", glasses: "round", spectacles: "round", "square glasses": "square",
  "reading glasses": "halfmoon", aviators: "aviator", monocle: "monocle", "eye patch": "patch", eyepatch: "patch", goggles: "goggles", "eye mask": "mask" });
const PROPS = syn<PropKind>({
  sword: "sword", katana: "katana", axe: "axe", spear: "spear", trident: "trident", staff: "staff", "walking stick": "cane", cane: "cane", crook: "crook", scepter: "scepter",
  wand: "wand", bow: "bow", shield: "shieldRound", scroll: "scroll", book: "book", notebook: "notebook", quill: "quill", pen: "quill", skull: "skull", flask: "flask", potion: "potion",
  apple: "apple", hammer: "hammer", broom: "broom", club: "club", torch: "torch", lantern: "lantern", lamp: "oilLamp", candle: "candle", chalkboard: "chalkboard",
  blackboard: "chalkboard", pointer: "pointer", gavel: "gavel", "magnifying glass": "magnifier", magnifier: "magnifier", microphone: "mic", mic: "mic", megaphone: "megaphone",
  camera: "camera", briefcase: "briefcase", coffee: "coffee", cup: "coffee", "bubble tea": "bubbleTea", phone: "phone", laptop: "laptop", clipboard: "clipboard", syringe: "syringe",
  ladle: "ladle", spatula: "spatula", hose: "hose", jackhammer: "jackhammer", wrench: "wrench", spanner: "wrench", paintbrush: "brush", brush: "brush", palette: "palette",
  "mail bag": "mailbag", mailbag: "mailbag", letter: "letter", envelope: "letter", pitchfork: "pitchfork", telescope: "telescope", lasso: "lasso", rope: "lasso",
  "money bag": "moneyBag", "bag of money": "moneyBag", pan: "goldPan", pickaxe: "pickaxe", sickle: "sickle", fan: "fan", umbrella: "umbrella", "life ring": "lifebuoy",
  lifebuoy: "lifebuoy", "cricket bat": "cricketBat", bat: "cricketBat", football: "football", ball: "football", "tennis racket": "racket", racket: "racket",
  dumbbell: "dumbbell", barbell: "barbell", "fishing rod": "rod", rod: "rod", fish: "fish", knitting: "knitting", lollipop: "lollipop", "ice cream": "icecream", balloon: "balloon",
  teddy: "teddy", "teddy bear": "teddy", flag: "flag", cards: "cards", ankh: "ankh", shuriken: "shuriken", halberd: "halberd", whistle: "whistle", drum: "drum",
  "tea leaf": "teaLeaf", leaf: "teaLeaf", net: "net", "fishing net": "net", "wanted poster": "wantedPoster", poster: "wantedPoster", baton: "baton", sparkler: "sparkler",
  "crystal ball": "crystalBall", orb: "orb", plant: "plant", "potted plant": "plant", tray: "tray", pizza: "pizza", guitar: "guitar", lute: "lute", violin: "violin", map: "map",
  compass: "compass", hourglass: "hourglass", bucket: "bucket", mop: "mop", "paint roller": "paintRoller", trophy: "trophy", medal: "medal", "boxing gloves": "boxingGlove",
  skateboard: "skateboard", flowers: "flowers", bouquet: "flowers", rose: "rose", banana: "banana", "prayer beads": "beads", kettle: "kettle", teapot: "kettle",
  basket: "basket", ruler: "ruler", bell: "bell", bone: "bone",
});
const BACK = syn<BackItem>({ cape: "cape", cloak: "cape", wings: "wings", "angel wings": "wings", "fairy wings": "fairyWings", "bat wings": "batWings", quiver: "quiver",
  backpack: "backpack", "school bag": "backpack", "basket on her back": "basket", "basket on his back": "basket", "basket on back": "basket", parrot: "parrot", tail: "tail",
  "oxygen tank": "tank", jetpack: "jetpack", cat: "cat" });
const EXPR_WORDS: Record<string, string> = { grumpy: "angry", cheerful: "happy", jolly: "laugh", kind: "happy", shy: "embarrassed", nervous: "scared", brave: "determined",
  serious: "bored", calm: "proud", wise: "proud", proud: "proud", evil: "evil", sneaky: "suspicious", sad: "sad", lazy: "sleepy", curious: "thinking", silly: "wink",
  arrogant: "smug", greedy: "evil", excited: "starstruck", angry: "angry", scared: "scared", confused: "confused", happy: "happy", smiling: "grin", loud: "bigGrin" };

// identity words used for matching against the existing cast (generic words are ignored)
const STOP = new Set("a an the and or with of in on to his her their its is are wears wearing holds holding has carrying carries who that very little big small tall short old young man woman boy girl kid child lady guy person people looks look like dressed color colour coloured shirt coat dress hat hair".split(" "));
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9' -]+/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/s$/, ""));

// ------------------------------------------------------------------ matching
export type CastEntry = CharSpec & { num: number; theme?: string; role?: string; story?: string };
/** How many concrete look details a brief gives (colours, hats, hair, beards, props ...). A detailed brief means a new character. */
export const specificity = (b: Brief) => {
  const t = `${b.look} ${b.props ?? ""}`.toLowerCase();
  let n = 0;
  for (const w of Object.keys(COLORS)) if (new RegExp(`\\b${w}\\b`).test(t)) n++;
  for (const list of [HATS, HAIR, BEARDS, EYEWEAR, PROPS, BACK]) for (const [k] of list) if (new RegExp(`\\b${k}\\b`).test(t)) n++;
  return n;
};
export const entryKey = (c: CastEntry) => `${String(c.num).padStart(3, "0")}_${c.id}`;
const entryWords = (c: CastEntry) => new Set(words(`${c.id.replace(/-/g, " ")} ${c.name} ${c.role ?? ""}`));

export type Match = { entry: CastEntry; score: number };
export const matchBrief = (b: Brief, cast: CastEntry[]): Match[] => {
  const bw = words(`${b.name} ${b.look} ${b.role ?? ""}`);
  if (!bw.length) return [];
  return cast.map((c) => {
    const cw = entryWords(c);
    const hits = bw.filter((w) => cw.has(w)).length;
    // the character's own name/id counts double: "doctor" -> 051_doctor
    // how much of the character's own name the brief covers: "doctor" fits 051_doctor better than 029_plague-doctor
    const nw = [...new Set(words(`${c.id.replace(/-/g, " ")} ${c.name}`))];
    const nameCover = nw.length ? nw.filter((w) => bw.includes(w)).length / nw.length : 0;
    return { entry: c, score: Math.min(1, hits / Math.min(bw.length, 4) * 0.6 + nameCover * 0.5) };
  }).filter((m) => m.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
};

const findByRef = (ref: string, cast: CastEntry[]) => cast.find((c) => c.id === ref || entryKey(c) === ref || c.name.toLowerCase() === ref.toLowerCase() || String(c.num) === ref.replace(/^0+/, ""));

// ------------------------------------------------------------------ building a new character
const has = (t: string, ...k: string[]) => k.some((x) => new RegExp(`\\b${x}\\b`, "i").test(t));
/** All colour words in order of appearance, each with the noun that follows it ("red scarf"). */
const colorMentions = (t: string) => {
  const out: { col: string; after: string; at: number }[] = [];
  for (const [w, col] of Object.entries(COLORS).sort((a, b) => b[0].length - a[0].length)) {
    // a colour word, an optional second colour ("red and white"), then up to 3 following words (stops at punctuation)
    const re = new RegExp(`\\b${w}\\b(?:[- ](?:and[- ])?(?:white|black|gold|red|blue|green|yellow|grey|gray)\\b)?((?:[ -][a-z]+){0,3})`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(t))) if (!out.some((o) => Math.abs(o.at - m!.index) < 3)) out.push({ col, after: (m[1] ?? "").toLowerCase().trim(), at: m.index });
  }
  return out.sort((a, b) => a.at - b.at);
};
const pick = <T extends string>(t: string, list: [string, T][]) => { for (const [k, v] of list) if (new RegExp(`\\b${k}\\b`, "i").test(t)) return { key: k, val: v }; return null; };
const pickAll = <T extends string>(t: string, list: [string, T][]) => {
  const out: { key: string; val: T; at: number }[] = [];
  let rest = t;
  for (const [k, v] of list) { const re = new RegExp(`\\b${k}\\b`, "i"); const m = re.exec(rest); if (m) { out.push({ key: k, val: v, at: t.toLowerCase().indexOf(k) }); rest = rest.replace(re, " "); } }
  return out.sort((a, b) => a.at - b.at);
};
const colorFor = (t: string, noun: string, fallback?: string) => {
  const nouns = noun.split("|");
  const m = colorMentions(t).find((c) => c.after.split(/[ -]/).some((w) => nouns.some((n) => w.startsWith(n))));
  return m?.col ?? fallback;
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28);

export type BuildResult = { spec: CharSpec; reused?: CastEntry; base?: CastEntry; notes: string[] };

export const buildFromBrief = (b: Brief, cast: CastEntry[]): BuildResult => {
  const notes: string[] = [];
  if (b.use) {
    const e = findByRef(b.use, cast);
    if (e) return { spec: e, reused: e, notes: [`reused ${entryKey(e)}`] };
    notes.push(`'use: ${b.use}' not found, building new`);
  }
  const t = `${b.look}. ${b.props ?? ""}`.toLowerCase();
  const all = `${t} ${b.role ?? ""}`.toLowerCase();
  const baseRef = b.base ? findByRef(b.base, cast) : undefined;

  // --- who: age / gender / build
  const kid = has(all, "kid", "child", "little girl", "little boy", "girl", "boy", "toddler", "baby", "schoolgirl", "schoolboy") && !has(all, "old", "grandma", "grandpa", "teen", "teenager", "teenage", "young man", "young woman");
  const toddler = has(all, "toddler", "baby", "tiny");
  const old = has(all, "old", "elderly", "grandma", "grandpa", "granny", "grandmother", "grandfather", "aged");
  const female = has(all, "woman", "girl", "lady", "she", "her", "queen", "princess", "grandma", "granny", "mother", "mom", "mum", "aunt", "wife", "daughter", "sister", "witch", "nun", "female");
  const fat = has(all, "fat", "chubby", "round", "plump", "big belly", "stout", "portly", "heavy");
  const strong = has(all, "muscular", "strong", "huge", "giant", "burly", "brawny");
  const thin = has(all, "thin", "skinny", "slim", "lanky", "bony");
  const tall = has(all, "tall", "lanky");
  const short = has(all, "short", "small") && !kid;

  // --- start: an explicit base, else a neutral template for the age/gender
  let s: CharSpec = baseRef ? JSON.parse(JSON.stringify(baseRef)) : {
    id: "", name: "", expr: "happy",
    body: { shape: female ? "dress" : "tunic", w: female ? 210 : 195, h: female ? 290 : 240, col: "#2e5fb8", details: [] },
    legs: { len: female ? 210 : 270, shoes: female ? "heel" : "shoe" },
    arms: [{ pose: "down" }, { pose: "down" }],
  };
  if (baseRef) notes.push(`based on ${entryKey(baseRef as CastEntry)}`);
  s.id = b.id ?? slug(b.name);
  s.name = b.name;
  const body = s.body;
  const details: Detail[] = baseRef ? [...(body.details ?? [])] : [];

  // --- torso shape from clothing words
  let shape: Shape | null = null;
  if (has(t, "saree", "sari", "dress", "gown", "skirt", "frock", "kimono")) shape = has(t, "long dress", "gown", "ball gown") ? "gown" : "dress";
  else if (has(t, "robe", "cloak", "habit", "cassock", "kaftan")) shape = "robe";
  else if (has(t, "coat", "jacket", "suit", "blazer", "raincoat", "overcoat", "tailcoat", "uniform")) shape = "coat";
  else if (has(t, "armor", "armour", "breastplate")) shape = "vtorso";
  else if (has(t, "sheet", "ghost")) shape = "sheet";
  if (shape) body.shape = shape;
  if (fat) { body.shape = has(t, "dress", "saree", "sari", "gown") ? "pear" : "egg"; body.w = 275; body.h = 285; }
  if (strong) { body.shape = "vtorso"; body.w = 285; body.h = 245; }
  if (thin) { body.w = Math.min(body.w, 160); if (body.shape === "tunic") body.shape = "slim"; }
  if (kid) { body.shape = has(t, "dress", "skirt", "frock") ? "dress" : "kid"; body.w = toddler ? 150 : 172; body.h = toddler ? 140 : 180; s.legs.len = toddler ? 125 : 185; s.head = { ...(s.head ?? {}), r: toddler ? 100 : 102 }; }
  else if (!baseRef && body.shape === "dress") { body.h = 290; s.legs.len = 205; }
  if (body.shape === "gown") { body.h = 400; s.legs.len = 140; body.w = 250; }
  if (body.shape === "coat" && !baseRef) { body.h = 280; s.legs.len = 260; }
  if (body.shape === "robe" && !baseRef) { body.h = 300; s.legs.len = 220; body.w = 215; }
  if (tall) { s.legs.len += 40; body.h += 30; }
  if (short) { s.legs.len -= 45; }

  // --- colours: the first colour names the main garment unless it is tied to another noun
  const cm = colorMentions(t);
  const garment = "shirt|coat|jacket|dress|robe|tunic|saree|sari|raincoat|suit|uniform|gown|kimono|top|sweater|jumper|cardigan|vest|hoodie|overalls|apron|cloak|armor|armour|blouse|kurta|frock";
  const ACC = /(hat|cap|scarf|hair|pigtail|ponytail|bun|braid|curl|ribbon|beard|moustache|boot|shoe|belt|bow|sash|helmet|crown|bandana|tie|cape|trouser|pant|skirt|sock|glove|mitten|umbrella|bag|basket|button|apron|stripe|eye|skin|nose)/;
  const main = colorFor(t, garment) ?? cm.find((c) => !c.after || !ACC.test(c.after.split(/[ -]/)[0]))?.col;
  if (main) body.col = main;
  // overalls / pinafores: the colour named goes on the overalls, the shirt underneath keeps its own colour
  if (has(t, "overalls", "dungarees", "pinafore")) body.col = colorFor(t, "shirt|blouse|top|sweater|jumper", "#fbf7ee")!;
  const second = cm.filter((c) => !/(hair|pigtail|ponytail|bun|beard|boot|shoe|skin|eye)/.test(c.after)).map((c) => c.col).find((c) => c !== body.col) ?? "#e6c040";

  // --- clothing details
  const add = (d: Detail) => details.push(d);
  if (has(t, "belt")) add({ k: "belt", y: body.shape === "dress" ? 0.32 : 0.68, col: colorFor(t, "belt", "#5a3b24")!, buckle: "#e6c040" });
  if (has(t, "sash")) add({ k: "sash", col: colorFor(t, "sash", second)!, w: 0.2 });
  if (has(t, "apron")) add({ k: "apron", col: colorFor(t, "apron", "#fbf7ee")!, y0: 0.15, w: 0.75, pocket: true });
  if (has(t, "overalls", "dungarees")) add({ k: "overalls", col: colorFor(t, "overalls|dungarees", "#3a5aa8")! });
  const stripesOn = /(striped|stripes?)((?:[ -][a-z]+){0,2})/.exec(t)?.[2] ?? "";
  const pair = /\b([a-z]+) and ([a-z]+) striped/.exec(t);
  const stripeCol = pair && COLORS[pair[2]] && COLORS[pair[1]] === body.col ? COLORS[pair[2]] : pair && COLORS[pair[1]] && COLORS[pair[1]] !== body.col ? COLORS[pair[1]] : undefined;
  if (has(t, "stripes", "striped") && !/(scarf|sock|hat|cap|tie|ribbon|sash|beanie|flag|umbrella)/.test(stripesOn)) add({ k: "stripes", n: 5, col: stripeCol ?? colorFor(t, "stripe|striped", second === body.col ? "#fbf7ee" : second)!, w: 0.45 });
  if (has(t, "polka dot", "dots", "spotty", "spotted")) add({ k: "pattern", style: "dots", col: second });
  if (has(t, "flower", "floral", "hawaiian")) add({ k: "pattern", style: "flowers", col: "#fbf7ee", col2: second, s: 1.2 });
  if (has(t, "plaid", "tartan", "checked", "checkered", "flannel")) add({ k: "pattern", style: "plaid", col: "#00000055", col2: "#00000055" });
  if (has(t, "star pattern", "stars on")) add({ k: "pattern", style: "stars", col: "#ffd23f", s: 1.5 });
  if (has(t, "patches", "patched", "ragged", "torn", "tattered")) add({ k: "rips" });
  if (has(t, "buttons") || body.shape === "coat" && !has(t, "suit")) add({ k: "buttons", n: 4, col: has(t, "gold buttons", "brass buttons") ? "#e6c040" : "#3a3740", r: 6, y0: 0.2, y1: 0.75 });
  if (has(t, "suit", "blazer", "tuxedo", "tie")) add({ k: "lapels", col: body.col, shirt: "#fbf7ee", tie: has(t, "bow tie") ? undefined : has(t, "tie") ? colorFor(t, "tie", "#d8312a") : undefined, bow: has(t, "bow tie") });
  if (has(t, "bow tie")) (s.extras ??= []).push({ k: "bowtie", col: colorFor(t, "bow", "#d8312a") });
  if (has(t, "collar", "ruff")) add({ k: "collar", style: has(t, "ruff") ? "ruff" : "pointed", col: "#fbf7ee" });
  if (has(t, "vest", "waistcoat")) { add({ k: "panel", x0: -1, x1: -0.26, y0: -0.1, y1: 0.75, col: colorFor(t, "vest|waistcoat", "#5a3b24")! }); add({ k: "panel", x0: 0.26, x1: 1, y0: -0.1, y1: 0.75, col: colorFor(t, "vest|waistcoat", "#5a3b24")! }); }
  if (has(t, "skirt", "sarong", "lungi", "trousers", "pants", "shorts") && body.shape !== "dress") add({ k: "skirt", y: 0.62, col: colorFor(t, "skirt|sarong|lungi|trousers|pants|shorts", "#3a3f6a")!, pleats: has(t, "pleated", "skirt") });
  if (has(t, "hood")) s.hat = { style: "hood", col: colorFor(t, "hood", body.col) };
  if (has(t, "badge", "sheriff star")) add({ k: "emblem", shape: "badge", col: "#f2c230", x: -0.5, y: 0.25, s: 0.7 });
  if (has(t, "number")) { const n = /number\s*(\d+)/.exec(t)?.[1] ?? "7"; add({ k: "number", txt: n, col: "#fbf7ee" }); }
  if (has(t, "zip", "zipper", "hoodie")) add({ k: "zip" });
  if (has(t, "fur collar", "fur trim")) add({ k: "collar", style: "fur", col: "#d9c9a3" });
  if (has(t, "gold trim", "embroidered", "royal")) add({ k: "hem", col: "#e6c040", h: 20, style: "gold" });
  // fabric patterns go underneath aprons, overalls, vests and lapels
  const UNDER = new Set(["stripes", "pattern", "rips"]);
  body.details = [...details.filter((d) => UNDER.has(d.k)), ...details.filter((d) => !UNDER.has(d.k))];

  // --- head parts
  const hat = pick(t, HATS);
  const DARK_OK = new Set(["topHat", "wideBrim", "bicorne", "tricorn", "pirate", "bowler", "gat", "bearskin", "mortarboard", "witch", "veil", "fedora"]);
  if (hat) s.hat = { style: hat.val, col: colorFor(t, hat.key.split(" ").pop()!, undefined) ?? (s.hat?.col && baseRef ? s.hat.col : DARK_OK.has(hat.val) ? undefined : second) };
  if (has(t, "ribbon", "ribbons") && !hat) s.hat = { style: "bow", col: colorFor(t, "ribbon", "#d8312a") };
  const hair = pick(t, HAIR);
  const hairCol = colorFor(t, "hair|curly|curls|ponytail|pigtails|bun|braids|beard|afro|mohawk", undefined) ??
    (has(t, "grey hair", "gray hair", "white hair", "silver hair") || old ? "#d9d6cf" : has(t, "blonde", "blond") ? "#f2c84a" : has(t, "ginger", "redhead") ? "#e0782e" : has(t, "black hair") ? "#1d1b21" : "#3a2a20");
  if (hair) s.hair = { style: hair.val, col: hairCol };
  else if (!baseRef && !s.hair && !has(t, "bald")) s.hair = { style: female ? (kid ? "pigtails" : old ? "topBun" : "long") : kid ? "messy" : old ? "sideTufts" : "short", col: hairCol };
  if (has(t, "bald")) s.hair = old ? { style: "sideTufts", col: hairCol } : undefined;
  const beard = pick(t, BEARDS);
  if (beard && !female) s.beard = { style: beard.val, col: colorFor(t, "beard|moustache|mustache", undefined) ?? (old ? "#d9d6cf" : hairCol) };
  const eye = pick(t, EYEWEAR);
  if (eye) s.eyewear = { style: eye.val };
  else if (old && !baseRef && has(all, "glasses", "wise", "reading")) s.eyewear = { style: "halfmoon" };
  if (has(t, "mask") && has(t, "bandana", "bandit", "robber")) s.mask = { style: "bandana", col: colorFor(t, "bandana|mask", "#c0262d") };
  if (has(t, "ninja", "hooded mask")) s.mask = { style: "ninja", col: "#1d1b21" };
  if (has(t, "pointy ears", "pointed ears", "elf")) s.head = { ...(s.head ?? {}), ears: "pointy" };
  if (has(t, "big nose", "large nose")) s.head = { ...(s.head ?? {}), nose: "big" };
  if (has(t, "long nose", "hooked nose")) s.head = { ...(s.head ?? {}), nose: "long" };
  if (has(t, "red nose", "clown")) s.head = { ...(s.head ?? {}), nose: "clown" };
  const skinWord = /(green|blue|purple|grey|gray|pale)\s+skin/.exec(t)?.[1];
  if (skinWord) s.head = { ...(s.head ?? {}), skin: skinWord === "pale" ? "#eeeaf6" : COLORS[skinWord] ? mixLight(COLORS[skinWord]) : undefined };
  if (has(t, "earrings")) (s.extras ??= []).push({ k: "earrings" });
  if (has(t, "necklace")) (s.extras ??= []).push({ k: "necklace" });
  if (has(t, "pearls")) (s.extras ??= []).push({ k: "pearls" });
  if (has(t, "scarf", "muffler")) (s.extras ??= []).push({ k: "scarf", col: colorFor(t, "scarf|muffler|striped", "#d8312a") });
  if (has(t, "freckles")) (s.extras ??= []).push({ k: "freckles" });
  if (has(t, "bindi", "pottu")) (s.extras ??= []).push({ k: "bindi" });
  if (has(t, "garland", "lei")) (s.extras ??= []).push({ k: "garland" });
  if (has(t, "stethoscope")) (s.extras ??= []).push({ k: "stethoscope" });
  if (has(t, "medal")) (s.extras ??= []).push({ k: "medal" });

  // --- shoes
  const shoe: Shoes | null = has(t, "barefoot", "bare feet") ? "bare" : has(t, "boots", "wellies", "gumboots") ? "boot" : has(t, "sandals", "slippers") ? (has(t, "slippers") ? "slipper" : "sandal") : has(t, "sneakers", "trainers") ? "sneaker" : has(t, "heels") ? "heel" : null;
  if (shoe) { s.legs.shoes = shoe; s.legs.shoeCol = colorFor(t, "boots|wellies|gumboots|sandals|slippers|sneakers|trainers|heels|shoes", shoe === "boot" ? "#5a3b24" : undefined); }
  if (has(t, "ghost", "floating", "floats")) { s.legs = { len: 110, shoes: "none" }; s.float = 30; body.shape = "sheet"; s.arms = [{ pose: "hidden" }, { pose: "hidden" }]; }

  // --- props (first two go to the hands, back items to the back)
  const back = pickAll(`${b.props ?? ""} ${t}`, BACK);
  if (back.length) s.back = back.map((x) => ({ k: x.val, col: colorFor(t, x.key, undefined) }));
  const propText = `${b.props ?? ""} ${t}`.replace(/basket on (her|his) back|basket on back/g, " ");
  const props = pickAll(propText, PROPS).filter((p, i, a) => a.findIndex((q) => q.val === p.val) === i);
  if (props.length || !baseRef) {
    const two = props.slice(0, 2);
    s.props = {};
    const hold: ArmPose[] = two.map((p) => (["staff", "spear", "trident", "pitchfork", "halberd", "broom", "flag", "crook", "rod", "umbrella", "pickaxe", "mop"].includes(p.val) ? "holdUp" : ["shieldRound"].includes(p.val) ? "shield" : "hold"));
    if (two.length === 1) { s.props.r = { k: two[0].val, col: colorFor(t, two[0].key, undefined) }; s.arms = [{ pose: has(all, "confident", "boss", "bossy", "proud", "smug") ? "hip" : "down" }, { pose: hold[0] }]; }
    else if (two.length === 2) { s.props.l = { k: two[0].val, col: colorFor(t, two[0].key, undefined) }; s.props.r = { k: two[1].val, col: colorFor(t, two[1].key, undefined) }; s.arms = [{ pose: hold[0] }, { pose: hold[1] }]; }
    else if (!baseRef) s.arms = [{ pose: has(all, "boss", "proud", "confident") ? "hip" : "down" }, { pose: has(all, "friendly", "cheerful", "waving") ? "wave" : "down" }];
    if (props.length > 2) notes.push(`only two hand props fit: dropped ${props.slice(2).map((p) => p.key).join(", ")}`);
  }

  // --- expression
  const ex = b.expr && (EXPRESSIONS[b.expr] ? b.expr : EXPR_WORDS[b.expr.toLowerCase()]);
  const fromLook = Object.keys(EXPR_WORDS).find((w) => has(all, w));
  s.expr = ex || (fromLook ? EXPR_WORDS[fromLook] : s.expr || "happy");
  if (female && !kid && s.exprMod?.blush === undefined && has(all, "sweet", "kind", "shy", "cute")) s.exprMod = { ...(s.exprMod ?? {}), blush: 0.6 };
  if (kid) s.exprMod = { ...(s.exprMod ?? {}), blush: 0.4 };
  // clothes need a hand on a narrow dress: keep shoulders sensible
  if (body.shape === "dress" && body.w < 180) body.w = 190;
  return { spec: s, base: baseRef as CastEntry | undefined, notes };
};
const mixLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = (v: number) => Math.round(v + (255 - v) * 0.45).toString(16).padStart(2, "0");
  return `#${m(r)}${m(g)}${m(b)}`;
};

/** Every part name the vocabulary knows (shown in the skill so briefs use words the parser understands). */
export const VOCAB = {
  hats: HATS.map(([k]) => k), hair: HAIR.map(([k]) => k), beards: BEARDS.map(([k]) => k), eyewear: EYEWEAR.map(([k]) => k),
  props: PROPS.map(([k]) => k), back: BACK.map(([k]) => k), colors: Object.keys(COLORS), moods: Object.keys(EXPR_WORDS),
};
