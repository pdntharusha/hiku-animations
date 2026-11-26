# Mizo Cast Tool v1: from a story to its characters

Takes a story's characters, reuses stock cast where it fits, builds the missing ones and renders 20 poses each. (v2 with reference-matched faces is in `../mizo-cast-tool-v2`.)

    npm install && npm run build
    node build/cast.js plan  stories/my_story.json   # REUSE or NEW per character
    node build/cast.js build stories/my_story.json   # renders cast_pack/, sheets, figma_data.json
    node build/cast.js list                          # all characters

Briefs: `{ "name", "look" (plain English), "props", "role", "expr", "use"?, "base"? }`. Detailed looks (2+ colours/parts) always become new characters numbered 101+ in `data/custom_cast.json`.
Figma: add a story section on "01 · Cast" and run the Mizo Cast Image Loader plugin (`figma-plugin/`, or `figma-plugin-v2/` which also reads zips and reference boards).
