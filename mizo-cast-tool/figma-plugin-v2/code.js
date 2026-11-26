// Mizo Loader v2
// 1) Fills every rectangle named "img:<file name>" with the picture of the same name (cast packs).
// 2) Files named "board__<Title>.jpg|png" are placed as reference boards on the page "02 · Reference grammar"
//    (created if missing; Starter plan allows 3 pages). Re-running replaces boards with the same title.
figma.showUI(__html__, { width: 440, height: 420 });
let index = new Map();
const BOARD_PAGE = "02 · Reference grammar";
let cursorX = 0, rowY = 0, rowH = 0, placedInRow = 0;
async function buildIndex() {
  await figma.loadAllPagesAsync();
  index = new Map();
  for (const n of figma.root.findAllWithCriteria({ types: ["RECTANGLE"] })) {
    if (!n.name.startsWith("img:")) continue;
    const k = n.name.slice(4);
    if (!index.has(k)) index.set(k, []);
    index.get(k).push(n);
  }
  return index.size;
}
function boardPage() {
  let p = figma.root.children.find((x) => x.name === BOARD_PAGE);
  if (!p) { p = figma.createPage(); p.name = BOARD_PAGE; }
  return p;
}
async function placeBoard(title, bytes) {
  const page = boardPage();
  const old = page.children.filter((n) => n.name === "ref:" + title);
  old.forEach((n) => n.remove());
  const img = figma.createImage(bytes);
  const { width, height } = await img.getSizeAsync();
  const r = figma.createRectangle();
  r.name = "ref:" + title;
  r.resize(width, height);
  r.fills = [{ type: "IMAGE", imageHash: img.hash, scaleMode: "FILL" }];
  if (placedInRow === 4) { rowY += rowH + 120; cursorX = 0; rowH = 0; placedInRow = 0; }
  r.x = cursorX; r.y = rowY; cursorX += width + 120; rowH = Math.max(rowH, height); placedInRow++;
  page.appendChild(r);
}
figma.ui.onmessage = async (msg) => {
  if (msg.type === "init") {
    const slots = await buildIndex();
    figma.ui.postMessage({ type: "ready", slots });
  } else if (msg.type === "batch") {
    let done = 0; const miss = [];
    for (const f of msg.files) {
      const bytes = new Uint8Array(f.bytes);
      if (f.name.startsWith("board__")) { await placeBoard(f.name.slice(7).replace(/_/g, " "), bytes); done++; continue; }
      const nodes = index.get(f.name);
      if (!nodes) { miss.push(f.name); continue; }
      const img = figma.createImage(bytes);
      for (const n of nodes) n.fills = [{ type: "IMAGE", imageHash: img.hash, scaleMode: "FIT" }];
      done++;
    }
    figma.ui.postMessage({ type: "batchDone", done, miss });
  } else if (msg.type === "close") {
    figma.closePlugin("Mizo pictures loaded");
  }
};
