// Mizo cast tool v2.0.0 (2026-11-25): reference-matched faces.
// Apply one of the 20 standard poses to a character.
import { CharSpec, DrawOpts } from "./character";
import { PoseVariant } from "./roster";

export const applyPose = (s: CharSpec, p: PoseVariant): { spec: CharSpec; opts: DrawOpts } => {
  const arms = s.arms.map((a, i) => {
    const want = p.arms[i];
    if (want === "keep" || a.pose === "hidden") return a;
    return { ...a, pose: want };
  }) as CharSpec["arms"];
  const props = { ...(s.props ?? {}) };
  if (p.arms[0] !== "keep") delete props.l;
  if (p.arms[1] !== "keep") delete props.r;
  // a two-handed prop needs both hands
  if (props.r?.k === "barbell" && p.arms[0] !== "keep") delete props.r;
  const legs = p.expr === "furious" || p.expr === "shocked" ? { ...s.legs, stance: s.legs.stance === "tiptoe" ? "tiptoe" : ("wide" as const) } : s.legs;
  return { spec: { ...s, arms, props, legs, exprMod: undefined, fx: undefined }, opts: { expr: p.expr } };
};
