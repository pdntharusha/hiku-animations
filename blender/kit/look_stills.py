"""Build the snowman set and render look stills (0.5 scale). Run detached:
blender -b --factory-startup --gpu-backend opengl -P look_stills.py -- <outdir>"""
import sys, os, math, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import mizokit as K
import snowman_set as S

out = sys.argv[sys.argv.index("--") + 1]
os.makedirs(out, exist_ok=True)
st = os.path.join(out, "status.json")
try:
    K.status(st, stage="build")
    sc = K.setup_scene(res=(720, 1280))
    R = S.build()
    K.setup_ink(1.4, R["cards"])
    SX, SY = S.SNOWMAN
    hz = R["snowman"]["head_z"]
    shots = [
        # name, preset, season (r_out, r_in), cam pos, target, lens, cards [(key,pose,x,y)]
        ("01_establish", "winter", (5000, -10), (-7, -24, 10), (1, 2, 1.2), 30, [("101_lila", "02", 1.0, -0.9)]),
        ("02_scarf", "winter", (5000, -10), (1.1, -3.9, 1.1), (1.6, 0, 0.95), 35, [("101_lila", "02", 1.05, -0.55)]),
        ("03_ring_aerial", "spring", (42, -10), (0, -95, 80), (0, 5, 0), 30, []),
        ("04_field", "summer", (44, -10), (-17.5, -17.0, 1.4), (-12.5, -8.0, 1.5), 32,
         [("102_farmer-bram", "17", -14.6, -11.6), ("103_baker-mira", "11", -13.2, -10.6)]),
        ("05_torch", "summer", (44, -10), (3.2, -4.6, 1.3), (1.4, -0.3, 1.1), 30,
         [("102_farmer-bram", "15", 0.5, -0.9), ("101_lila", "10", 2.9, -1.7)]),
        ("06_golden", "golden", (44, -10), (0.3, -3.2, 0.95), (1.35, -0.2, 0.85), 35, [("101_lila", "12", 1.0, -0.75)]),
    ]
    times = {}
    for name, preset, (ro, ri), cp, tg, lens, cards in shots:
        K.status(st, stage="still", shot=name, done=list(times))
        K.apply_preset(preset); K.set_season((SX, SY), ro, ri)
        for o in list(R["cards"].objects): bpy.data.objects.remove(o, do_unlink=True)
        cam = K.camera("cam_" + name, cp, tg, lens)
        for key, pose, x, y in cards:
            o = S.add_char(R["cards"], key, pose, x, y)
            K.yaw_to(o, cp)
        t = time.time()
        K.render_still(os.path.join(out, name + ".png"), cam)
        times[name] = round(time.time() - t, 1)
    K.status(st, stage="done", times=times)
except Exception:
    K.status(st, stage="error", err=traceback.format_exc()[-1500:])
