# Mizo 3D asset library (v1, 2026-11-25)

**Where:** `D:\MizoStudio\assets\library\` (one folder per pack, download zips in `_zips`).
**Licence:** every pack is **CC0** (checked on the source page or the LICENSE before download; rule L127). No credit needed, monetised use OK.
**Size:** 91 packs, **6703 models** catalogued (4 with errors, skipped by assetkit), plus 10 Poly Haven sky HDRIs (CC0, 2K) in `polyhaven_skies`.
Animated characters and animals are a separate library: `D:\MizoStudio\assets\animated\` (ANIMATED_ASSETS.md).

## Tools (D:\MizoStudio\kit)
| File | What it does |
|---|---|
| `dl_library.py` | Re-runnable downloader (skips packs marked `_OK`). Extracts only model/texture files (no executables). |
| `lib_catalog.py` | Builds `library_catalog.json` (id, pack, file, dims m, tris, rigged, actions, textured, tags), 160 px thumbnails in `_thumbs`, 8×8 contact sheets in `_sheets` + `sheet_index.json`. ~5 min for the whole library. |
| `assetkit.py` | `find('car')`, `place(id, loc, rot_z, height)`, `scatter(query, n, area, avoid)`: imports once, welds, toon-shades (MizoToon, keeps texture atlases), adds hull ink, real-world scale, shares mesh data between instances. |
| `test_street.py` | Smoke test: a suburban street with cars, lamps, houses, trees in summer + golden presets (`_tests2`). |

## What is in it (by genre)
- **Vehicles:** Kenney car kit (sedan, taxi, police, ambulance, firetruck, delivery, garbage truck, tractors, karts, race cars + loose wheels/debris for crashes), Quaternius cars and public transport (bus, tram), Kenney train kit (111 rail pieces and wagons), watercraft (48 boats), toy cars, spaceships.
- **Nature:** Kenney nature kit (329), Quaternius stylized nature megakit (trees, pines, dead and twisted trees, bushes, flowers, rocks, paths), textured trees, nature pack 1, crops (farm fields).
- **Towns and cities:** Kenney suburban, commercial, industrial, roads (95 road tiles, lamps, signs, poles, bridges), modular buildings, mini market, KayKit city builder, Quaternius buildings pack.
- **History / fantasy:** Quaternius medieval village megakit (176 walls, doors, roofs, stairs), Kenney fantasy town, castle, pirate, graveyard, KayKit medieval hexagon + dungeon, fantasy props megakit.
- **Interiors / food:** Kenney furniture (140), Quaternius house interior (123), Kenney food (200) + Quaternius food (103).
- **Sci-fi:** Kenney space kit (153), Quaternius sci-fi essentials, spaceships.
- **Extras:** survival/camping kits, holiday (Christmas/winter), posed low-poly humans (crowds), Quaternius universal animation library (humanoid clips to retarget), KayKit prototype bits (blockout).

## Packs
| Pack folder | Models | Licence | Source |
|---|---|---|---|
| kaykit_city_builder_bits_10 | 61 | CC0 | github.com/KayKit-Game-Assets |
| kaykit_dungeon_remastered_10 | 406 | CC0 | github.com/KayKit-Game-Assets |
| kaykit_medieval_hexagon_pack_10 | 263 | CC0 | github.com/KayKit-Game-Assets |
| kaykit_prototype_bits_10 | 77 | CC0 | github.com/KayKit-Game-Assets |
| kenney_car_kit | 50 | CC0 | kenney.nl/assets/car-kit |
| kenney_castle_kit | 76 | CC0 | kenney.nl/assets/castle-kit |
| kenney_city_kit_commercial | 41 | CC0 | kenney.nl/assets/city-kit-commercial |
| kenney_city_kit_industrial | 37 | CC0 | kenney.nl/assets/city-kit-industrial |
| kenney_city_kit_roads | 95 | CC0 | kenney.nl/assets/city-kit-roads |
| kenney_city_kit_suburban | 40 | CC0 | kenney.nl/assets/city-kit-suburban |
| kenney_fantasy_town_kit | 167 | CC0 | kenney.nl/assets/fantasy-town-kit |
| kenney_food_kit | 200 | CC0 | kenney.nl/assets/food-kit |
| kenney_furniture_kit | 140 | CC0 | kenney.nl/assets/furniture-kit |
| kenney_graveyard_kit | 91 | CC0 | kenney.nl/assets/graveyard-kit |
| kenney_holiday_kit | 99 | CC0 | kenney.nl/assets/holiday-kit |
| kenney_mini_market | 30 | CC0 | kenney.nl/assets/mini-market |
| kenney_modular_buildings | 108 | CC0 | kenney.nl/assets/modular-buildings |
| kenney_nature_kit | 329 | CC0 | kenney.nl/assets/nature-kit |
| kenney_pirate_kit | 72 | CC0 | kenney.nl/assets/pirate-kit |
| kenney_space_kit | 153 | CC0 | kenney.nl/assets/space-kit |
| kenney_survival_kit | 80 | CC0 | kenney.nl/assets/survival-kit |
| kenney_toy_car_kit | 157 | CC0 | kenney.nl/assets/toy-car-kit |
| kenney_train_kit | 103 | CC0 | kenney.nl/assets/train-kit |
| kenney_watercraft_kit | 46 | CC0 | kenney.nl/assets/watercraft-kit |
| quaternius_fantasy_props_megakit | 94 | CC0 | opengameart.org/content/fantasy-props-megakit |
| quaternius_low_poly_food_pack | 103 | CC0 | opengameart.org/content/low-poly-food-pack |
| quaternius_low_poly_nature_pack_1 | 150 | CC0 | opengameart.org/content/low-poly-nature-pack-1 |
| quaternius_lowpoly_buildings_pack | 102 | CC0 | opengameart.org/content/lowpoly-buildings-pack |
| quaternius_lowpoly_cars | 6 | CC0 | opengameart.org/content/lowpoly-cars |
| quaternius_lowpoly_crops_pack | 102 | CC0 | opengameart.org/content/lowpoly-crops-pack |
| quaternius_lowpoly_house_interior_pack | 123 | CC0 | opengameart.org/content/lowpoly-house-interior-pack |
| quaternius_lowpoly_medieval_buildings | 30 | CC0 | opengameart.org/content/lowpoly-medieval-buildings |
| quaternius_lowpoly_nature_pack | 13 | CC0 | opengameart.org/content/lowpoly-nature-pack |
| quaternius_lowpoly_posed_humans | 28 | CC0 | opengameart.org/content/lowpoly-posed-humans |
| quaternius_lowpoly_public_transport | 12 | CC0 | opengameart.org/content/lowpoly-public-transport |
| quaternius_lowpoly_spaceships_pack | 11 | CC0 | opengameart.org/content/lowpoly-spaceships-pack |
| quaternius_lowpoly_survival_pack | 53 | CC0 | opengameart.org/content/lowpoly-survival-pack |
| quaternius_lowpoly_textured_trees | 45 | CC0 | opengameart.org/content/lowpoly-textured-trees |
| quaternius_medieval_village_megakit | 176 | CC0 | opengameart.org/content/medieval-village-megakit |
| quaternius_sci_fi_essentials_kit | 37 | CC0 | opengameart.org/content/sci-fi-essentials-kit |
| quaternius_stylized_nature_megakit | 68 | CC0 | opengameart.org/content/stylized-nature-megakit |
| quaternius_universal_animation_library | 3 | CC0 | opengameart.org/content/universal-animation-library |
| quaternius_universal_animation_library_2 | 2 | CC0 | opengameart.org/content/universal-animation-library-2 |
| polyhaven_skies | 10 HDRIs | CC0 | polyhaven.com/hdris/skies |

## Wave 2 (2026-11-25 05:45, 50 more CC0 packs)
- **Kenney:** retro urban, racing, platformer, conveyor/factory, mini arena, mini dungeon, prototype, hexagon terrain, mini characters, animated characters 3, blocky characters, cube pets, tower defense, minigolf, space station, marble, roller coaster, pirate pack, modular space, sports, mini skate.
- **Quaternius:** animated animals, animated characters pack, animated fish, animated humans, animated robot + mechs, animated knight + monsters, fantasy trees, two furniture packs, more cars, desert, medieval weapons, pirate, RPG pack + characters, space assets, buildings, medieval village pack, two modular dungeons, modular sci-fi environments + megakit, modular street, ship pack, cute monsters.
- Skipped: 7 Kenney slugs that don't exist (404), and 4 opengameart packs whose licence is not CC0.

## Known gaps / backlog
- Alpha-leaf textures (some Quaternius bushes) render dark red through toonify: add alpha-clip support in `assetkit.toonify`.
- Vehicles are static meshes: add `drive_along(path, speed)` with wheel spin and body bounce.
- New presets for night, space and interiors (see GENRE_PLAYBOOK.md).
- Lamp/streetlight tags come from names like `light-curved`; add a synonyms table (lamp → light).
