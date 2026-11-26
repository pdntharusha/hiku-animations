# 2.5D test drive v11

## What changed in this version
- **Value-based colour grade.** Mid-tones and shadows get saturation ×1.42. Bright, saturated highlights (HSV value > 0.7) drop to ×0.55. In v10 the grade keyed on luma, which missed the bright blue sky (luma 0.56).
- **Shadows.** The cast-shadow tint is a little deeper.
- **Bug found and fixed.** A duplicated grade line had applied saturation twice.

## Result
Score **91.6**. Saturation and highlight saturation are now inside the reference range. Remaining gaps: ink ratio (0.070 vs 0.114) and fast-move p90.
