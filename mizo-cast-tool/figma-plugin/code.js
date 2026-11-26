// Fills every rectangle named "img:<file name>" with the PNG of the same name.
figma.showUI(__html__, { width: 440, height: 390 });
let index = new Map();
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
figma.ui.onmessage = async (msg) => {
  if (msg.type === "init") {
    const slots = await buildIndex();
    figma.ui.postMessage({ type: "ready", slots });
  } else if (msg.type === "batch") {
    let done = 0; const miss = [];
    for (const f of msg.files) {
      const nodes = index.get(f.name);
      if (!nodes) { miss.push(f.name); continue; }
      const img = figma.createImage(new Uint8Array(f.bytes));
      for (const n of nodes) n.fills = [{ type: "IMAGE", imageHash: img.hash, scaleMode: "FIT" }];
      done++;
    }
    figma.ui.postMessage({ type: "batchDone", done, miss });
  } else if (msg.type === "close") {
    figma.closePlugin("Mizo cast pictures loaded");
  }
};
