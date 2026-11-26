# v12: NEW STORY TEST, "The Dragon Jar" (Zhang Heng's seismoscope, AD 132)

The user asked for a test on a different, harder story to find the weak spots in the engine.

## Engine split (version update)
- `kit.js` holds everything that is not tied to one story:
  - painters and the puppet character
  - renderer, depth-ink and grade post pass, motion blur
  - `camRig` (creep + beat snap + arc + whips)
  - `makeHL` (semantic highlight on the object's mesh)
  - `makeCollide` (collision gate)
  - shadows
- `scene.js` holds only this story: set, props, cast and timeline. A new story is now just one new `scene.js`.

## The story set
- **Palace hall:** stone floor, lacquer walls with lattice windows, red columns, beams, lanterns with point lights, carpet, a 3-step dais, throne, incense burner, plants, and an unlabeled cat figurine as a sight gag.
- **Dragon jar (real 3D):**
  - lathe body with bands
  - 8 dragon heads, each with neck, snout, eyes, horns, dorsal fins, a hinged jaw and a ball
  - 8 toads with lip rings
  - the ball falls under gravity (g = 9.8), lands and bounces slightly
- **Cast:** Zhang Heng (blue robe) and the Emperor (gold robe, 3D crown).
- **Highlights (L151):** the jar pulses yellow (look here), the dragon pulses red (quake detected), the toad pulses green (it worked).

## Errors this story revealed (the reason for the test)
1. The collision gate found real errors: a ceiling beam inside 2 columns, the cat figurine inside a plant's leaves, and the ball sinking 1.8 cm into the toad's lip (a stale constant).
2. The collision gate gave a false alarm for round objects: the jar's bounding box overlapped the toads. **Kit fix:** a contact or exact-shape test can now be declared per object pair (`contacts`).
3. The first jar was bronze in a brown-red room, so it disappeared. L139 hit again: a hero prop must contrast. It is now verdigris.
4. The dragon heads were too small to read. They are now 2× bigger, but they are still boxy; the kit needs sculpted creature primitives.
5. The puppet has no headwear support, so the crown is a 3D add-on.
6. **The grade and light tuned on the street story do not transfer:**
   - score **80.7** (street v11: 91.6)
   - too dark and too contrasty (ink 0.186, p5 0.098)
   - palette correlation 0.24 (red-dominant)
   - fast-move p90 too low

   Fixed in v13.
