"""Mizo asset kit: pull any CC0 library model into a Mizo set, toon-shaded and inked.
   import sys; sys.path.append(r'D:\\MizoStudio\\kit'); import assetkit as ak
   ak.load_catalog();  ak.find('car')  ->  list of entries
   o = ak.place('kenney_car_kit/sedan', loc=(3,0,0), rot_z=90, height=1.5)   # real metres
   ak.scatter('tree', n=40, area=((-60,-60),(60,60)), avoid=[((0,0),12)], seed=3)
Rules: L128 every imported material -> MizoToon (never Principled in a render), L129 hull ink on all props,
L130 real-world height from SIZES unless given, L131 instances share mesh data (memory)."""
import bpy, bmesh, json, os, math, random, re
from mathutils import Vector
import mizokit as mk
LIB = r'D:\MizoStudio\assets\library'
CAT = None
_CACHE = {}
INK_GAIN = 0.8   # props slightly thinner than hero sets
# typical real heights in metres, matched against the asset name (first hit wins)
SIZES = [('truck',3.2),('bus',3.1),('van',2.3),('tractor',2.6),('police',1.5),('taxi',1.5),('ambulance',2.6),
 ('firetruck',3.0),('car',1.45),('sedan',1.45),('suv',1.8),('train|locomotive|wagon',4.0),('boat|ship',2.5),
 ('pine|tree',7.0),('palm',8.0),('bush|shrub',1.0),('rock',1.2),('cliff',8.0),('grass|flower|plant',0.4),
 ('fence',1.1),('lamp|streetlight|light_post',4.5),('bench',0.9),('chair',0.95),('table',0.78),('bed',0.6),
 ('door',2.1),('house|building',7.5),('tower|skyscraper',30.0),('barrel',0.9),('crate|box',0.8),
 ('mushroom',0.3),('cow',1.45),('horse',1.65),('sheep',0.9),('pig',0.8),('dog|pug',0.55),('cat',0.3)]

def load_catalog():
    global CAT
    CAT = json.load(open(os.path.join(LIB, 'library_catalog.json')))
    return len(CAT)

def find(query, pack=None, limit=50):
    """query words are AND-ed; matches name, pack and tags."""
    if CAT is None: load_catalog()
    qs = query.lower().split()
    out = [e for e in CAT if all(q in (e['id'] + ' ' + ' '.join(e.get('tags', []))).lower() for q in qs)
           and (pack is None or e['pack'] == pack)]
    return out[:limit]

# tile-based kits are modelled at 1 unit = 1 tile; one scale for the whole pack keeps them consistent
PACK_SCALE = {'kenney_city_kit_roads': 8.0, 'kenney_city_kit_suburban': 8.0, 'kenney_city_kit_commercial': 8.0,
              'kenney_city_kit_industrial': 8.0, 'kenney_modular_buildings': 3.0, 'kaykit_city_builder_bits_10': 4.0,
              'kaykit_medieval_hexagon_pack_10': 4.0}

def real_height(name):
    toks = [t for t in re.split(r'[^a-z]+', name.lower().split('/')[-1]) if t]
    for pat, h in SIZES:
        for a in pat.split('|'):
            if any(t == a or t == a + 's' or (len(a) >= 4 and t.endswith(a)) for t in toks): return h
    return None

def _import(path):
    before = set(bpy.data.objects)
    ext = os.path.splitext(path)[1].lower()
    if ext in ('.glb', '.gltf'): bpy.ops.import_scene.gltf(filepath=path)
    elif ext == '.fbx': bpy.ops.import_scene.fbx(filepath=path)
    elif ext == '.obj': bpy.ops.wm.obj_import(filepath=path)
    elif ext == '.blend':
        with bpy.data.libraries.load(path) as (src, dst): dst.objects = src.objects
        for o in dst.objects:
            if o: bpy.context.scene.collection.objects.link(o)
    new = [o for o in bpy.data.objects if o not in before]
    for o in list(new):
        if o.type in ('LIGHT', 'CAMERA'):
            bpy.data.objects.remove(o); new.remove(o)
    return new

def toonify(objs, shade=mk.DEFAULT_SHADE, tint=None):
    """Swap every Principled material for MizoToon, keeping the colour or the texture (colormap atlases)."""
    done = {}
    for o in objs:
        if o.type != 'MESH': continue
        for slot in o.material_slots:
            m = slot.material
            if not m or m.name == 'ink' or m.name.startswith('toon_'): continue
            if m.name in done: slot.material = done[m.name]; continue
            col, img = (0.8, 0.8, 0.8, 1), None
            if m.use_nodes:
                for n in m.node_tree.nodes:
                    if n.type == 'BSDF_PRINCIPLED':
                        bc = n.inputs['Base Color']
                        col = tuple(bc.default_value)
                        if bc.is_linked:
                            src = bc.links[0].from_node
                            if src.type == 'TEX_IMAGE': img = src.image
                    elif n.type == 'TEX_IMAGE' and img is None: img = n.image
            else:
                col = tuple(m.diffuse_color)
            hexc = '#%02x%02x%02x' % tuple(int(max(0, min(1, c)) ** (1 / 2.2) * 255) for c in col[:3])
            if any(w in m.name.lower() for w in ("leaf", "leaves", "foliage", "needle")) and tint is None:
                img = None; hexc = '#5d9e3f'                 # leaf textures read as noisy clumps: flat green (V002)
            t = mk.toon('toon_' + m.name, tint or hexc, shade=shade)
            if img is not None and tint is None:
                nt = t.node_tree; g = [n for n in nt.nodes if n.type == 'GROUP'][0]
                if not g.inputs['Base'].is_linked:
                    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; tx.interpolation = 'Closest'
                    nt.links.new(tx.outputs['Color'], g.inputs['Base'])
            done[m.name] = t; slot.material = t
    return done

def _bounds(objs):
    pts = [o.matrix_world @ Vector(c) for o in objs if o.type == 'MESH' for c in o.bound_box]
    if not pts: return Vector((0, 0, 0)), Vector((0, 0, 0))
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi

def _master(entry):
    """Import once, toonify, ink, normalise (feet at z=0, centred), hide; later calls instance it."""
    if entry['id'] in _CACHE: return _CACHE[entry['id']]
    objs = _import(os.path.join(LIB, entry['file']))
    bpy.context.view_layer.update()
    # L133: kit meshes split vertices at hard edges -> inverted hull breaks into dashes. Weld, keep flat look.
    for me in {o.data for o in objs if o.type == 'MESH'}:
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
        bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = False
    toonify(objs)
    root = bpy.data.objects.new('M_' + entry['id'].replace('/', '__'), None)
    bpy.context.scene.collection.objects.link(root)
    for o in objs:
        if o.parent is None: o.parent = root
    bpy.context.view_layer.update()
    lo, hi = _bounds(objs)
    for o in objs:
        if o.parent == root: o.location -= Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    bpy.context.view_layer.update()
    mk.hull_ink([o for o in objs if o.type == 'MESH'])
    lib = mk.coll('_asset_masters'); lib.hide_render = True; lib.hide_viewport = True
    for o in [root] + objs:
        for c in list(o.users_collection): c.objects.unlink(o)
        lib.objects.link(o)
    _CACHE[entry['id']] = (root, objs, (hi - lo).z or 1.0, entry)
    return _CACHE[entry['id']]

def place(asset_id, loc=(0, 0, 0), rot_z=0.0, height=None, scale=None, collection='props', name=None):
    """Instance a library asset (linked mesh data). height in metres; default from SIZES, else native size."""
    if CAT is None: load_catalog()
    entry = next((e for e in CAT if e['id'] == asset_id), None) or (find(asset_id) or [None])[0]
    if entry is None: raise KeyError(asset_id)
    root, objs, h, entry = _master(entry)
    if scale is None:
        if height: scale = height / h
        elif entry['pack'] in PACK_SCALE: scale = PACK_SCALE[entry['pack']]
        else:
            target = real_height(entry['id']); scale = (target / h) if target else 1.0
    c = mk.coll(collection)
    top = bpy.data.objects.new(name or entry['id'].split('/')[-1], None); c.objects.link(top)
    mp = {root: top}
    for o in objs:
        n = o.copy()  # shares mesh data; modifiers (ink) copied
        c.objects.link(n); mp[o] = n
    for o in objs:
        mp[o].parent = mp.get(o.parent, top)
    top.location = loc; top.rotation_euler = (0, 0, math.radians(rot_z)); top.scale = (scale,) * 3
    bpy.context.view_layer.update()
    d = max(6.0, Vector(loc).length)
    t_world = 0.023 * (d / 6.0) ** 0.6 * INK_GAIN          # same curve as mk.hull_ink, in world metres
    for n in mp.values():
        m = n.modifiers.get('ink') if n.type == 'MESH' else None
        if m: m.thickness = t_world / max(1e-4, n.matrix_world.to_scale().x)
    return top

def scatter(query, n, area, avoid=(), seed=0, height_jitter=0.25, pack=None, collection='scatter', far_no_shadow=40.0):
    """Random placement of matching assets. avoid: [((x,y),radius)]. Far ones skip shadows (L105)."""
    pool = find(query, pack=pack, limit=500)
    if not pool: return []
    rnd = random.Random(seed); out = []; tries = 0
    (x0, y0), (x1, y1) = area
    while len(out) < n and tries < n * 30:
        tries += 1
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if any((x - ax) ** 2 + (y - ay) ** 2 < r * r for (ax, ay), r in avoid): continue
        e = rnd.choice(pool); j = rnd.uniform(1 - height_jitter, 1 + height_jitter)
        if e['pack'] in PACK_SCALE: o = place(e['id'], (x, y, 0), rnd.uniform(0, 360), scale=PACK_SCALE[e['pack']] * j, collection=collection)
        else:
            base = real_height(e['id'])
            o = place(e['id'], (x, y, 0), rnd.uniform(0, 360), height=base * j if base else None, collection=collection)
        if math.hypot(x, y) > far_no_shadow:
            for ch in o.children_recursive: ch.visible_shadow = False
        out.append(o)
    return out
