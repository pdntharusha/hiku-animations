# Mizo genre playbook (v1, 2026-11-25)

Every daily short picks **one genre row**. The row says which library packs build the world, which light presets fit,
which moving 3D actors are available, and what the set must contain before the plan gate passes (rule L132).
Main characters are always our 2D Mizo cards; the library supplies the world, vehicles, animals and crowds.

| # | Genre | Typical story | World packs (D:\MizoStudio\assets\library) | Moving actors | Presets |
|---|---|---|---|---|---|
| 1 | Village / folk tale | snowman, farmer, baker | quaternius_medieval_village_megakit, kenney_fantasy_town_kit, kaykit_medieval_hexagon, quaternius_stylized_nature_megakit, quaternius_lowpoly_crops_pack | farm animals, birds, dog/cat | winter, spring, summer, golden |
| 2 | Modern town / suburb | neighbours, school, shop | kenney_city_kit_suburban, kenney_city_kit_roads, kenney_car_kit, kenney_mini_market, kaykit_city_builder_bits | cars driving (path follow), dog, Kenney walkers | day, golden |
| 3 | Big city / work / office | boss, loophole, job story | kenney_city_kit_commercial, kenney_modular_buildings, quaternius_lowpoly_buildings_pack, quaternius_lowpoly_public_transport | buses, taxis, posed-human crowds | day, golden, night |
| 4 | Engineering / history paradox | bridge, train, inventor | kenney_train_kit, kenney_city_kit_industrial, kenney_castle_kit, kenney_watercraft_kit | trains on rails, boats | day, golden |
| 5 | Medieval / kings / castles | emperor, knight, siege | kenney_castle_kit, quaternius_medieval_village_megakit, quaternius_fantasy_props_megakit, kaykit_dungeon_remastered | KayKit adventurers + skeletons (armies), horses | day, golden, torch-night |
| 6 | Sea / pirates / islands | shipwreck, treasure | kenney_pirate_kit, kenney_watercraft_kit, quaternius_stylized_nature_megakit (palms, rocks) | boats bobbing, fish, whale, birds | summer, golden |
| 7 | Nature / animals / forest | fox, wolf, lost dog | kenney_nature_kit, quaternius_lowpoly_textured_trees, quaternius_low_poly_nature_pack_1 | all animal packs | spring, summer, golden, winter |
| 8 | Space / sci-fi / future | astronaut, robot | kenney_space_kit, quaternius_sci_fi_essentials_kit, quaternius_lowpoly_spaceships_pack | spaceships, robots | space-night (new preset) |
| 9 | Home / kitchen / family | mum, kid, food chaos | kenney_furniture_kit, quaternius_lowpoly_house_interior_pack, kenney_food_kit, quaternius_low_poly_food_pack | cat, dog | interior-warm (new preset) |
| 10 | Spooky / night / festival | ghost, Halloween, Christmas | kenney_graveyard_kit, kenney_holiday_kit | skeletons, bats/birds | night, winter |
| 11 | Survival / camping | lost hikers, storm | kenney_survival_kit, quaternius_lowpoly_survival_pack, nature packs | animals, campfire fx | golden, night |
| 12 | Toy / kid world | toy cars, playroom race | kenney_toy_car_kit, kenney_furniture_kit | toy cars | interior-warm |

## Set dressing minimums (from the reference grammar: edge density 0.068, never a bare world)
- Foreground layer in ~1/3 of shots (bush, fence, lamp, car bonnet) — `assetkit.place` near the lens, sharp-cut OK.
- Midground: at least 12 dressed props in every set (benches, barrels, signs, carts, parked cars).
- Background: scattered trees/buildings with `assetkit.scatter(..., far_no_shadow=40)` so far scenery never darkens the set (L105).
- One unlabeled sight gag per set (cat on a roof, a car with a sofa strapped on, a snowman wearing a bucket).
- Every vehicle that is "moving" in the story actually moves: path-follow + wheel spin + 1-2 cm body bounce.

## Daily rotation
Do not repeat a genre two days running; cover all 12 rows every 2 weeks. SCORES.csv gains a `genre` column, and the
Director compares scores per genre so the best-performing worlds get more slots.

## New presets still to build (kit backlog)
- `night`: moon key az 200 el 35, lit [0.55,0.62,0.95], shade deep blue, warm emissive windows + lamps with bloom.
- `space-night`: black-violet sky with star cards, rim light cyan, planet disc.
- `interior-warm`: no sun; window area light + 2 warm practicals, fog off, ambient 0.08.
