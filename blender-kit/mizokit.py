"""Mizo Studio Blender kit (Blender 5.3, background, OpenGL backend).

Toon environments + flat character cards. Rules from memory/LESSONS.md:
L003 run with --gpu-backend opengl; L004 view transform Standard; L008 offset coplanar 1-2 cm;
L009 whites stay cream/blue-grey; L019 cards are flat (no rim); L020 signs unlit.
"""
import bpy, bmesh, math, random, json, os, time
from mathutils import Vector

# ---------------------------------------------------------------- colour
def lin(h):
    """sRGB hex -> linear RGBA tuple."""
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1.0)

# ---------------------------------------------------------------- node helpers
def sock(node, ident, out=False):
    for s in (node.outputs if out else node.inputs):
        if s.identifier == ident or s.name == ident:
            return s
    raise KeyError(ident)

def mixc(nt, fac, a, b):
    m = nt.nodes.new("ShaderNodeMix"); m.data_type = "RGBA"
    L = nt.links
    if isinstance(fac, (int, float)): sock(m, "Factor_Float").default_value = fac
    else: L.new(fac, sock(m, "Factor_Float"))
    for ident, v in (("A_Color", a), ("B_Color", b)):
        if isinstance(v, tuple): sock(m, ident).default_value = v
        else: L.new(v, sock(m, ident))
    return sock(m, "Result_Color", True)

def math_(nt, op, a, b=None, clamp=False):
    m = nt.nodes.new("ShaderNodeMath"); m.operation = op; m.use_clamp = clamp
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): m.inputs[i].default_value = v
        else: nt.links.new(v, m.inputs[i])
    return m.outputs[0]

# ---------------------------------------------------------------- shared groups
LOOK = {}  # handles to animatable look nodes

def season_group():
    """snow factor 0..1 from world position: snow where R_in < d(centre) < R_out."""
    if "MizoSeason" in bpy.data.node_groups: return bpy.data.node_groups["MizoSeason"]
    ng = bpy.data.node_groups.new("MizoSeason", "ShaderNodeTree")
    ng.interface.new_socket(name="Snow", in_out="OUTPUT", socket_type="NodeSocketFloat")
    n = ng.nodes; L = ng.links
    out = n.new("NodeGroupOutput")
    geo = n.new("ShaderNodeNewGeometry")
    cen = n.new("ShaderNodeCombineXYZ"); cen.name = "CENTRE"
    d = n.new("ShaderNodeVectorMath"); d.operation = "DISTANCE"
    L.new(geo.outputs["Position"], d.inputs[0]); L.new(cen.outputs[0], d.inputs[1])
    noise = n.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 0.08
    L.new(geo.outputs["Position"], noise.inputs["Vector"])
    dn = math_(ng, "ADD", d.outputs["Value"], math_(ng, "MULTIPLY", noise.outputs["Fac"], 8.0))
    rout = n.new("ShaderNodeValue"); rout.name = "R_OUT"; rout.outputs[0].default_value = 5000
    rin = n.new("ShaderNodeValue"); rin.name = "R_IN"; rin.outputs[0].default_value = -10
    a = math_(ng, "SUBTRACT", rout.outputs[0], dn)       # >0 inside outer
    b = math_(ng, "SUBTRACT", dn, rin.outputs[0])        # >0 outside inner
    fa = math_(ng, "MULTIPLY", a, 0.6, clamp=True); fb = math_(ng, "MULTIPLY", b, 0.6, clamp=True)
    L.new(math_(ng, "MULTIPLY", fa, fb), out.inputs[0])
    LOOK["season"] = ng
    return ng

def toon_group():
    """Base colour -> two-step toon (ShaderToRGB) -> fog toward horizon colour -> emission colour."""
    if "MizoToon" in bpy.data.node_groups: return bpy.data.node_groups["MizoToon"]
    ng = bpy.data.node_groups.new("MizoToon", "ShaderNodeTree")
    I = ng.interface
    I.new_socket(name="Base", in_out="INPUT", socket_type="NodeSocketColor")
    I.new_socket(name="Shade Tint", in_out="INPUT", socket_type="NodeSocketColor")
    I.new_socket(name="Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    n = ng.nodes; L = ng.links
    gi = n.new("NodeGroupInput"); go = n.new("NodeGroupOutput")
    dif = n.new("ShaderNodeBsdfDiffuse"); s2r = n.new("ShaderNodeShaderToRGB")
    L.new(dif.outputs[0], s2r.inputs[0])
    ramp = n.new("ShaderNodeValToRGB"); ramp.name = "STEP"; ramp.color_ramp.interpolation = "CONSTANT"
    e0, e1 = ramp.color_ramp.elements; e0.color = (0, 0, 0, 1); e1.color = (1, 1, 1, 1); e1.position = 0.12
    L.new(s2r.outputs["Color"], ramp.inputs[0])
    tint = n.new("ShaderNodeRGB"); tint.name = "LIT_TINT"; tint.outputs[0].default_value = (1, 1, 1, 1)
    shadeg = n.new("ShaderNodeRGB"); shadeg.name = "SHADE_GLOBAL"; shadeg.outputs[0].default_value = (1, 1, 1, 1)
    vm = lambda a, b: _vmul(ng, a, b)
    lit = vm(gi.outputs["Base"], tint.outputs[0])
    shade = vm(vm(gi.outputs["Base"], gi.outputs["Shade Tint"]), shadeg.outputs[0])
    col = mixc(ng, ramp.outputs["Color"], shade, lit)
    # fog
    cam = n.new("ShaderNodeCameraData")
    fogc = n.new("ShaderNodeRGB"); fogc.name = "FOG_COLOR"; fogc.outputs[0].default_value = lin("#c9d8ec")
    mr = n.new("ShaderNodeMapRange"); mr.name = "FOG_RANGE"; mr.clamp = True
    mr.inputs["From Min"].default_value = 30; mr.inputs["From Max"].default_value = 420
    mr.inputs["To Max"].default_value = 0.85
    L.new(cam.outputs["View Distance"], mr.inputs["Value"])
    col = mixc(ng, mr.outputs["Result"], col, fogc.outputs[0])
    em = n.new("ShaderNodeEmission"); L.new(col, em.inputs["Color"])
    L.new(em.outputs[0], go.inputs[0])
    LOOK["toon"] = ng
    return ng

def _vmul(nt, a, b):
    m = nt.nodes.new("ShaderNodeMix"); m.data_type = "RGBA"; m.blend_type = "MULTIPLY"
    sock(m, "Factor_Float").default_value = 1.0
    nt.links.new(a, sock(m, "A_Color")); nt.links.new(b, sock(m, "B_Color"))
    return sock(m, "Result_Color", True)

DEFAULT_SHADE = (0.50, 0.50, 0.70, 1)  # blue-violet shadow shift, never black

def toon(name, base, shade=DEFAULT_SHADE, snow=None, snow_shade=None):
    """Toon material. base: hex. snow: hex to blend toward by the season factor (roofs, ground, pines)."""
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    g = nt.nodes.new("ShaderNodeGroup"); g.node_tree = toon_group()
    basec = lin(base)
    if snow:
        sg = nt.nodes.new("ShaderNodeGroup"); sg.node_tree = season_group()
        c = mixc(nt, sg.outputs[0], basec, lin(snow))
        nt.links.new(c, g.inputs["Base"])
        st = mixc(nt, sg.outputs[0], shade, snow_shade or (0.66, 0.72, 0.92, 1))
        nt.links.new(st, g.inputs["Shade Tint"])
    else:
        g.inputs["Base"].default_value = basec
        g.inputs["Shade Tint"].default_value = shade
    nt.links.new(g.outputs[0], out.inputs["Surface"])
    return m

def unlit(name, hexc, strength=1.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = lin(hexc); em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m

# ---------------------------------------------------------------- world, sun, render
def setup_scene(res=(1440, 2560), fps=30):
    sc = bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    sc.render.fps = fps
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"   # L004
    sc.view_settings.exposure = 0; sc.view_settings.gamma = 1
    sc.render.film_transparent = False
    try: sc.eevee.taa_render_samples = 16
    except Exception: pass
    try: sc.eevee.shadow_pool_size = "1024"
    except Exception: pass
    # world: sky gradient for camera rays, flat low ambient for lighting
    w = bpy.data.worlds.new("MizoSky"); sc.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear(); L = nt.links
    out = nt.nodes.new("ShaderNodeOutputWorld")
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Generated"], sep.inputs[0])
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.name = "SKY"
    e0, e1 = ramp.color_ramp.elements
    e0.position = 0.0; e0.color = lin("#cfe0f2"); e1.position = 0.55; e1.color = lin("#4a86d4")
    L.new(sep.outputs["Z"], ramp.inputs[0])
    sky = nt.nodes.new("ShaderNodeEmission"); L.new(ramp.outputs[0], sky.inputs["Color"])
    amb = nt.nodes.new("ShaderNodeBackground"); amb.name = "AMBIENT"
    amb.inputs["Color"].default_value = (1, 1, 1, 1); amb.inputs["Strength"].default_value = 0.04
    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); L.new(amb.outputs[0], mix.inputs[1]); L.new(sky.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs["Surface"])
    LOOK["sky"] = ramp; LOOK["ambient"] = amb
    # sun
    bpy.ops.object.light_add(type="SUN"); sun = bpy.context.active_object; sun.name = "Sun"
    sun.data.energy = 1.0; sun.data.angle = math.radians(1.0)
    LOOK["sun"] = sun
    return sc

def set_sun(az_deg, el_deg, energy=1.0):
    sun = LOOK["sun"]
    sun.rotation_euler = (math.radians(90 - el_deg), 0, math.radians(az_deg))
    sun.data.energy = energy

PRESETS = {
    # sky bottom/top, fog, lit tint, global shade, sun az/el
    "winter":  dict(sky=("#dbe7f3", "#4d8ad8"), fog="#d6e2ef", lit="#fffdf8", shade="#ffffff", az=-55, el=24, amb=0.04),
    "spring":  dict(sky=("#cfe3f5", "#3e7fd2"), fog="#c8dbef", lit="#fffaf0", shade="#ffffff", az=-40, el=48, amb=0.04),
    "summer":  dict(sky=("#bcd6f1", "#2f72cf"), fog="#bcd3ee", lit="#fff6e6", shade="#ffffff", az=-30, el=62, amb=0.04),
    "golden":  dict(sky=("#ffcf8a", "#6f86c8"), fog="#f6c993", lit="#ffcf96", shade="#d8d2ee", az=-70, el=20, amb=0.05),
}

def apply_preset(name):
    p = PRESETS[name]
    sky = LOOK["sky"].color_ramp.elements
    sky[0].color = lin(p["sky"][0]); sky[1].color = lin(p["sky"][1])
    tg = toon_group().nodes
    tg["FOG_COLOR"].outputs[0].default_value = lin(p["fog"])
    tg["LIT_TINT"].outputs[0].default_value = lin(p["lit"])
    tg["SHADE_GLOBAL"].outputs[0].default_value = lin(p["shade"])
    LOOK["ambient"].inputs["Strength"].default_value = p["amb"]
    set_sun(p["az"], p["el"])

def set_season(centre, r_out, r_in=-10):
    ng = season_group()
    c = ng.nodes["CENTRE"]; c.inputs[0].default_value, c.inputs[1].default_value = centre[0], centre[1]
    ng.nodes["R_OUT"].outputs[0].default_value = r_out
    ng.nodes["R_IN"].outputs[0].default_value = r_in

def setup_ink(thickness_px, exclude_coll):
    sc = bpy.context.scene
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = "ABSOLUTE"
    sc.render.line_thickness = thickness_px
    vl = sc.view_layers[0]; vl.use_freestyle = True
    fs = vl.freestyle_settings; fs.crease_angle = math.radians(140)
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("ink")
    ls.select_by_visibility = True; ls.select_by_edge_types = True
    ls.select_silhouette = True; ls.select_border = True; ls.select_crease = True
    ls.select_by_collection = True; ls.collection = exclude_coll; ls.collection_negation = "EXCLUSIVE"
    ls.linestyle.color = (0.012, 0.010, 0.012); ls.linestyle.thickness = 1.0

# ---------------------------------------------------------------- geometry helpers
def coll(name):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if c.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(c)
    return c

def put(o, c):
    for uc in list(o.users_collection): uc.objects.unlink(o)
    c.objects.link(o); return o

def box(c, mat, loc, size, rot_z=0.0, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); o.rotation_euler[2] = rot_z
    o.data.materials.append(mat)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = o.modifiers.new("bev", "BEVEL"); b.width = bevel; b.segments = 2
    return put(o, c)

def cyl(c, mat, loc, r, h, verts=24, r2=None, rot=(0, 0, 0)):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object; o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return put(o, c)

def sphere(c, mat, loc, r, scale=(1, 1, 1), seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.active_object; o.scale = scale; o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return put(o, c)

def prism_roof(c, mat, loc, w, d, rise, overhang=0.35, rot_z=0.0, thick=0.18):
    """Gable roof, ridge along X. loc = centre of the eave line."""
    me = bpy.data.meshes.new("roof"); bm = bmesh.new()
    W, D = w / 2 + overhang, d / 2 + overhang
    pts = [(-W, -D, 0), (W, -D, 0), (W, 0, rise), (-W, 0, rise), (-W, D, 0), (W, D, 0)]
    vs = [bm.verts.new(p) for p in pts]
    bm.faces.new((vs[0], vs[1], vs[2], vs[3])); bm.faces.new((vs[3], vs[2], vs[5], vs[4]))
    bm.faces.new((vs[0], vs[3], vs[4])); bm.faces.new((vs[1], vs[5], vs[2]))
    bm.faces.new((vs[0], vs[4], vs[5], vs[1]))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("roof", me); o.location = loc; o.rotation_euler[2] = rot_z
    me.materials.append(mat)
    s = o.modifiers.new("solid", "SOLIDIFY"); s.thickness = thick; s.offset = 1
    c.objects.link(o)
    return o

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

def camera(name, pos, target, lens=32, roll_deg=0.0):
    cd = bpy.data.cameras.new(name); cd.lens = lens; cd.clip_start = 0.05; cd.clip_end = 2000
    o = bpy.data.objects.new(name, cd); bpy.context.scene.collection.objects.link(o)
    o.location = pos; look_at(o, target)
    if roll_deg: o.rotation_euler.rotate_axis("Z", math.radians(roll_deg))
    return o

# ---------------------------------------------------------------- character cards (flat, L019)
CARD_H = 1.95       # 1000 px card -> metres (adult ~1.75 m)
SOLE_PX = 975

def card_material(png):
    """Card lit by the scene (reference grammar): image x CARD_LIGHT tint x soft top-light gradient + rim.
    The tint is set per frame by set_card_light (sun/shade, preset colour). Ink inside the PNG stays dark."""
    key = "card:" + os.path.basename(png)
    if key in bpy.data.materials: return bpy.data.materials[key]
    m = bpy.data.materials.new(key); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); L = nt.links
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = bpy.data.images.load(png, check_existing=True)
    tex.interpolation = "Cubic"; tex.extension = "CLIP"
    light = nt.nodes.new("ShaderNodeRGB"); light.name = "CARD_LIGHT"; light.outputs[0].default_value = (1, 1, 1, 1)
    uv = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    L.new(uv.outputs["UV"], sep.inputs[0])
    grad = math_(nt, "ADD", math_(nt, "MULTIPLY", sep.outputs["Y"], 0.22), 0.86)      # 0.86 at the feet -> 1.08 at the head
    gcol = nt.nodes.new("ShaderNodeCombineXYZ")
    for i in range(3): L.new(grad, gcol.inputs[i])
    c = _vmul(nt, tex.outputs["Color"], light.outputs[0])
    c = _vmul(nt, c, gcol.outputs[0])
    em = nt.nodes.new("ShaderNodeEmission"); L.new(c, em.inputs["Color"])
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mix = nt.nodes.new("ShaderNodeMixShader")
    L.new(tex.outputs["Alpha"], mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(em.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs["Surface"])
    try: m.surface_render_method = "DITHERED"
    except Exception: pass
    return m

CARD_SHADE = (0.62, 0.66, 0.88)   # blue shade multiplier when a card stands in shadow (shade hue 210-240)

def set_card_light(obj, preset_name):
    """Tint a card by whether its chest point sees the sun (scene ray cast) and the preset light colour."""
    p = PRESETS[preset_name]; sun = LOOK["sun"]
    d = sun.matrix_world.to_quaternion() @ Vector((0, 0, 1))          # direction toward the sun
    origin = obj.matrix_world.translation + Vector((0, 0, CARD_H * 0.55)) + d * 0.3
    hit = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), origin, d, distance=200)[0]
    lit = lin(p["lit"])[:3]
    t = tuple(l * s for l, s in zip(lit, CARD_SHADE)) if hit else lit
    t = tuple(min(1.25, v * 1.0) for v in t)
    for slot in obj.material_slots:
        if slot.material and "CARD_LIGHT" in slot.material.node_tree.nodes:
            slot.material.node_tree.nodes["CARD_LIGHT"].outputs[0].default_value = (*t, 1)

def card(c, png, name):
    """Upright plane; origin at the soles; faces -Y before yaw."""
    w = CARD_H * 0.6
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    zb = -CARD_H * (1000 - SOLE_PX) / 1000
    vs = [bm.verts.new(p) for p in [(-w / 2, 0, zb), (w / 2, 0, zb), (w / 2, 0, zb + CARD_H), (-w / 2, 0, zb + CARD_H)]]
    f = bm.faces.new(vs); uv = bm.loops.layers.uv.new()
    for lp, t in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]): lp[uv].uv = t
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); me.materials.append(card_material(png)); c.objects.link(o)
    return o

def face_camera(obj, cam):
    v = cam.matrix_world.translation - obj.matrix_world.translation
    obj.rotation_euler = (0, 0, math.atan2(-v.x, v.y) + math.pi) if False else (0, 0, math.atan2(v.x, -v.y) * -1)

def yaw_to(obj, cam_pos):
    v = Vector(cam_pos) - obj.location
    # plane normal is -Y; rotate around Z so the normal points at the camera
    obj.rotation_euler = (0, 0, math.atan2(v.x, -v.y))

def contact_blob(c, loc, r=0.28):
    m = bpy.data.materials.get("blob")
    if not m:
        m = bpy.data.materials.new("blob"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links
        out = nt.nodes.new("ShaderNodeOutputMaterial"); tc = nt.nodes.new("ShaderNodeTexCoord")
        grad = nt.nodes.new("ShaderNodeTexGradient"); grad.gradient_type = "SPHERICAL"
        L.new(tc.outputs["Object"], grad.inputs[0])
        a = math_(nt, "MULTIPLY", grad.outputs["Fac"], 0.55, clamp=True)
        em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = lin("#3a3f66")
        tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mix = nt.nodes.new("ShaderNodeMixShader")
        L.new(a, mix.inputs[0]); L.new(tr.outputs[0], mix.inputs[1]); L.new(em.outputs[0], mix.inputs[2])
        L.new(mix.outputs[0], out.inputs["Surface"])
        try: m.surface_render_method = "BLENDED"
        except Exception: pass
    bpy.ops.mesh.primitive_plane_add(size=1, location=(loc[0], loc[1], loc[2] + 0.015))  # L008
    o = bpy.context.active_object; o.scale = (r * 2, r * 1.3, 1); o.data.materials.append(m)
    o.visible_shadow = False
    return put(o, c)

# ---------------------------------------------------------------- render helpers
def status(path, **kw):
    kw["t"] = time.time()
    json.dump(kw, open(path, "w"))

def render_still(path, cam, res=None):
    sc = bpy.context.scene; sc.camera = cam
    if res: sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = "PNG"; sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

# ---------------------------------------------------------------- GPU ink (inverted hull) — replaces Freestyle (L108)
def ink_material():
    m = bpy.data.materials.get("ink")
    if m: return m
    m = bpy.data.materials.new("ink"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = lin("#0b0a0c")
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    m.use_backface_culling = True
    try: m.use_backface_culling_shadow = True
    except Exception: pass
    return m

def hull_ink(objs, px_at_6m=4.6, ref_height=2560):
    """Outline thickness in metres chosen so a line is ~px_at_6m px at 6 m for the reference lens; far objects
    get proportionally thicker shells so lines stay ~3 px (matches the ink.ts near/far targets)."""
    ink = ink_material()
    for o in objs:
        if o.type != "MESH" or not o.data.materials: continue
        if ink.name not in [m.name for m in o.data.materials if m]:
            o.data.materials.append(ink)
        idx = [m.name if m else "" for m in o.data.materials].index(ink.name)
        d = max(6.0, (o.location.length if o.location.length > 0 else 6.0))
        t = 0.023 * (d / 6.0) ** 0.6 * px_at_6m / 4.6
        s = o.modifiers.new("ink", "SOLIDIFY")
        s.thickness = t; s.offset = 1.0; s.use_flip_normals = True; s.use_rim = False
        s.material_offset = idx; s.use_quality_normals = True
        o.visible_shadow = o.visible_shadow  # hull follows the object's shadow flag

def card_point(card_obj, px, py):
    """World position of a pixel (600x1000 card space) on a yawed card."""
    w = CARD_H * 0.6
    lx = (px / 600 - 0.5) * w
    lz = (SOLE_PX - py) / 1000 * CARD_H
    return card_obj.matrix_world @ Vector((lx, -0.01, lz))
