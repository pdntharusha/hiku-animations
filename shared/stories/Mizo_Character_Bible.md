# Mizo Character Bible: 100 characters × 20 poses (+ story characters 101+)

Figma: https://www.figma.com/design/fSv1ypj2jPHTjL1VLrzwK0 ("Mizo Animation Short Video")
- Page "00 · Start here": the style guide (anatomy, torso shapes, the 20 poses, the face library, the palette, the cast overview).
- Page "01 · Cast": 10 sections. Each character has its own frame with its number, name, role, build description, master pose and 20 poses. Story sections follow ("Story · <name>").
- Every picture box is named `img:NNN_id__PP`.
- The pictures go in with the "Mizo Cast Image Loader" plugin and a `cast_pack` folder.

## Style
- Card: 600×1000, transparent, soles at y = 975.
- Proportions: head ≈29%, torso ≈34%, legs ≈41% of the height.
- Head: white round head (r ≈100), skin #fbfaf6. No neck and no nose.
- Face: black oval dot eyes. A big low mouth; grins have a white top-teeth row.
- Outlines: one ink colour, #1d1b21, 7 px.
- Arms and legs: 8.5 px black strokes. Hands are dots; feet are small ovals.
- Clothes: flat colours with a soft upper-left light.
- Expression tints: angry red, sick green, cold blue.

## The 20 poses (same numbers on every character)
01 Neutral · 02 Happy · 03 Grin & wave · 04 Laugh · 05 Smug · 06 Wink & point · 07 In love · 08 Starstruck · 09 Surprised · 10 Shocked · 11 Scared · 12 Sad · 13 Crying · 14 Angry · 15 Furious · 16 Confused · 17 Thinking · 18 Sleepy · 19 Embarrassed · 20 Evil scheme

v2.0.0 of the cast tool has 58 expressions (see `mizo-cast-tool-v2/src/face.ts`).

## Cast (NNN id)
- **01 Ancient world:** 001 pharaoh, 002 nile-queen, 003 senator, 004 centurion, 005 philosopher, 006 viking, 007 gladiator, 008 mummy, 009 spartan, 010 cave-dweller
- **02 Old Asia:** 011 samurai, 012 ninja, 013 kimono-dancer, 014 emperor, 015 steppe-archer, 016 temple-kid, 017 sumo, 018 maharaja, 019 clay-warrior, 020 scholar
- **03 Medieval & Renaissance:** 021 knight, 022 king, 023 queen, 024 princess, 025 jester, 026 friar, 027 witch, 028 blacksmith, 029 plague-doctor, 030 forest-archer
- **04 Famous figures:** 031 napoleon, 032 einstein, 033 lincoln, 034 da-vinci, 035 shakespeare, 036 victoria, 037 beethoven, 038 curie, 039 tesla, 040 newton
- **05 Pirates & Wild West:** 041 pirate-captain, 042 pirate-lass, 043 deckhand, 044 navy-officer, 045 royal-guard, 046 cowboy, 047 sheriff, 048 outlaw, 049 prospector, 050 saloon-singer
- **06 Jobs I:** 051 doctor, 052 nurse, 053 chef, 054 firefighter, 055 police, 056 builder, 057 scientist, 058 teacher, 059 mail-carrier, 060 farmer
- **07 Jobs II:** 061 astronaut, 062 pilot, 063 judge, 064 detective, 065 painter, 066 mechanic, 067 barista, 068 office-worker, 069 reporter, 070 lifeguard
- **08 Everyday people:** 071 schoolboy, 072 schoolgirl, 073 gamer, 074 grandma, 075 grandpa, 076 mom, 077 dad, 078 gym-bro, 079 toddler, 080 tourist
- **09 Fantasy & legends:** 081 wizard, 082 fairy, 083 vampire, 084 zombie, 085 robot, 086 alien, 087 genie, 088 elf, 089 ghost, 090 hero (Captain Bolt)
- **10 Sri Lanka & sports:** 091 kandyan-king, 092 kandyan-dancer, 093 tea-plucker, 094 stilt-fisher, 095 monk, 096 cricketer, 097 footballer, 098 boxer, 099 ballerina, 100 weightlifter
- **Story · The Snowman Who Refused to Melt:** new 101 lila, 102 farmer-bram, 103 baker-mira, 104 villager, 105 lila-noscarf, 106 villager-rosa; reused 051 doctor

Story character specs: `stories/Mizo_custom_cast.json` (copy to `data/custom_cast.json` in the tool so numbers continue).

## Story → characters workflow
1. List every character as a brief in `stories/<name>.json`: `{ name, look, props, role, expr, use?, base? }`.
2. `node build/cast.js plan <file>` shows REUSE or NEW for each character.
3. `node build/cast.js build <file>` renders the master pose and 20 poses of every new character (`cast_pack/`), review sheets and `figma_data.json`, and appends to the registry.
4. Add a "Story · <name>" section in Figma and run the image loader on the new `cast_pack`.
5. Save the updated registry back to `stories/Mizo_custom_cast.json`.
