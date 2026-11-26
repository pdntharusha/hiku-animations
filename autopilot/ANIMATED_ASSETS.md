# Mizo animated 3D asset library (downloaded 2026-11-25)

Location on the PC: `D:\MizoStudio\assets\animated\`. The animation list for every model is in `catalog.json` (made by `catalog.py`, headless Blender).

| Pack | Source | Licence | Contents |
|---|---|---|---|
| KayKit Adventurers 1.0 | github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0 | CC0 (commercial OK, no credit needed) | 5 rigged characters (Barbarian, Knight, Mage, Rogue, Rogue_Hooded), each with **76 animations**: idle, walk, run, jump, sit, interact, cheer, hit, death, 1H/2H melee, ranged, spellcasting and more |
| KayKit Skeletons 1.0 | github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0 | CC0 | 4 rigged skeletons (Minion, Mage, Rogue, Warrior), 95 animations |
| KayKit Character Animations 1.2 | opengameart.org/content/kaykit-character-animations | CC0 | 30+ humanoid clips (cheer, dance, block, climbing, dashes, defeat, attacks) for retargeting |
| Quaternius Farm Animals | opengameart.org/node/85047 | CC0 | cow, horse, llama, pig, pug, sheep, zebra; idle, walk, walkSlow, run, jump, death |
| Quaternius Animal Pack Vol.2 | opengameart.org/node/78596 | CC0 | cat, dog, wolf, eagle, piranha; idle, walking, flying, swimming, bite |
| Quaternius 5 Animals | opengameart.org/node/66795 | CC0 | chick, fish, red fox, whale, bird (simple loops) |
| Kenney Animated Characters 1 + 2 | opengameart.org/node/107411, /content/animated-characters-2 | CC0 | rigged humanoid with 4 skins each; idle, jump, run |

Total: **72 model files catalogued** (`catalog.json`: rigged flag, height, every action with its frame range). The download was approved by the user on 2026-11-25 05:07.

## Checked and rejected (licence)
- **GDQuest godot-4-3D-Characters:** the art is CC-BY-NC-SA 4.0 (non-commercial), so it's not allowed on a monetised channel.
- **Bandai Namco mocap dataset and Ubisoft LAFAN1:** both non-commercial or no-derivatives, so not allowed.
- **CMU mocap BVH** (github.com/sfd158/cmu-mocap): free to use, but it's several GB and needs retargeting. Our hero characters are 2D cards, so it's parked until a 3D-rig need appears.

## How to use them in Mizo films (rules)
- Main characters stay **2D Mizo cards** (the brand look). The 3D rigs are for:
  1. background crowds and armies (far, small, toon-shaded, hull ink)
  2. silhouettes, shadows and reflections
  3. **motion reference:** sample an action's timing (for example Cheer or Hit) to time card pose swaps and hops
- On import, replace their materials with `mizokit.toon()` and add `hull_ink`. Scale to 1.75 m (the KayKit Knight is 2.37 m tall).
- Run any extras crowd through plancheck: extras never compete with the speaker (≤ 8 % of frame height each).
- Before adding a new pack: read its LICENSE. Allow only CC0, CC-BY or MIT. Reject NC and ND. Scan for executables or scripts. Then add it to catalog.json.

## Best uses in Mizo films
- **Animals are the biggest win:** a cow at the frozen trough, birds in spring, a horse in a race, a dog in the village. Each is a 3D actor with real walk/run/idle cycles. Toon-shade it and give it hull ink.
- Crowds and armies: KayKit adventurers and skeletons, instanced far away and small.
- Timing reference: the KayKit Cheer, Hit and Defeat clips give natural beat lengths for card pose swaps.
