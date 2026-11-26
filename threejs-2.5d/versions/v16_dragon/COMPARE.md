## Reference match score: 80.9 / 100  (compare.py v3: setting metrics vs nearest refs; v2 colour grade, OVERDONE flags, history)

_Nearest references by palette (v3): ref#6 (0.59), ref#2 (0.56), ref#3 (0.53)_

| metric | ours | refs mean | refs range | gap | hint |
|---|---|---|---|---|---|
| luma | 0.513 | 0.424 | 0.403-0.454 | 1.81 | OVERDONE: darker |
| luma_std | 0.258 | 0.216 | 0.211-0.225 | 1.91 | OVERDONE: less contrast |
| sat | 0.441 | 0.544 | 0.400-0.673 | 0.96 |  |
| shade_hue | 205.250 | 130.323 | 25.180-233.311 | 1.10 | shift shadows warmer |
| warm | 0.541 | 0.697 | 0.448-0.950 | 0.83 |  |
| ink | 0.130 | 0.114 | 0.055-0.184 | 0.40 |  |
| edge | 0.068 | 0.073 | 0.047-0.108 | 0.34 |  |
| detail | 2.903 | 3.009 | 2.770-3.323 | 0.35 |  |
| p5 | 0.139 | 0.119 | 0.103-0.132 | 0.53 | OVERDONE:  |
| p95 | 0.895 | 0.808 | 0.775-0.833 | 1.09 | OVERDONE: pull highlights down |
| hi_hue | 40.875 | 65.211 | 35.639-117.090 | 0.46 |  |
| hi_sat | 0.468 | 0.560 | 0.482-0.676 | 1.23 | UNDER: richer highlights |
| colorful | 0.771 | 0.737 | 0.562-1.019 | 0.23 |  |
| local_con | 0.081 | 0.054 | 0.044-0.066 | 4.06 | OVERDONE: softer |
| moving_pct | 100.000 | 91.791 | 87.000-99.500 | 0.89 |  |
| move_speed_median | 7.210 | 12.898 | 7.270-26.630 | 1.00 |  |
| move_speed_p90 | 33.220 | 58.081 | 46.260-76.170 | 2.77 | UNDER: more fast whips/pushes |
| cuts_per_10s | 7.500 | 3.031 | 0.440-6.750 | 2.48 | OVERDONE: fewer setups |
| hue palette correlation | 0.56 | 1.00 | | 1.76 | palette differs: see hue bins |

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
| v16-dragon | 80.9 |
