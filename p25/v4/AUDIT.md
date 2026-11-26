# 2.5D look test v4 (2026-11-27): flatness audit + 3D conversion

Tool: `window.audit(frames)` in scene.js projects every object's bounds through the camera on 7 sampled frames and sums its screen share. Each object is a `2D card` or a `3D volume`; a 2D card is either allowed (sky, clouds, the 2D puppet house style, FX, decals, the hall facade on its 3D block) or flagged MAKE 3D with the recipe to build it.
Run: `MODE=flat AUDIT=1 python3 shoot.py 0 x` (v3-style cards) and `MODE=3d AUDIT=1 python3 shoot.py 0 x` (converted). Screen % can pass 100 because objects overlap.

## mode = flat: flat-to-fix 171.1%, 3D volume 5.8%

| object | type | screen % | verdict |
|---|---|---|---|
| tree | 2D card | 169 | MAKE 3D: trunk cylinder + branch cylinders + icosphere canopy clusters, toon shading, ink hull |
| sky | 2D card | 100 | allowed: background painting (refs also paint the sky) |
| hall | 2D card | 38.4 | allowed: facade painting on a 3D block |
| character | 2D card | 27.8 | allowed: house style: 2D puppet (planned: layered parallax) |
| dust | 2D card | 16.8 | allowed: FX sprite |
| shadow | 2D card | 10.6 | allowed: contact shadow decal |
| car | 3D volume | 5.8 | ok |
| flowers | 2D card | 2.7 | allowed: small far decal |
| bench | 2D card | 0.8 | MAKE 3D: slat boxes + leg boxes |
| cloud | 2D card | 0.7 | allowed: background painting |
| lamp | 2D card | 0.5 | MAKE 3D: post cylinder + tube arm + glowing sphere head |
| sign | 2D card | 0.5 | MAKE 3D: post cylinder + box sign with painted faces |
| bin | 2D card | 0.3 | MAKE 3D: tapered cylinder + lid |
| bush | 2D card | 0 | MAKE 3D: icosphere cluster |

## mode = 3d: flat-to-fix 0%, 3D volume 128.4%

| object | type | screen % | verdict |
|---|---|---|---|
| tree | 3D volume | 121.5 | ok |
| sky | 2D card | 100 | allowed: background painting (refs also paint the sky) |
| hall | 2D card | 38.4 | allowed: facade painting on a 3D block |
| character | 2D card | 27.8 | allowed: house style: 2D puppet (planned: layered parallax) |
| dust | 2D card | 16.8 | allowed: FX sprite |
| car | 3D volume | 5.8 | ok |
| shadow | 2D card | 4.6 | allowed: contact shadow decal |
| flowers | 2D card | 2.7 | allowed: small far decal |
| cloud | 2D card | 0.7 | allowed: background painting |
| bench | 3D volume | 0.4 | ok |
| bin | 3D volume | 0.4 | ok |
| sign | 3D volume | 0.2 | ok |
| lamp | 3D volume | 0.1 | ok |
| bush | 2D card | 0 | MAKE 3D: icosphere cluster |

## Changes vs v3
- Hall: brick boxes behind the painted facade (side walls and roof show as the camera moves), ink edges.
- Car: extruded 3D body with the painted side on both faces, 4 cylinder wheels, ink hull and crease lines.
- Trees, lamps, benches, bins, HOYT DR sign, cones: real primitives with 3-step toon shading from a sun light, ink hulls.
- Atmospheric fog for depth; wider camera arcs for stronger parallax.

Still 2D on purpose: sky and clouds (painted, as in the references), Compton (2D puppet house style; next: layered head and arm planes for parallax), FX sprites and decals.