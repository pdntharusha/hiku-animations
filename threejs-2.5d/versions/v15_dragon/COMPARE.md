## Reference match score: 84.1 / 100  (compare.py v3: setting metrics vs nearest refs; v2 colour grade, OVERDONE flags, history)

_Nearest references by palette (v3): ref#3 (0.30), ref#1 (0.28), ref#2 (0.27)_

| metric | ours | refs mean | refs range | gap | hint |
|---|---|---|---|---|---|
| luma | 0.488 | 0.469 | 0.417-0.535 | 0.39 |  |
| luma_std | 0.238 | 0.203 | 0.186-0.214 | 1.71 | OVERDONE: less contrast |
| sat | 0.453 | 0.463 | 0.400-0.558 | 0.09 |  |
| shade_hue | 201.500 | 94.879 | 25.180-132.478 | 1.56 | OVERDONE: shift shadows warmer |
| warm | 0.371 | 0.635 | 0.448-0.950 | 1.40 | UNDER: more warm colours (reds/oranges) |
| ink | 0.125 | 0.114 | 0.055-0.184 | 0.28 |  |
| edge | 0.062 | 0.073 | 0.047-0.108 | 0.69 |  |
| detail | 2.814 | 3.009 | 2.770-3.323 | 0.65 |  |
| p5 | 0.139 | 0.167 | 0.121-0.248 | 0.70 |  |
| p95 | 0.853 | 0.832 | 0.815-0.848 | 0.25 |  |
| hi_hue | 79.875 | 95.236 | 35.639-132.978 | 0.29 |  |
| hi_sat | 0.462 | 0.484 | 0.448-0.523 | 0.29 |  |
| colorful | 0.778 | 0.634 | 0.562-0.709 | 1.00 | OVERDONE:  |
| local_con | 0.071 | 0.054 | 0.044-0.066 | 2.59 | OVERDONE: softer |
| moving_pct | 99.600 | 91.791 | 87.000-99.500 | 0.85 |  |
| move_speed_median | 8.730 | 12.898 | 7.270-26.630 | 0.73 |  |
| move_speed_p90 | 40.240 | 58.081 | 46.260-76.170 | 1.99 | UNDER: more fast whips/pushes |
| cuts_per_10s | 6.250 | 3.031 | 0.440-6.750 | 1.79 | fewer setups |
| hue palette correlation | 0.28 | 1.00 | | 2.87 | palette differs: see hue bins |

### Version history

| version | score |
|---|---|
| v5 | 89.1 |
| v6 | 89.4 |
| v7 | 87.1 |
| v8 | 89.2 |
| v9 | 91.2 |
| v10 | 91.5 |
| v11 | 91.6 |
| v12-dragon | 80.7 |
| v13-dragon | 82.4 |
| v15-dragon | 84.1 |
