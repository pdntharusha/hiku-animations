## Reference match score: 80.7 / 100  (compare.py v2: + colour grade, OVERDONE flags, history)

| metric | ours | refs mean | refs range | gap | hint |
|---|---|---|---|---|---|
| luma | 0.425 | 0.473 | 0.403-0.551 | 0.98 |  |
| luma_std | 0.264 | 0.211 | 0.186-0.227 | 2.49 | OVERDONE: less contrast |
| sat | 0.556 | 0.471 | 0.291-0.673 | 0.80 |  |
| shade_hue | 185.875 | 177.996 | 25.180-249.345 | 0.12 |  |
| warm | 0.564 | 0.497 | 0.240-0.950 | 0.36 |  |
| ink | 0.186 | 0.114 | 0.055-0.184 | 1.83 | thinner/less ink |
| edge | 0.051 | 0.073 | 0.047-0.108 | 1.44 | more edges/detail |
| detail | 2.771 | 3.009 | 2.770-3.323 | 0.79 |  |
| p5 | 0.098 | 0.155 | 0.103-0.248 | 1.45 | UNDER: lift shadows |
| p95 | 0.838 | 0.827 | 0.775-0.887 | 0.13 |  |
| hi_hue | 40.250 | 122.154 | 35.639-242.641 | 1.55 | highlights warmer |
| hi_sat | 0.490 | 0.518 | 0.446-0.676 | 0.37 |  |
| colorful | 0.841 | 0.724 | 0.499-1.019 | 0.81 |  |
| local_con | 0.072 | 0.054 | 0.044-0.066 | 2.72 | OVERDONE: softer |
| moving_pct | 100.000 | 91.791 | 87.000-99.500 | 0.89 |  |
| move_speed_median | 7.290 | 12.898 | 7.270-26.630 | 0.98 |  |
| move_speed_p90 | 35.370 | 58.081 | 46.260-76.170 | 2.53 | UNDER: more fast whips/pushes |
| cuts_per_10s | 5.000 | 3.031 | 0.440-6.750 | 1.09 | fewer setups |
| hue palette correlation | 0.24 | 1.00 | | 3.05 | palette differs: see hue bins |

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
