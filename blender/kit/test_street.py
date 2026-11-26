# blender -b --factory-startup --gpu-backend opengl -P test_street.py  -> D:\MizoStudio\assets\library\_tests\street_*.png
import sys, os, math, bpy
sys.path.insert(0, r'D:\MizoStudio\kit')
import mizokit as mk, assetkit as ak
OUT = r'D:\MizoStudio\assets\library\_tests2'; os.makedirs(OUT, exist_ok=True)
mk.setup_scene(res=(720, 1280))
ak.load_catalog()
g = mk.coll('ground')
mk.box(g, mk.toon('grass', '#7fb85a'), (0, 0, -0.05), (200, 200, 0.1))
R = 'kenney_city_kit_roads/'
for i in range(-6, 7):
    ak.place(R + 'road-straight' if ak.find('road-straight', pack='kenney_city_kit_roads') else R + 'road-side', (0, i * 8, 0.01))
S = 'kenney_city_kit_suburban/building-type-'
for i, t in enumerate('abcdefgh'):
    side = -1 if i % 2 == 0 else 1
    ak.place(S + t, (side * 11, (i // 2) * 12 - 18, 0), rot_z=90 if side < 0 else -90)
ak.place('kenney_car_kit/sedan', (-1.6, -2, 0), rot_z=0)
ak.place('kenney_car_kit/taxi', (1.6, 6, 0), rot_z=180)
ak.place('kenney_car_kit/delivery', (1.6, -12, 0), rot_z=180)
ak.place('kenney_city_kit_roads/light-curved', (-4.6, 3, 0), rot_z=90)
ak.place('kenney_city_kit_roads/light-curved', (4.6, -9, 0), rot_z=-90)
ak.scatter('commontree', 14, ((-40, -40), (40, 60)), avoid=[((0, 0), 18)], seed=2, pack='quaternius_stylized_nature_megakit')
ak.scatter('bush', 10, ((-16, -20), (16, 20)), avoid=[((0, 0), 5.5)], seed=5, pack='quaternius_stylized_nature_megakit')
for preset in ['summer', 'golden']:
    mk.apply_preset(preset)
    cam = mk.camera('cam_' + preset, (3.2, -18, 1.7), (-1, 2, 1.6), lens=30)
    mk.render_still(os.path.join(OUT, 'street_%s.png' % preset), cam)
with open(os.path.join(OUT, 'street_done.txt'), 'w') as f: f.write('ok')
