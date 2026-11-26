# blender -b --factory-startup --gpu-backend opengl -P lib_catalog.py
# Builds D:\MizoStudio\assets\library\library_catalog.json + thumbnails + per-pack contact sheets.
import bpy, os, json, re, time, math, sys
import numpy as np
from mathutils import Vector
LIB = r'D:\MizoStudio\assets\library'
TH = os.path.join(LIB, '_thumbs'); SH = os.path.join(LIB, '_sheets')
os.makedirs(TH, exist_ok=True); os.makedirs(SH, exist_ok=True)
PRI = {'.glb': 0, '.gltf': 1, '.fbx': 2, '.obj': 3, '.blend': 4}
GENRE = {
 'car_kit': 'vehicle road city', 'toy_car': 'vehicle toy', 'train_kit': 'vehicle rail train', 'watercraft': 'vehicle sea boat',
 'nature': 'nature forest outdoor', 'city_kit': 'city town street', 'roads': 'road street city', 'industrial': 'city factory',
 'furniture': 'interior home', 'fantasy_town': 'village medieval fantasy', 'castle': 'castle medieval history',
 'pirate': 'sea pirate history', 'space': 'space scifi', 'food': 'food kitchen', 'holiday': 'winter christmas festival',
 'graveyard': 'spooky night', 'survival': 'camp outdoor', 'mini_market': 'shop interior city', 'modular_buildings': 'city building',
 'city_builder': 'city town', 'dungeon': 'dungeon fantasy interior', 'hexagon': 'medieval village fantasy', 'prototype': 'blockout',
 'stylized_nature': 'nature forest outdoor', 'medieval_village': 'village medieval history', 'fantasy_props': 'props fantasy medieval',
 'cars': 'vehicle road city', 'public_transport': 'vehicle bus city', 'buildings': 'city building', 'house_interior': 'interior home',
 'trees': 'nature forest', 'nature_pack': 'nature outdoor', 'crops': 'farm field', 'food_pack': 'food kitchen',
 'spaceships': 'space scifi vehicle', 'sci_fi': 'scifi space', 'medieval_buildings': 'village medieval', 'survival_pack': 'camp outdoor',
 'animation_library': 'animation humanoid', 'retro_urban': 'city street', 'racing': 'vehicle race road',
 'platformer': 'kids game', 'conveyor': 'factory', 'factory': 'factory industrial', 'mini_characters': 'humanoid crowd',
 'blocky_characters': 'humanoid crowd', 'animated_characters': 'humanoid crowd', 'cube_pets': 'animal pet', 'desert': 'desert outdoor',
 'ship_pack': 'sea boat vehicle', 'pirate_pack': 'sea pirate', 'street_pack': 'city street', 'houses': 'village house',
 'monsters': 'monster creature', 'knight': 'medieval humanoid', 'robot': 'scifi robot', 'mech': 'scifi robot', 'fish': 'sea animal',
 'animales': 'animal', 'furniture': 'interior home', 'space_assets': 'space scifi', 'tower_defense': 'game fantasy', 'minigolf': 'park game',
 'coaster': 'park ride', 'hexagon_kit': 'terrain', 'mini_arena': 'arena', 'mini_dungeon': 'dungeon', 'posed_humans': 'crowd humanoid', 'rpg': 'fantasy props'}
def tags_for(pack, stem):
    t = set(w for w in re.split(r'[_\-\s.]+|(?<=[a-z])(?=[A-Z])|\d+', stem.lower()) if len(w) > 1)
    for k, v in GENRE.items():
        if k in pack: t.update(v.split())
    return sorted(t)
_inited = [False]
def reset():
    for coll in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.actions,
                 bpy.data.armatures, bpy.data.cameras, bpy.data.lights, bpy.data.collections):
        if len(coll): bpy.data.batch_remove(list(coll))
    bpy.data.orphans_purge(do_recursive=True)
    if _inited[0]: return
    _inited[0] = True
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_WORKBENCH'
    sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'TEXTURE'
    sc.display.shading.show_object_outline = True
    sc.render.resolution_x = sc.render.resolution_y = 160
    sc.render.film_transparent = False
    sc.world = bpy.data.worlds.new('w'); sc.world.color = (0.85, 0.87, 0.9)
    sc.render.image_settings.file_format = 'PNG'
def imp(p):
    e = os.path.splitext(p)[1].lower()
    if e in ('.glb', '.gltf'): bpy.ops.import_scene.gltf(filepath=p)
    elif e == '.fbx': bpy.ops.import_scene.fbx(filepath=p)
    elif e == '.obj': bpy.ops.wm.obj_import(filepath=p)
    elif e == '.blend':
        with bpy.data.libraries.load(p) as (s, d): d.objects = s.objects
        for o in d.objects:
            if o: bpy.context.scene.collection.objects.link(o)
# ---- collect files: one per (pack, stem), best format
best = {}
for pack in sorted(os.listdir(LIB)):
    pdir = os.path.join(LIB, pack)
    if not os.path.isdir(pdir) or pack.startswith('_') or pack == 'polyhaven_skies': continue
    for dp, dn, fn in os.walk(pdir):
        if any(s in dp.lower() for s in ('preview', 'isometric', 'sprites', 'textures_only')): continue
        for f in fn:
            st, e = os.path.splitext(f); e = e.lower()
            if e not in PRI: continue
            k = (pack, st.lower())
            p = os.path.join(dp, f)
            if k not in best or PRI[e] < PRI[os.path.splitext(best[k])[1].lower()]: best[k] = p
items = sorted(best.items())
out = []; t0 = time.time(); errs = 0
STATUS = os.path.join(LIB, 'catalog_status.json')
for i, ((pack, stem), p) in enumerate(items):
    rel = os.path.relpath(p, LIB)
    ent = {'id': pack + '/' + stem, 'pack': pack, 'file': rel, 'fmt': os.path.splitext(p)[1][1:].lower()}
    try:
        reset(); imp(p)
        objs = [o for o in bpy.data.objects if o.type == 'MESH']
        pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
        if not pts: raise Exception('no mesh')
        lo = Vector([min(q[j] for q in pts) for j in range(3)]); hi = Vector([max(q[j] for q in pts) for j in range(3)])
        dim = hi - lo
        dg = bpy.context.evaluated_depsgraph_get()
        tris = sum(len(o.evaluated_get(dg).data.loop_triangles) if hasattr(o.data, 'loop_triangles') else 0 for o in objs)
        ent.update(dims=[round(x, 3) for x in dim], tris=tris, meshes=len(objs),
                   rigged=any(o.type == 'ARMATURE' for o in bpy.data.objects),
                   actions=[a.name for a in bpy.data.actions][:40],
                   textured=any(n.type == 'TEX_IMAGE' for m in bpy.data.materials if m.use_nodes for n in m.node_tree.nodes),
                   tags=tags_for(pack, stem))
        # thumbnail: 3/4 view framed on the bounds
        c = (lo + hi) / 2; r = max(dim.length / 2, 0.01)
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.scene.collection.objects.link(cam)
        cam.data.lens = 50; d = r / math.tan(math.radians(18)) * 1.05
        cam.location = c + Vector((d * 0.62, -d * 0.62, d * 0.48))
        cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
        bpy.context.scene.camera = cam
        tp = os.path.join(TH, pack, stem + '.png'); os.makedirs(os.path.dirname(tp), exist_ok=True)
        bpy.context.scene.render.filepath = tp; bpy.ops.render.render(write_still=True)
        ent['thumb'] = os.path.relpath(tp, LIB)
    except Exception as ex:
        ent['error'] = str(ex)[:120]; errs += 1
    out.append(ent)
    if i % 20 == 0:
        with open(STATUS, 'w') as fh: json.dump({'i': i, 'n': len(items), 'errs': errs, 'secs': round(time.time() - t0)}, fh)
with open(os.path.join(LIB, 'library_catalog.json'), 'w') as fh: json.dump(out, fh, indent=0)
# ---- contact sheets: 8x8 thumbs per page, label strip drawn as filename index in json
packs = {}
for e in out:
    if 'thumb' in e: packs.setdefault(e['pack'], []).append(e)
index = {}
for pack, es in packs.items():
    for pg in range(0, len(es), 64):
        chunk = es[pg:pg + 64]; S = 160
        sheet = np.ones((8 * S, 8 * S, 4), dtype=np.float32)
        for j, e in enumerate(chunk):
            im = bpy.data.images.load(os.path.join(LIB, e['thumb']))
            px = np.array(im.pixels[:], dtype=np.float32).reshape(im.size[1], im.size[0], 4)[:S, :S]
            r, cidx = j // 8, j % 8
            y0 = (7 - r) * S  # blender images are bottom-up
            sheet[y0:y0 + px.shape[0], cidx * S:cidx * S + px.shape[1]] = px
            bpy.data.images.remove(im)
        name = '%s_p%d' % (pack, pg // 64 + 1)
        img = bpy.data.images.new(name, 8 * S, 8 * S, alpha=True)
        img.pixels = sheet.ravel(); img.filepath_raw = os.path.join(SH, name + '.png'); img.file_format = 'PNG'; img.save()
        index[name] = [e['id'] for e in chunk]
with open(os.path.join(SH, 'sheet_index.json'), 'w') as fh: json.dump(index, fh, indent=1)
with open(STATUS, 'w') as fh: json.dump({'i': len(items), 'n': len(items), 'errs': errs, 'secs': round(time.time() - t0), 'done': True}, fh)
