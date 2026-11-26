"""The Snowman Who Refused to Melt: alpine village set (V001)."""
import bpy, math, random
from mathutils import Vector
import mizokit as K
from mizokit import lin

SNOWMAN = (2.0, 0.0)       # on the rise, right of the well
RISE_R, RISE_H = 5.0, 0.6
CAST = r"D:\MizoStudio\cast\snowman\cast_snowman"

def ground_z(x, y):
    r2 = (x - SNOWMAN[0]) ** 2 + (y - SNOWMAN[1]) ** 2
    return RISE_H * math.sqrt(max(0.0, 1 - r2 / RISE_R ** 2))

def build():
    rnd = random.Random(7)
    W = K.coll("world"); P = K.coll("props"); C = K.coll("cards")
    snow = "#eef2f9"
    M = dict(
        ground=K.toon("ground", "#7fb04a", shade=(0.55, 0.62, 0.70, 1), snow=snow, snow_shade=(0.74, 0.77, 0.90, 1)),
        rise=K.toon("rise", "#86b84e", shade=(0.55, 0.62, 0.70, 1), snow=snow, snow_shade=(0.74, 0.77, 0.90, 1)),
        wall1=K.toon("wall_cream", "#e9dcc0"), wall2=K.toon("wall_ochre", "#d9b47a"), wall3=K.toon("wall_white", "#efe6d6"),
        timber=K.toon("timber", "#5a3a26", shade=(0.55, 0.5, 0.62, 1)),
        roof=K.toon("roof", "#b4442f", shade=(0.55, 0.45, 0.62, 1), snow=snow),
        stone=K.toon("stone", "#9d958a"), stone_dark=K.toon("stone_dark", "#3a3a44"),
        pine=K.toon("pine", "#2f6b46", shade=(0.45, 0.5, 0.72, 1), snow="#9fc3b4", snow_shade=(0.55, 0.62, 0.85, 1)),
        trunk=K.toon("trunk", "#6b4a32"),
        mountain=K.toon("mountain", "#7c8fb2", shade=(0.6, 0.62, 0.82, 1)),
        peak=K.toon("peak", "#f4f7fc", shade=(0.70, 0.75, 0.95, 1)),
        snowball=K.toon("snowball", "#f3f6fb", shade=(0.70, 0.76, 0.95, 1)),
        coal=K.toon("coal", "#1c1b20", shade=(0.6, 0.6, 0.7, 1)),
        carrot=K.toon("carrot", "#f07a1e", shade=(0.62, 0.5, 0.62, 1)),
        bucket=K.toon("bucket", "#2a2a33", shade=(0.6, 0.6, 0.75, 1)),
        twig=K.toon("twig", "#6e4b2e"),
        fence=K.toon("fence", "#8a6444"),
        soil=K.toon("soil", "#7a5a3c", snow="#e8eef7"),
        sprout=K.toon("sprout", "#5fae3c", snow="#d9ecf5"),
        ice=K.toon("ice", "#bfe0f2", shade=(0.7, 0.8, 0.95, 1)),
        window=K.unlit("window", "#ffc46b", 1.0),
        scarf=scarf_material(),
    )
    # ground + rise
    bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, 0)); g = bpy.context.active_object
    g.data.materials.append(M["ground"]); K.put(g, W)
    rise = K.sphere(W, M["rise"], (SNOWMAN[0], SNOWMAN[1], 0), RISE_R, scale=(1, 1, RISE_H / RISE_R), seg=64)
    # chalets in a loose ring, open toward -Y (camera side)
    spots = [(-9, 9, 0.2), (-2, 14, 0.0), (6, 12, -0.25), (13, 6, -0.6), (-15, 3, 0.5), (15, -4, -1.2),
             (-17, 14, 0.3), (9, 21, -0.1), (-8, 22, 0.1), (20, 13, -0.4)]
    walls = [M["wall1"], M["wall2"], M["wall3"]]
    for i, (x, y, rz) in enumerate(spots):
        chalet(W, M, walls[i % 3], x, y, rz, rnd)
    # well
    wx, wy = -0.8, 0.6
    K.cyl(P, M["stone"], (wx, wy, 0.42), 0.75, 0.84, verts=28)
    K.cyl(P, M["stone_dark"], (wx, wy, 0.845), 0.58, 0.02, verts=28)
    for dx in (-0.62, 0.62):
        K.box(P, M["timber"], (wx + dx, wy, 1.35), (0.1, 0.1, 1.1))
    K.prism_roof(P, M["roof"], (wx, wy, 1.85), 1.3, 0.9, 0.55, overhang=0.15, thick=0.06)
    K.cyl(P, M["timber"], (wx, wy, 1.6), 0.06, 1.3, verts=12, rot=(0, math.pi / 2, 0))
    # fences
    for (x0, y0, x1, y1) in [(-20, -6, -7, -6), (-20, -14, -20, -6), (7, -7, 18, -9)]:
        fence(P, M, x0, y0, x1, y1)
    # Bram's field (lower left)
    fx, fy = -14, -10
    bpy.ops.mesh.primitive_plane_add(size=1, location=(fx, fy, 0.02)); f = bpy.context.active_object
    f.scale = (9, 6, 1); f.data.materials.append(M["soil"]); K.put(f, W)
    for r in range(6):
        for k in range(14):
            K.cyl(P, M["sprout"], (fx - 4 + k * 0.6, fy - 2.4 + r * 0.95, 0.12), 0.06, 0.22, verts=6, r2=0.0)
    # pond
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=3.2, fill_type="NGON", location=(-10, -1.5, 0.02))
    pd = bpy.context.active_object; pd.scale = (1.3, 0.8, 1); pd.data.materials.append(M["ice"]); K.put(pd, W)
    # pines
    placed = 0
    while placed < 70:
        a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(19, 75)
        x, y = math.cos(a) * r, math.sin(a) * r + 8
        if y < -4 and abs(x) < 32: continue                      # keep the camera side open (L017)
        if any((x - sx) ** 2 + (y - sy) ** 2 < 30 for sx, sy, _ in spots): continue
        pine(P, M, x, y, rnd.uniform(0.8, 1.5)); placed += 1
    # mountains
    for i in range(9):
        a = math.radians(40 + i * 12.5); r = rnd.uniform(420, 560)
        x, y = math.cos(a) * r, math.sin(a) * r
        h = rnd.uniform(120, 190); rad = rnd.uniform(150, 220)
        for o in (K.cyl(W, M["mountain"], (x, y, h / 2 - 5), rad, h, verts=7, r2=0.0),
                  K.cyl(W, M["peak"], (x, y, h - 5 - h * 0.18 + 0.3), rad * 0.36 + 0.6, h * 0.36, verts=7, r2=0.0)):
            o.visible_shadow = False   # far scenery must never shadow the village (L105)
    sm = snowman(P, M)
    return dict(M=M, cards=C, snowman=sm)

def chalet(W, M, wall, x, y, rz, rnd):
    w, d, h = rnd.uniform(5, 6.5), rnd.uniform(4.5, 5.5), rnd.uniform(4.2, 5.4)
    o = K.box(W, wall, (x, y, h / 2), (w, d, h), rot_z=rz, bevel=0.03)
    rot = lambda dx, dy: (x + dx * math.cos(rz) - dy * math.sin(rz), y + dx * math.sin(rz) + dy * math.cos(rz))
    # timber corners + floor beam + front cross
    for sx in (-1, 1):
        for sy in (-1, 1):
            px, py = rot(sx * w / 2, sy * d / 2); K.box(W, M["timber"], (px, py, h / 2), (0.22, 0.22, h + 0.02), rot_z=rz)
    px, py = rot(0, -d / 2 - 0.04); K.box(W, M["timber"], (px, py, h * 0.52), (w + 0.1, 0.12, 0.2), rot_z=rz)
    # windows (front, two rows) with timber frames
    for row, z in enumerate((h * 0.3, h * 0.75)):
        for k in (-1, 1):
            px, py = rot(k * w * 0.25, -d / 2 - 0.03)
            K.box(W, M["timber"], (px, py, z), (0.95, 0.06, 0.95), rot_z=rz)
            px, py = rot(k * w * 0.25, -d / 2 - 0.065)
            K.box(W, M["window"], (px, py, z), (0.72, 0.02, 0.72), rot_z=rz)
    # balcony
    px, py = rot(0, -d / 2 - 0.55); K.box(W, M["timber"], (px, py, h * 0.58), (w * 0.8, 1.0, 0.14), rot_z=rz)
    for k in range(9):
        qx, qy = rot(-w * 0.38 + k * w * 0.095, -d / 2 - 1.0)
        K.box(W, M["timber"], (qx, qy, h * 0.58 + 0.45), (0.08, 0.08, 0.8), rot_z=rz)
    qx, qy = rot(0, -d / 2 - 1.0); K.box(W, M["timber"], (qx, qy, h * 0.58 + 0.86), (w * 0.8, 0.1, 0.1), rot_z=rz)
    # steep roof, ridge across the front-back axis so the gable faces camera
    r = K.prism_roof(W, M["roof"], (x, y, h), d, w, rise=h * 0.75, overhang=0.6, rot_z=rz + math.pi / 2)
    # chimney
    px, py = rot(w * 0.22, d * 0.1); K.box(W, M["stone"], (px, py, h + h * 0.6), (0.5, 0.5, 1.4), rot_z=rz)

def pine(P, M, x, y, s):
    K.cyl(P, M["trunk"], (x, y, 0.6 * s), 0.18 * s, 1.2 * s, verts=8)
    for i, (r, z, hh) in enumerate([(1.9, 1.8, 2.6), (1.5, 3.1, 2.3), (1.05, 4.3, 2.0), (0.6, 5.3, 1.5)]):
        K.cyl(P, M["pine"], (x, y, z * s), r * s, hh * s, verts=10, r2=0.0)

def fence(P, M, x0, y0, x1, y1):
    L = math.hypot(x1 - x0, y1 - y0); n = int(L / 1.6) + 1; rz = math.atan2(y1 - y0, x1 - x0)
    for i in range(n + 1):
        t = i / n; K.box(P, M["fence"], (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.45), (0.12, 0.12, 0.9))
    for z in (0.35, 0.7):
        K.box(P, M["fence"], ((x0 + x1) / 2, (y0 + y1) / 2, z), (L, 0.07, 0.09), rot_z=rz)

def scarf_material():
    m = bpy.data.materials.new("scarf"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    g = nt.nodes.new("ShaderNodeGroup"); g.node_tree = K.toon_group()
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Object"], sep.inputs[0])
    s = K.math_(nt, "SINE", K.math_(nt, "MULTIPLY", sep.outputs["Z"], 60.0))
    stripe = K.math_(nt, "GREATER_THAN", s, 0.55)
    c = K.mixc(nt, stripe, lin("#c8202c"), lin("#f6f1ea"))
    L.new(c, g.inputs["Base"]); g.inputs["Shade Tint"].default_value = (0.55, 0.45, 0.65, 1)
    L.new(g.outputs[0], out.inputs["Surface"])
    return m

def snowman(P, M):
    x, y = SNOWMAN; z0 = ground_z(x, y)
    parts = {}
    rs = [0.44, 0.33, 0.24]
    z = z0 - 0.08
    centres = []
    for i, r in enumerate(rs):
        z += r * (0.85 if i else 0.9)
        centres.append(z)
        parts["ball%d" % i] = K.sphere(P, M["snowball"], (x, y, z), r, scale=(1, 1, 0.94))
        z += r * 0.8
    hz = centres[2]; hr = rs[2]
    for dx in (-0.11, 0.11):
        K.sphere(P, M["coal"], (x + dx * 0.8, y - hr * 0.9, hz + 0.06), 0.036)
    for k in range(5):
        a = math.radians(-50 + k * 25)
        K.sphere(P, M["coal"], (x + math.sin(a) * 0.12, y - hr * 0.88, hz - 0.07 - math.cos(a) * 0.045 + 0.045), 0.021)
    parts["carrot"] = K.cyl(P, M["carrot"], (x, y - hr - 0.09, hz + 0.0), 0.045, 0.24, verts=12, r2=0.0, rot=(math.pi / 2, 0, 0))
    parts["bucket"] = K.cyl(P, M["bucket"], (x + 0.03, y, hz + hr * 0.85 + 0.09), 0.19, 0.2, verts=20, r2=0.14, rot=(0, 0.32, 0))
    for side in (-1, 1):
        K.cyl(P, M["twig"], (x + side * 0.52, y, centres[1] + 0.16), 0.02, 0.55, verts=6,
              rot=(0, side * math.radians(62), 0))
    scarf_z = (centres[1] + rs[1] * 0.8 + centres[2] - rs[2] * 0.75) / 2
    bpy.ops.mesh.primitive_torus_add(major_radius=0.24, minor_radius=0.065, location=(x, y, scarf_z))
    sc = bpy.context.active_object; sc.data.materials.append(M["scarf"]); bpy.ops.object.shade_smooth(); K.put(sc, P)
    tail = K.box(P, M["scarf"], (x + 0.13, y - 0.27, scarf_z - 0.2), (0.12, 0.04, 0.36), rot_z=0.1)
    parts["scarf"] = sc; parts["scarf_tail"] = tail; parts["head_z"] = hz
    return parts

def add_char(C, key, pose, x, y, name=None):
    png = "%s\\%s__%s.png" % (CAST, key, pose)
    o = K.card(C, png, name or "%s_%s" % (key, pose))
    o.location = (x, y, ground_z(x, y))
    K.contact_blob(C, (x, y, ground_z(x, y)), r=0.3)
    return o

# ---------------------------------------------------------------- effects (V001)
def build_fx(R):
    P = K.coll("fx")
    M = R["M"]
    fx = {}
    spark = K.unlit("sparkle", "#dff3ff", 2.0)
    fx["sparks"] = []
    for i in range(10):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.025)
        o = bpy.context.active_object; o.data.materials.append(spark); o.visible_shadow = False
        fx["sparks"].append(K.put(o, P))
    # torch (held by Bram's card hand; positioned per shot)
    fx["torch_stick"] = K.cyl(P, M["timber"], (0, 0, 0), 0.03, 0.7, verts=8)
    flame = K.unlit("flame", "#ff9a2e", 1.0)
    fx["flame"] = K.sphere(P, flame, (0, 0, 0), 0.13, scale=(1, 1, 1.8), seg=12)
    fx["flame"].visible_shadow = False
    mist = K.unlit("mist", "#d9dee6", 1.0)
    fx["puff"] = K.sphere(P, mist, (0, 0, 0), 0.12, seg=12); fx["puff"].visible_shadow = False
    # copper kettle for the pour insert (the card's drawn kettle is used elsewhere)
    cop = K.toon("copper", "#c8703a", shade=(0.55, 0.45, 0.62, 1))
    kb = K.sphere(P, cop, (0, 0, 0), 0.16, scale=(1, 1, 0.8), seg=24)
    sp = K.cyl(P, cop, (0.2, 0, 0.04), 0.025, 0.22, verts=10, r2=0.012, rot=(0, math.radians(55), 0))
    hd = K.cyl(P, M["timber"], (0, 0, 0.17), 0.02, 0.18, verts=8, rot=(0, math.pi / 2, 0))
    for o in (sp, hd): o.parent = kb; o.location = (o.location.x, o.location.y, o.location.z)
    fx["kettle"] = kb; fx["kettle_parts"] = [sp, hd]
    steam = K.unlit("steam", "#f2f4f8", 1.0)
    fx["steam"] = [K.sphere(P, steam, (0, 0, 0), 0.05, seg=10) for _ in range(5)]
    for o in fx["steam"]: o.visible_shadow = False
    # kettle stream frozen into an icicle
    fx["icicle"] = K.cyl(P, M["ice"], (0, 0, 0), 0.035, 1.0, verts=8, r2=0.006)
    # puddle for the thaw
    bpy.ops.mesh.primitive_circle_add(vertices=40, radius=1.0, fill_type="NGON")
    pd = bpy.context.active_object; pd.data.materials.append(M["ice"]); fx["puddle"] = K.put(pd, P)
    # snowflake
    flake = K.unlit("flake", "#ffffff", 1.5)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.018)
    o = bpy.context.active_object; o.data.materials.append(flake); o.visible_shadow = False; fx["flake"] = K.put(o, P)
    # remember snowman rest pose
    sm = R["snowman"]
    fx["rest"] = {o.name: (tuple(o.location), tuple(o.scale), tuple(o.rotation_euler))
                  for o in K.coll("props").objects if (o.location.x - SNOWMAN[0]) ** 2 + (o.location.y - SNOWMAN[1]) ** 2 < 1.2 ** 2}
    return fx

def _hide(o, h): o.hide_render = h

def apply_fx(fx, R, shot, lf, u):
    e = shot.get("fx", {})
    sm = R["snowman"]; x, y = SNOWMAN
    # scarf on/off
    scarf_on = e.get("scarf", True)
    _hide(sm["scarf"], not scarf_on); _hide(sm["scarf_tail"], not scarf_on)
    # sparkles swirl around the scarf
    sp = e.get("sparkle")
    for i, o in enumerate(fx["sparks"]):
        on = sp is not None and sp[0] <= lf <= sp[1]
        o.hide_render = not on
        if on:
            t = (lf - sp[0]) / max(1, sp[1] - sp[0])
            a = i / len(fx["sparks"]) * 2 * math.pi + t * 5
            r = 0.38 + 0.1 * math.sin(t * 6 + i)
            z = sm["head_z"] - 0.3 + 0.35 * t + 0.08 * math.sin(i)
            o.location = (x + math.cos(a) * r, y + math.sin(a) * r, z)
            s = math.sin(t * math.pi) * (0.6 + 0.4 * math.sin(lf * 0.9 + i)); o.scale = (s, s, s)
    # torch: {"at":[x,y,z], "out": frame_where_it_dies}
    tc = e.get("torch")
    for k in ("torch_stick", "flame", "puff"): fx[k].hide_render = tc is None
    if tc:
        tx, ty, tz = tc["at"]
        fx["torch_stick"].location = (tx, ty, tz); fx["torch_stick"].rotation_euler = (0, math.radians(tc.get("tilt", -20)), 0)
        top = (tx + math.sin(math.radians(tc.get("tilt", -20))) * 0.35, ty, tz + 0.36)
        out = tc.get("out", 10 ** 6)
        k = 1.0 if lf < out - 20 else max(0.0, (out - lf) / 20)              # shrink + shiver
        fl = k * (1 + 0.15 * math.sin(lf * 2.3))
        fx["flame"].location = (top[0], top[1], top[2] + 0.12 * k); fx["flame"].scale = (fl, fl, fl * 1.8)
        fx["flame"].hide_render = k <= 0.02
        pk = (lf - out) / 18
        fx["puff"].hide_render = not (0 <= pk <= 1)
        if 0 <= pk <= 1:
            s = 0.35 + 0.8 * pk; fx["puff"].location = (top[0], top[1], top[2] + 0.2 + 0.5 * pk); fx["puff"].scale = (s, s, s)
    # icicle: {"from":[x,y,z], "to":[x,y,z], "grow":[f0,f1]}
    ic = e.get("icicle")
    fx["icicle"].hide_render = ic is None
    if ic:
        a, b = Vector(ic["from"]), Vector(ic["to"]); g0, g1 = ic["grow"]
        t = max(0.0, min(1.0, (lf - g0) / max(1, g1 - g0)))
        if t <= 0: fx["icicle"].hide_render = True
        d = (b - a); L = d.length * t
        fx["icicle"].location = a + d.normalized() * L / 2
        fx["icicle"].rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        fx["icicle"].scale = (1, 1, max(0.001, L))
    # kettle: {"at":[x,y,z], "tilt":[deg0,deg1], "steam":true}
    kt = e.get("kettle")
    for o in [fx["kettle"]] + fx["kettle_parts"]: o.hide_render = kt is None
    for i, o in enumerate(fx["steam"]):
        on = kt is not None and kt.get("steam", True)
        o.hide_render = not on
        if on:
            ph = ((lf * 0.04) + i / 5) % 1.0
            sx_, sy_, sz_ = kt["at"]
            o.location = (sx_ + 0.22 + 0.05 * math.sin(ph * 6 + i), sy_, sz_ + 0.15 + ph * 0.5)
            s = 0.6 + ph * 1.4; o.scale = (s, s, s)
    if kt:
        fx["kettle"].location = kt["at"]
        a0, a1 = kt.get("tilt", [0, 0]); fx["kettle"].rotation_euler = (0, math.radians(a0 + (a1 - a0) * min(1, u * 2)), 0)
    # melt: {"melt":[m0,m1]} 0 = whole, 1 = puddle
    m0, m1 = e.get("melt", [0, 0]); m = m0 + (m1 - m0) * (u * u * (3 - 2 * u))
    for o in K.coll("props").objects:
        if o.name not in fx["rest"]: continue
        loc, scl, rot = fx["rest"][o.name]
        gz = ground_z(x, y)
        if o.name.startswith("Sphere") and scl[2] > 0.5 and o.dimensions.x > 0.3 or "ball" in o.name:
            pass
        sx = 1 + 0.5 * m; sz = max(0.02, 1 - m)
        nz = gz + (loc[2] - gz) * sz
        o.location = (loc[0], loc[1], nz)
        big = max(o.dimensions) > 0.3 and o.data.materials and o.data.materials[0].name == "snowball"
        o.scale = (scl[0] * sx, scl[1] * sx, scl[2] * sz) if big else scl
        o.hide_render = (big and m > 0.97) or (o.name in (sm["scarf"].name, sm["scarf_tail"].name) and not scarf_on)
    pd = fx["puddle"]; pd.hide_render = m <= 0.05
    pr = 0.2 + 0.9 * m; pd.location = (x, y, ground_z(x, y) + 0.02); pd.scale = (pr, pr * 0.85, 1)
    # snowflake: {"flake":[f0,f1,[x,y,z_end]]}
    fl = e.get("flake")
    fx["flake"].hide_render = fl is None or lf < fl[0]
    if fl and lf >= fl[0]:
        t = min(1.0, (lf - fl[0]) / max(1, fl[1] - fl[0])); ex, ey, ez = fl[2]
        fx["flake"].location = (ex + 0.15 * math.sin(t * 9), ey, ez + 1.6 * (1 - t))
