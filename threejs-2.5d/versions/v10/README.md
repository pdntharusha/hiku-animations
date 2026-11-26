# 2.5D test drive v10

## What changed in this version
- **Real cast shadows.** The sun uses a 2048 PCF-soft shadow map. Trees, car, props and the character card cast shadows onto a shadow-catcher over the street. The toon meshes receive shadows too. The shadow tint is plum-grey, not blue.
- **Grade.** The bright blue sky is pale (it made up 47 % of the saturated highlights).
- **Collisions.** 0.

## Result
Score **91.5**. Shade hue is now matched (174 vs refs 178). Remaining gaps:
- overall saturation is low (0.36 vs 0.47)
- highlights are too saturated
- ink ratio

Next step: more saturation in the mid-tones and shadows, paler highlights.
