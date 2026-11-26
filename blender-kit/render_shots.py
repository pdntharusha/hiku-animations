"""Frame-by-frame shot renderer (resume-safe).
blender -b --factory-startup --gpu-backend opengl -P render_shots.py -- <day_dir> <plan.json> [scale] [only_frames csv]
Reads plan.json: {"fps":30,"frames":N,"shots":[...]} and writes <day_dir>/frames/f_00001.png ...
Every rule-bound choice is tagged with its lesson id.
"""
import sys, os, math, json, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
import mizokit as K
import importlib
S = importlib.import_module(os.environ.get("MIZO_SET", "snowman_set"))
import camkit as CK

args = sys.argv[sys.argv.index("--") + 1:]
day, plan_path = args[0], args[1]
scale = float(args[2]) if len(args) > 2 else 1.0
only = [int(v) for v in args[3].split(",")] if len(args) > 3 and args[3] else None
plan = json.load(open(plan_path))
frames_dir = os.path.join(day, os.environ.get("MIZO_FRAMES") or ("frames" if scale == 1.0 else "frames_%d" % int(scale * 100)))
os.makedirs(frames_dir, exist_ok=True)
st = os.path.join(frames_dir, "status.json")

def ease(t, kind):
    t = max(0.0, min(1.0, t))
    if kind == "glide": return t * t * t * (t * (t * 6 - 15) + 10)       # smootherstep
    if kind == "burst": return 1 - (1 - t) ** 3                           # ease-out
    return t                                                              # linear creep (push)

def lerp(a, b, t): return [x + (y - x) * t for x, y in zip(a, b)]

try:
    K.status(st, stage="build")
    res = (int(1440 * scale) // 2 * 2, int(2560 * scale) // 2 * 2)       # L005 explicit size
    sc = K.setup_scene(res=res)
    sc.eevee.taa_render_samples = plan.get("samples", 16)
    R = S.build()
    if R.get("inked"):
        pass                                                              # set module inked its own objects
    elif plan.get("ink", "hull") == "freestyle":
        K.setup_ink(2.6 * scale, R["cards"])
    else:   # L108: GPU inverted-hull ink, ~10x faster than Freestyle at 2K
        skip = {"Plane", "fx"}
        objs = [o for c in ("world", "props") for o in K.coll(c).objects
                if o.type == "MESH" and o.data.materials and o.data.materials[0].name not in ("ground", "rise", "soil", "ice", "window")]
        K.hull_ink(objs, px_at_6m=4.6 * scale)
    SX, SY = getattr(S, "SNOWMAN", (0.0, 0.0))
    cam = K.camera("CAM", (0, -10, 2), (0, 0, 1), 32)
    sc.camera = cam
    FX = S.build_fx(R)
    chars = {}
    def char_obj(key, slot):
        name = "%s#%s" % (key, slot)
        if name not in chars:
            o = K.card(R["cards"], "%s\\%s__00.png" % (S.CAST, key), name)
            blob = K.contact_blob(R["cards"], (0, 0, 0), r=0.3)
            chars[name] = (o, blob)
        return chars[name]

    # camera/framing audit before any frame is rendered (camkit; lessons L114, L017)
    issues = CK.audit_plan(plan, ground=S.ground_z)
    json.dump(issues, open(os.path.join(frames_dir, "audit.json"), "w"), indent=1)
    hard = {k: [m for m in v if "head out of frame" in m and k not in plan.get("audit_waive", [])] for k, v in issues.items()}
    hard = {k: v for k, v in hard.items() if v}
    if hard and not os.environ.get("MIZO_FORCE"):
        K.status(st, stage="audit_failed", issues=hard); raise SystemExit("audit failed")
    total = plan["frames"]; done = 0; t0 = time.time()
    todo = only or list(range(1, total + 1))
    tim = {"state": 0.0, "render": 0.0}
    for f in todo:
        ts0 = time.time()
        path = os.path.join(frames_dir, "f_%05d.png" % f)
        if os.path.exists(path) and os.path.getsize(path) > 1000: continue   # L006 resume
        shot = next(s for s in plan["shots"] if s["f0"] <= f <= s["f1"])
        n = max(1, shot["f1"] - shot["f0"]); u = (f - shot["f0"]) / n; lf = f - shot["f0"]
        # look
        K.apply_preset(shot["preset"])
        if "sun" in shot:
            a0, a1 = shot["sun"]; K.set_sun(a0[0] + (a1[0] - a0[0]) * u, a0[1] + (a1[1] - a0[1]) * u)
        if "season" in shot:
            so, si = lerp(shot["season"][0], shot["season"][-1], ease(u, shot.get("season_ease", "glide")))
            K.set_season((SX, SY), so, si)
        # camera
        c = shot["cam"]; e = ease(u, c.get("ease", "push"))
        pos = lerp(c["a"][0], c["b"][0], e); tgt = lerp(c["a"][1], c["b"][1], e)
        cam.data.lens = c["a"][2] + (c["b"][2] - c["a"][2]) * e
        gi = shot.get("glide_in", 0)
        if gi and lf < gi:
            prev = next((p for p in plan["shots"] if p["f1"] == shot["f0"] - 1), None)
            if prev:
                pc = prev["cam"]; g = ease(lf / gi, "glide")
                pos = lerp(pc["b"][0], pos, g); tgt = lerp(pc["b"][1], tgt, g)
                cam.data.lens = pc["b"][2] + (cam.data.lens - pc["b"][2]) * g
        cam.location = pos; K.look_at(cam, tgt)
        roll = c.get("roll", 0.0)
        kick = 0.0
        for kf in shot.get("kicks", []):                                   # flip-shake decaying over 7 f
            d = lf - kf
            if 0 <= d < 7: kick = (1 if d % 2 == 0 else -1) * 0.8 * (1 - d / 7)
        if roll or kick: cam.rotation_euler.rotate_axis("Z", math.radians(roll + kick))
        if hasattr(S, "pre_fx"): S.pre_fx(FX, R, shot, lf, u)            # e.g. cars, which characters can ride
        # characters
        for (o, b) in chars.values(): o.hide_render = b.hide_render = True
        for i, ch in enumerate(shot.get("chars", [])):
            o, b = char_obj(ch["key"], ch.get("slot", i))
            pose = "00"
            for start, p in ch["poses"]:
                if lf >= start: pose = p
            mat = K.card_material("%s\\%s__%s.png" % (S.CAST, ch["key"], pose))
            if o.data.materials[0] != mat: o.data.materials[0] = mat
            x0, y0 = ch["at"]; x1, y1 = ch.get("to", ch["at"])
            wt = ease((lf - ch.get("walk", [0, n])[0]) / max(1, ch.get("walk", [0, n])[1] - ch.get("walk", [0, n])[0]), "glide") if "to" in ch else 0
            x, y = x0 + (x1 - x0) * wt, y0 + (y1 - y0) * wt
            walking = "to" in ch and 0 < wt < 1
            bob = abs(math.sin(lf * math.pi / 8)) * 0.06 if walking else (math.sin(lf * 0.21 + i) * 0.008 if ch.get("idle", True) else 0)
            hop = 0.0
            for hf in ch.get("hops", []):
                d = lf - hf
                if 0 <= d < 10: hop = math.sin(d / 10 * math.pi) * 0.12
            z = S.ground_z(x, y)
            if "ride" in ch and ch["ride"] in R.get("car_pos", {}):         # sit in a moving car
                cx_, cy_, cz_, _ = R["car_pos"][ch["ride"]]; ox_, oy_, oz_ = ch.get("seat", (0, 0, 0.0))
                x, y, z = cx_ + ox_, cy_ + oy_, cz_ + oz_; bob = 0.0
            o.location = (x, y, z + bob + hop); K.yaw_to(o, cam.location)

            sx_, sz_ = CK.pose_squash(lf, [p[0] for p in ch["poses"][1:]])       # hide pose-swap pops
            sk_ = ch.get("scale", 1.0); o.scale = (sx_ * sk_, sk_, sz_ * sk_)
            if walking: o.rotation_euler[1] = math.radians(3) * (1 if x1 > x0 else -1)
            b.location = (x, y, z + 0.015)
            o.hide_render = False; b.hide_render = "ride" in ch
            K.set_card_light(o, shot["preset"])
        # snowman + effects
        S.apply_fx(FX, R, shot, lf, u)
        sc.render.filepath = path
        ts1 = time.time(); tim["state"] += ts1 - ts0
        bpy.ops.render.render(write_still=True)
        tim["render"] += time.time() - ts1
        done += 1
        if os.environ.get("MIZO_DEBUG"):
            dbg = {n: [list(map(lambda v: round(v, 2), o.location)), o.hide_render] for n, (o, b) in chars.items()}
            json.dump({"frame": f, "shot": shot["id"], "cam": [round(v, 2) for v in cam.location], "chars": dbg}, open(os.path.join(frames_dir, "debug_%05d.json" % f), "w"))
        K.status(st, stage="render", frame=f, done=done, todo=len(todo), spf=round((time.time() - t0) / done, 2), state_s=round(tim["state"] / done, 2), render_s=round(tim["render"] / done, 2))
    K.status(st, stage="done", spf=round((time.time() - t0) / max(1, done), 2), done=done, state_s=round(tim["state"] / max(1, done), 2), render_s=round(tim["render"] / max(1, done), 2))
except Exception:
    K.status(st, stage="error", err=traceback.format_exc()[-2000:])
