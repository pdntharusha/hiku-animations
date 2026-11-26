"""V002 'The Physicist Who Invented the Speed Bump': campus road (Hoyt Drive) + Brookings Hall,
Compton's office, reactor pile corner, driving cars that roll over / jump the hump.
Interface used by render_shots.py: CAST, ground_z, build() -> R, build_fx(R), pre_fx(fx,R,shot,lf,u), apply_fx(...).
Coordinates: road along X at y=0 (8 m wide); hall front at y=22; hump at x=HUMP_X; camera side is -Y.
Office at x=OFF (interior), reactor corner at x=LAB.
"""
import bpy, bmesh, math, random, os, sys
from mathutils import Vector
import mizokit as K
import assetkit as AK

CAST = r"D:\MizoStudio\cast\v002\cast_pack"
PAGES = r"D:\MizoStudio\days\2026-11-26_V002\pages"
HUMP_X, HUMP_W, HUMP_H = 0.0, 3.2, 0.32
OFF = 200.0         # office centre x (y=0); window wall at y=+4 looks onto a painted campus backdrop
LAB = 240.0
G = 9.8 / 900.0     # m per frame^2 at 30 fps

def ground_z(x, y): return 0.0

def hump_h(x, xc=HUMP_X, w=HUMP_W, h=HUMP_H):
    d = (x - xc) / (w / 2)
    return h * math.cos(d * math.pi / 2) ** 2 if abs(d) < 1 else 0.0

def _hump_mesh(c, mat, xc, w, h, y0=-4.0, y1=4.0, name="hump"):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); n = 20
    rows = []
    for yy in (y0, y1):
        row = []
        for i in range(n + 1):
            x = xc - w / 2 + w * i / n
            row.append(bm.verts.new((x, yy, hump_h(x, xc, w, h) + 0.012)))
        rows.append(row)
    for i in range(n):
        bm.faces.new((rows[0][i], rows[0][i + 1], rows[1][i + 1], rows[1][i]))
    # end caps
    for row, flip in ((rows[0], True), (rows[1], False)):
        base = [bm.verts.new((v.co.x, v.co.y, 0.012)) for v in row]
        for i in range(n):
            f = (row[i], row[i + 1], base[i + 1], base[i])
            bm.faces.new(f[::-1] if flip else f)
    bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); me.materials.append(mat); c.objects.link(o)
    return o

def _hall(W, M, x0, y0):
    """Collegiate-gothic red-granite hall with a central arched tower (Brookings-like, simplified)."""
    parts = []
    L, D, H = 64.0, 12.0, 13.0
    parts.append(K.box(W, M["granite"], (x0, y0 + D / 2, H / 2), (L, D, H)))
    parts.append(K.box(W, M["granite_dark"], (x0, y0 + D / 2, H + 0.4), (L + 0.6, D + 0.6, 0.8)))       # cornice
    for i in range(-15, 16):                                                                           # battlements
        parts.append(K.box(W, M["granite"], (x0 + i * 2.1, y0 + 0.3, H + 1.3), (1.1, 0.6, 1.0)))
    # tower
    TW, TH = 15.0, 27.0
    parts.append(K.box(W, M["granite"], (x0, y0 + D / 2 - 0.8, TH / 2), (TW, D + 1.6, TH)))
    for sx in (-1, 1):
        parts.append(K.box(W, M["granite_dark"], (x0 + sx * (TW / 2 + 0.3), y0 - 0.6, TH / 2 + 1), (1.4, 1.4, TH + 2)))   # buttress turrets
        parts.append(K.cyl(W, M["slate"], (x0 + sx * (TW / 2 + 0.3), y0 - 0.6, TH + 2.6), 1.0, 2.6, verts=8, r2=0.05))
    for i in range(-3, 4):
        parts.append(K.box(W, M["granite"], (x0 + i * 2.0, y0 - 1.0, TH + 0.6), (1.0, 0.6, 1.2)))
    # arch: dark recess + lighter frame
    parts.append(K.box(W, M["arch_dark"], (x0, y0 - 0.85, 4.5), (6.0, 0.3, 9.0)))
    parts.append(K.cyl(W, M["arch_dark"], (x0, y0 - 0.85, 9.0), 3.0, 0.3, verts=24, rot=(math.pi / 2, 0, 0)))
    parts.append(K.box(W, M["stone_trim"], (x0, y0 - 0.95, 12.6), (8.0, 0.3, 0.6)))
    # windows: rows on the wings, tall on the tower
    for sx in (-1, 1):
        for k in range(10):
            x = x0 + sx * (10.5 + k * 2.2)
            for z in (3.4, 8.2):
                parts.append(K.box(W, M["stone_trim"], (x, y0 - 0.05, z), (1.5, 0.15, 2.9)))
                parts.append(K.box(W, M["glass"], (x, y0 - 0.12, z), (1.1, 0.15, 2.5)))
    for z in (15.0, 20.0):
        for sx in (-1, 1):
            parts.append(K.box(W, M["glass"], (x0 + sx * 3.2, y0 - 1.0, z), (1.4, 0.2, 3.4)))
    # steps
    for k in range(3):
        parts.append(K.box(W, M["stone_trim"], (x0, y0 - 1.6 - k * 0.6, 0.15 + (2 - k) * 0.15), (9 + k, 0.6, 0.3 + (2 - k) * 0.3)))
    return parts

def _page_material(name, png, mood="#fffaf0"):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission")
    tx = nt.nodes.new("ShaderNodeTexImage")
    try: tx.image = bpy.data.images.load(png)
    except Exception: pass
    nt.links.new(tx.outputs["Color"], em.inputs["Color"]); em.inputs["Strength"].default_value = 0.92
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m

def build():
    rnd = random.Random(11)
    W = K.coll("world"); P = K.coll("props"); C = K.coll("cards")
    M = dict(
        lawn=K.toon("lawn", "#6fae4a", shade=(0.55, 0.62, 0.72, 1)),
        asphalt=K.toon("asphalt", "#55575f", shade=(0.6, 0.62, 0.78, 1)),
        line=K.toon("roadline", "#f2e9d0"),
        curb=K.toon("curb", "#c9c3b6"),
        walk=K.toon("sidewalk", "#d8d0c0"),
        hump=K.toon("hump", "#e8b23a", shade=(0.62, 0.55, 0.72, 1)),
        hump_paint=K.toon("hump_paint", "#f2c230"),
        granite=K.toon("granite", "#b9765f"), granite_dark=K.toon("granite_dark", "#8e5546"),
        stone_trim=K.toon("stone_trim", "#e3d4bd"), slate=K.toon("slate", "#4b5266"),
        arch_dark=K.toon("arch_dark", "#3a2f35", shade=(0.7, 0.7, 0.8, 1)),
        glass=K.toon("glass", "#3c5f86", shade=(0.6, 0.65, 0.8, 1)),
        path=K.toon("path", "#d9c79f"),
        wood=K.toon("panel_wood", "#8a5a36"), wall=K.toon("office_wall", "#e6d8bc"),
        floor=K.toon("office_floor", "#9b6a43"), rug=K.toon("rug", "#8d2f36"),
        frame=K.toon("frame", "#c49a3a"), paper=K.toon("paper", "#f6f0e2"),
        graphite=K.toon("graphite", "#2f3036", shade=(0.65, 0.65, 0.8, 1)), concrete=K.toon("concrete", "#a9a59d"),
        backdrop=K.unlit("window_view", "#a8cdea", 1.0),
        glow=K.unlit("pile_glow", "#ffb45c", 1.2),
    )
    ink = []
    # ---------------- campus
    ink.append(K.box(W, M["lawn"], (0, 0, -0.05), (420, 260, 0.1)))
    road = K.box(W, M["asphalt"], (0, 0, 0.005), (420, 8.0, 0.01)); ink.append(road)
    for x in range(-200, 200, 6):
        if abs(x - HUMP_X) > 3: K.box(W, M["line"], (x + 1.5, 0, 0.012), (3.0, 0.16, 0.004))
    for sy in (-1, 1):
        ink.append(K.box(W, M["curb"], (0, sy * 4.1, 0.08), (420, 0.2, 0.16)))
        K.box(W, M["walk"], (0, sy * 5.3, 0.03), (420, 2.2, 0.06))
    ink.append(K.box(W, M["path"], (0, 13.0, 0.02), (6.0, 14.0, 0.04)))         # path to the hall arch
    ink += _hall(W, M, 0.0, 22.0)
    hump = _hump_mesh(P, M["hump"], HUMP_X, HUMP_W, HUMP_H); ink.append(hump)
    ink_extra = K.coll("props").objects[:]
    # ---------------- office (interior box, walls don't cast shadows so the sun reaches the desk: L105 idea)
    ox = OFF
    ink.append(K.box(W, M["floor"], (ox, 0, -0.02), (9, 9, 0.04)))
    K.box(W, M["rug"], (ox, -0.5, 0.005), (4.0, 3.0, 0.01))
    walls = [K.box(W, M["wall"], (ox, 4.5, 2.0), (9, 0.2, 4.0)), K.box(W, M["wall"], (ox - 4.5, 0, 2.0), (0.2, 9, 4.0)),
             K.box(W, M["wall"], (ox + 4.5, 0, 2.0), (0.2, 9, 4.0))]
    walls.append(K.box(W, M["wood"], (ox, 4.38, 0.6), (9, 0.08, 1.2)))
    for o in walls: o.visible_shadow = False
    ink += walls
    # window in the back wall looking at the campus (painted view + mullions)
    view = K.box(W, M["backdrop"], (ox + 1.6, 4.32, 2.2), (3.2, 0.05, 2.2))
    for dx in (-1.6, 0, 1.6): ink.append(K.box(W, M["wood"], (ox + 1.6 + dx, 4.28, 2.2), (0.12, 0.1, 2.3)))
    for dz in (-1.1, 0, 1.1): ink.append(K.box(W, M["wood"], (ox + 1.6, 4.28, 2.2 + dz), (3.3, 0.1, 0.12)))
    # diploma on the wall
    ink.append(K.box(W, M["frame"], (ox - 2.0, 4.36, 2.5), (0.9, 0.06, 0.7)))
    K.box(W, M["paper"], (ox - 2.0, 4.32, 2.5), (0.72, 0.05, 0.52))
    # ---------------- reactor corner: stepped graphite pile on concrete (CP-1 was a pile of graphite bricks)
    ink.append(K.box(W, M["concrete"], (LAB, 0, -0.02), (14, 14, 0.04)))
    for lv in range(7):
        r = 2.6 - lv * 0.32
        for i in range(-3, 4):
            for j in range(-3, 4):
                if (i * 0.75) ** 2 + (j * 0.75) ** 2 <= r * r:
                    ink.append(K.box(W, M["graphite"], (LAB + i * 0.75, 2.0 + j * 0.75, 0.2 + lv * 0.4), (0.72, 0.72, 0.38)))
    K.box(W, M["glow"], (LAB, 2.0 - 2.35, 0.6), (0.6, 0.05, 0.18))
    K.hull_ink([o for o in ink if o.type == "MESH"], px_at_6m=4.6)
    # ---------------- library dressing (assetkit: toon + ink + real scale)
    AK.load_catalog()
    for x in list(range(-96, 97, 12)):
        for sy in (-1, 1):
            if abs(x) < 6 and sy > 0: continue                                 # keep the arch view open
            AK.place("quaternius_stylized_nature_megakit/commontree_%d" % rnd.randint(1, 5),
                     (x + rnd.uniform(-1.5, 1.5), sy * rnd.uniform(9.0, 11.5), 0), rnd.uniform(0, 360),
                     height=rnd.uniform(6.5, 8.5), collection="dress")
    for x in range(-90, 91, 18):
        for sy in (-1, 1):
            AK.place("kenney_city_kit_roads/light-curved", (x + 9, sy * 4.6, 0), 90 if sy < 0 else -90,
                     height=5.2, collection="dress")
    for x in (-14, 14, -40, 40):
        AK.place("kenney_furniture_kit/bench", (x, -7.0, 0), 0, height=0.9, collection="dress")
        AK.place("quaternius_stylized_nature_megakit/bush_common_flowers", (x + 3, 16.5, 0), 0, height=1.3, collection="dress")
    AK.scatter("commontree", 40, ((-160, 40), (160, 120)), avoid=[((0, 28), 40)], seed=4,
               pack="quaternius_stylized_nature_megakit", collection="far")
    AK.scatter("commontree", 30, ((-160, -120), (160, -25)), avoid=[], seed=5,
               pack="quaternius_stylized_nature_megakit", collection="far")
    # office furniture (kit is ~0.53 scale)
    F = "kenney_furniture_kit/"
    AK.place(F + "desk", (ox - 0.4, 1.2, 0), 180, scale=1.9, collection="office")
    AK.place(F + "chairdesk", (ox + 1.4, 2.6, 0), 140, scale=1.9, collection="office")
    AK.place(F + "bookcaseclosedwide", (ox - 3.3, 4.0, 0), 0, scale=2.4, collection="office")
    AK.place(F + "bookcaseopen", (ox + 4.0, 2.0, 0), 90, scale=2.4, collection="office")
    AK.place(F + "lamproundfloor", (ox + 3.6, 3.6, 0), 0, scale=1.9, collection="office")
    AK.place(F + "pottedplant", (ox - 3.8, -2.5, 0), 0, scale=1.9, collection="office")
    AK.place(F + "lamproundtable", (ox - 1.15, 1.25, 0.76), 0, scale=1.9, collection="office")
    # notebook on the desk (open, two pages) + pages used by the inserts
    pages = {}
    for k in ("math", "humps"):
        mat = _page_material("page_" + k, os.path.join(PAGES, "page_%s.png" % k))
        bpy.ops.mesh.primitive_plane_add(size=1.0)
        pg = bpy.context.active_object; pg.data.materials.append(mat); pg.name = "page_" + k
        pg.scale = (0.42, 0.56, 1); pg.location = (ox - 0.4 + (0.0 if k == "math" else 50), 1.05, 0.775)
        pg.visible_shadow = False; K.put(pg, P); pages[k] = pg
    pages["humps"].location = (ox - 0.4, 1.05, 0.776); pages["humps"].hide_render = True
    # cars (instances; moved per shot)
    cars = {}
    for cid, model in (("sedan", "sedan"), ("sedan2", "sedan-sports"), ("taxi", "suv"), ("van", "van"),
                       ("speeder", "race"), ("cup_car", "race"), ("slow", "sedan")):
        o = AK.place("kenney_car_kit/" + model, (0, -500, 0), 0, height=1.35 if model != "race" else 0.95, collection="cars")
        cars[cid] = o
    # extra humps for the 'millions' aerial (hidden until needed)
    many = []
    for x in range(-150, 151, 24):
        if abs(x) < 10: continue
        many.append(_hump_mesh(P, M["hump"], x, HUMP_W, HUMP_H, name="hump_many"))
    for o in many: o.hide_render = True
    K.hull_ink(many, px_at_6m=4.6)
    return dict(M=M, cards=C, cars=cars, pages=pages, hump=hump, many=many, inked=True)

# ---------------------------------------------------------------- effects / animation
def build_fx(R):
    X = K.coll("fx"); fx = {}
    beam_m = K.unlit("beam", "#fff1a8", 2.2)
    fx["beam"] = K.cyl(X, beam_m, (0, 0, 0), 0.03, 1.0, verts=10); fx["beam"].visible_shadow = False
    ball_m = K.toon("ball", "#f7f7f2", shade=(0.6, 0.62, 0.8, 1))
    fx["ball"] = K.sphere(X, ball_m, (0, 0, 0), 0.07, seg=16)
    fx["elec"] = K.sphere(X, K.toon("electron", "#4aa3ff"), (0, 0, 0), 0.05, seg=12)
    coffee = K.unlit("coffee", "#5a3520", 1.0)
    fx["splash"] = [K.sphere(X, coffee, (0, 0, 0), 0.06, seg=10) for _ in range(9)]
    for o in fx["splash"]: o.visible_shadow = False
    AK.load_catalog()
    fx["cup"] = AK.place("kenney_food_kit/cup-coffee", (0, -500, 0), 0, height=0.16, collection="fx")
    dust = K.unlit("dust", "#d9d2c4", 1.0)
    fx["dust"] = [K.sphere(X, dust, (0, 0, 0), 0.18, seg=10) for _ in range(6)]
    for o in fx["dust"]: o.visible_shadow = False
    for o in [fx["beam"], fx["ball"], fx["elec"]] + fx["splash"] + fx["dust"]: o.hide_render = True
    K.hull_ink([fx["ball"], fx["elec"]], px_at_6m=3.0)
    return fx

def car_pose(spec, lf):
    """spec: {"id","from":[x,y],"to":[x,y],"t":[a,b],"jump":h,"ease":"linear"|"brake"} -> (x,y,z,pitch_deg,yaw_deg)."""
    a, b = spec["t"]; x0, y0 = spec["from"]; x1, y1 = spec["to"]
    n = max(1, b - a); t = max(0.0, min(1.0, (lf - a) / n))
    if spec.get("ease") == "brake": t = 1 - (1 - t) ** 2
    x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
    vx = (x1 - x0) / n
    z = hump_h(x) if abs(y) < 4.2 else 0.0
    pitch = 0.0
    if abs(y) < 4.2 and abs(x - HUMP_X) < HUMP_W / 2:
        dx = 0.01; pitch = -math.degrees(math.atan((hump_h(x + dx) - hump_h(x - dx)) / (2 * dx))) * (1 if vx > 0 else -1)
    jh = spec.get("jump", 0.0)
    if jh > 0 and vx != 0:
        # takeoff at the crest; ballistic flight until it lands back on the road
        fc = a + (HUMP_X - x0) / (x1 - x0) * n if (x1 - x0) else 1e9
        vz = math.sqrt(2 * G * jh)
        tt = lf - fc
        if 0 <= tt:
            zf = HUMP_H + vz * tt - 0.5 * G * tt * tt
            if zf > z:
                z = zf; pitch = -math.degrees(math.atan2(vz - G * tt, abs(vx))) * 0.6
    pitch = max(-14.0, min(14.0, pitch))           # never flip the car toward the lens (V002 stills)
    yaw = 90.0 if vx < 0 else -90.0
    return x, y, z, pitch, yaw

def pre_fx(fx, R, shot, lf, u):
    """Cars, humps and pages before characters (characters can ride cars)."""
    e = shot.get("fx", {})
    R["car_pos"] = {}
    for cid, o in R["cars"].items(): o.location = (0, -500, 0)
    for spec in shot.get("cars", []):
        o = R["cars"][spec["id"]]
        x, y, z, pitch, yaw = car_pose(spec, lf)
        if "bounce" in spec: z += abs(math.sin(lf * 0.9)) * 0.02
        o.location = (x, y, z)
        # pitch about world Y (cars drive along X); nose up = positive pitch
        o.rotation_euler = (0, math.radians(-pitch if yaw < 0 else pitch), math.radians(yaw + 180))
        R["car_pos"][spec["id"]] = (x, y, z, pitch)
    # humps
    R["hump"].hide_render = e.get("no_hump", False)
    grow = e.get("hump_grow")
    if grow:
        t = max(0.0, min(1.0, (lf - grow[0]) / max(1, grow[1] - grow[0])))
        R["hump"].scale = (1, 1, max(0.001, t))
    else:
        R["hump"].scale = (1, 1, 1)
    for o in R["many"]: o.hide_render = not e.get("many", False)
    # notebook page
    R["pages"]["math"].hide_render = e.get("page") == "humps"
    R["pages"]["humps"].hide_render = e.get("page") != "humps"

def apply_fx(fx, R, shot, lf, u):
    e = shot.get("fx", {})
    for o in [fx["beam"], fx["ball"], fx["elec"]] + fx["splash"] + fx["dust"]: o.hide_render = True
    fx["cup"].location = (0, -500, 0)
    # light beam hits an electron, which shoots off like a billiard ball (Compton effect, cartoon version)
    b = e.get("beam")
    if b:
        src = Vector(b["from"]); hit = Vector(b["hit"]); t = (lf - b["t"][0]) / max(1, b["t"][1] - b["t"][0])
        if t >= 0:
            tb = min(1.0, t * 2.0); tip = src.lerp(hit, tb)
            d = tip - src; L = d.length
            if L > 0.01:
                fx["beam"].hide_render = False
                fx["beam"].location = (src + tip) / 2; fx["beam"].scale = (1, 1, L)
                fx["beam"].rotation_euler = d.to_track_quat("Z", "Y").to_euler()
            fx["elec"].hide_render = False
            off = Vector(b.get("dir", (0.6, -0.2, 0.25)))
            fx["elec"].location = hit + off * max(0.0, (t - 0.5) * 2.0) * 1.2
    # dust puff at the hump when a car lands
    d = e.get("dust")
    if d is not None and lf >= d:
        k = lf - d
        for i, o in enumerate(fx["dust"]):
            if k < 18:
                a = i / len(fx["dust"]) * 2 * math.pi
                o.hide_render = False
                o.location = (HUMP_X + 2.5 + math.cos(a) * 0.3 * k * 0.15, math.sin(a) * 1.4, 0.15 + k * 0.01)
                s = 0.6 + k * 0.08; o.scale = (s, s, s)
    # coffee cup launch + splash from a riding car
    c = e.get("coffee")
    if c and c["car"] in R.get("car_pos", {}):
        x, y, z, _ = R["car_pos"][c["car"]]
        t0 = c["t"]; k = lf - t0
        if k < 0:
            fx["cup"].location = (x + 0.15, y - 0.25, z + 0.95)
        else:
            vz = 0.12
            zc = z + 0.95 + vz * k - 0.5 * G * k * k
            fx["cup"].location = (x + 0.15 + k * 0.004, y - 0.25, max(z + 0.95, zc))
            fx["cup"].rotation_euler = (k * 0.25, k * 0.12, 0)
            for i, o in enumerate(fx["splash"]):
                if k < 30:
                    o.hide_render = False
                    a = i / len(fx["splash"]) * 2 * math.pi
                    o.location = (x + 0.15 + math.cos(a) * 0.04 * k, y - 0.25 + math.sin(a) * 0.03 * k,
                                  zc + 0.15 + 0.02 * k * math.sin(a + 1) - 0.0004 * k * k)
