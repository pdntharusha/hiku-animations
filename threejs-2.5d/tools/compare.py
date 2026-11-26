"""Pixel-level comparison of a Mizo clip against the 11 reference videos (numbers only, never their content).
python3 compare.py ours.mp4 [out.md]
Metrics per frame at 2 fps, 540x960: luma mean/std, saturation, shade hue (dark-ish pixels), ink ratio (near-black),
edge density (Canny), detail (Laplacian variance), hue histogram (12 bins), plus camera motion from ref-tools/motion.py.
Each metric gets a gap = |ours - ref| / ref_spread (spread = std across refs, floor 10% of mean). Score = 100 - 15*mean(gap), clipped.
"""
import sys, os, json, glob, subprocess
import numpy as np, cv2

REF = '/home/claude/ref/src'; CACHE = '/home/claude/p25/ref_pixel_metrics_v2.json'   # v2: + colour-grade metrics
HIST = '/home/claude/p25/HISTORY.csv'
MOTION = '/home/claude/ref/motion.py'

def frames(path, fps=2):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={fps},scale=540:960', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(540 * 960 * 3)
        if len(b) < 540 * 960 * 3: break
        yield np.frombuffer(b, np.uint8).reshape(960, 540, 3)

def pixel_metrics(path):
    acc = {k: [] for k in ('luma', 'luma_std', 'sat', 'ink', 'edge', 'detail', 'shade_hue', 'warm', 'p5', 'p95', 'hi_hue', 'hi_sat', 'colorful', 'local_con')}; hh = np.zeros(12)
    for f in frames(path):
        f = f[60:780]                     # skip caption band / bottom UI area of refs (y 780-960 at 540x960)
        hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        v = hsv[..., 2] / 255.0; s = hsv[..., 1] / 255.0; h = hsv[..., 0] * 2.0
        acc['luma'].append(g.mean() / 255); acc['luma_std'].append(g.std() / 255); acc['sat'].append(s.mean())
        acc['ink'].append((g < 40).mean()); acc['edge'].append((cv2.Canny(g, 80, 160) > 0).mean())
        acc['detail'].append(np.log10(cv2.Laplacian(g, cv2.CV_64F).var() + 1))
        m = (v > 0.15) & (v < 0.45) & (s > 0.15)
        if m.sum() > 200: acc['shade_hue'].append(float(np.median(h[m])))
        col = s > 0.25; acc['warm'].append(float(((h < 60) | (h > 330))[col].mean()) if col.sum() > 0 else 0)
        hist, _ = np.histogram(h[col], bins=12, range=(0, 360)); hh += hist
        # colour grade: tone range, highlight colour, colourfulness (Hasler-Susstrunk), local contrast
        acc['p5'].append(float(np.percentile(g, 5)) / 255); acc['p95'].append(float(np.percentile(g, 95)) / 255)
        hi = (v > 0.75) & (s > 0.2)
        if hi.sum() > 200: acc['hi_hue'].append(float(np.median(h[hi]))); acc['hi_sat'].append(float(s[hi].mean()))
        b_, g_, r_ = [f[..., i].astype(float) for i in range(3)]; rg = r_ - g_; yb = 0.5 * (r_ + g_) - b_
        acc['colorful'].append(float(np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2)) / 100)
        bl = cv2.GaussianBlur(g.astype(float), (0, 0), 6); acc['local_con'].append(float(np.abs(g - bl).mean()) / 255)
    out = {k: float(np.mean(v)) for k, v in acc.items() if v}
    out['hue_hist'] = (hh / max(1, hh.sum())).tolist()
    return out

def motion(path):
    tmp = '/tmp/_motion.json'; subprocess.run(['python3', MOTION, path, tmp], capture_output=True)
    m = json.load(open(tmp)); return {k: m[k] for k in ('moving_pct', 'move_speed_median', 'move_speed_p90', 'cuts_per_10s')}

def ref_table():
    if os.path.exists(CACHE): return json.load(open(CACHE))
    rows = {}
    for v in sorted(glob.glob(REF + '/*.mp4')):
        name = os.path.basename(v)[:-4]; r = pixel_metrics(v)
        mj = f'/home/claude/ref/motion/{name}.json'
        m = json.load(open(mj)) if os.path.exists(mj) else motion(v)
        r.update({k: m[k] for k in ('moving_pct', 'move_speed_median', 'move_speed_p90', 'cuts_per_10s')}); rows[name] = r
    json.dump(rows, open(CACHE, 'w')); return rows

if __name__ == '__main__':
    ours_p = sys.argv[1]; out_md = sys.argv[2] if len(sys.argv) > 2 else None
    refs = ref_table(); ours = pixel_metrics(ours_p); ours.update(motion(ours_p))
    keys = ['luma', 'luma_std', 'sat', 'shade_hue', 'warm', 'ink', 'edge', 'detail', 'p5', 'p95', 'hi_hue', 'hi_sat', 'colorful', 'local_con', 'moving_pct', 'move_speed_median', 'move_speed_p90', 'cuts_per_10s']
    lines = ['| metric | ours | refs mean | refs range | gap | hint |', '|---|---|---|---|---|---|']; gaps = []
    hints = {'luma': ('darker', 'brighter'), 'luma_std': ('less contrast', 'more contrast'), 'sat': ('less saturated', 'more saturated'),
             'shade_hue': ('shift shadows warmer', 'shift shadows bluer'), 'warm': ('fewer warm colours', 'more warm colours (reds/oranges)'),
             'ink': ('thinner/less ink', 'more/thicker ink'), 'edge': ('less detail', 'more edges/detail'), 'detail': ('smoother', 'more texture/detail'),
             'moving_pct': ('more holds', 'move the camera more'), 'move_speed_median': ('calmer camera', 'faster camera'),
             'move_speed_p90': ('fewer fast moves', 'more fast whips/pushes'), 'cuts_per_10s': ('fewer setups', 'more setups/cuts'),
             'p5': ('deeper blacks', 'lift shadows'), 'p95': ('pull highlights down', 'brighter highlights'), 'hi_hue': ('highlights cooler', 'highlights warmer'),
             'hi_sat': ('paler highlights', 'richer highlights'), 'colorful': ('less colourful', 'more colourful'), 'local_con': ('softer', 'more local contrast/texture')}
    # v3: setting-dependent metrics (palette/tone/colour) are compared with the NEAREST reference (each ref is a different setting:
    # storm, palace, desert...). Style constants (ink, edges, detail, camera) stay against the mean of all refs.
    SETTING = {'luma', 'luma_std', 'sat', 'shade_hue', 'warm', 'p5', 'p95', 'hi_hue', 'hi_sat', 'colorful'}
    hh_o = np.array(ours['hue_hist']); corr = {n: float(np.corrcoef(np.array(r['hue_hist']), hh_o)[0, 1]) for n, r in refs.items()}
    near = sorted(corr, key=lambda n: -corr[n])[:3]                         # 3 nearest refs by palette
    # v4: lock the nearest-ref set per STORY so scores stay comparable across versions of the same story
    story = os.environ.get('STORY'); lockf = '/home/claude/p25/story_refs.json'
    if story:
        locks = json.load(open(lockf)) if os.path.exists(lockf) else {}
        if story in locks: near = locks[story]
        else: locks[story] = near; json.dump(locks, open(lockf, 'w'), indent=1)
    lines.insert(0, f'_Nearest references by palette (v3): ' + ', '.join(f'ref#{sorted(refs).index(n) + 1} ({corr[n]:.2f})' for n in near) + '_\n')
    for k in keys:
        pool = near if k in SETTING else list(refs)
        vals = np.array([refs[n][k] for n in pool if k in refs[n]]); mu = vals.mean(); sd = np.array([r[k] for r in refs.values() if k in r]).std()
        sd = max(sd, abs(mu) * 0.10, 1e-6); o = ours.get(k, float('nan')); gap = abs(o - mu) / sd; gaps.append(min(gap, 4))
        hint = '' if gap < 1 else (hints[k][0] if o > mu else hints[k][1])
        if o > vals.max() * 1.02 or o < vals.min() * 0.98: hint = ('OVERDONE: ' if o > vals.max() else 'UNDER: ') + hint   # rule L150: don't overdo
        lines.append(f'| {k} | {o:.3f} | {mu:.3f} | {vals.min():.3f}-{vals.max():.3f} | {gap:.2f} | {hint} |')
    hue_corr = float(np.mean([corr[n] for n in near])); gaps.append(min(4, (1 - hue_corr) * 4))
    lines.append(f'| hue palette correlation | {hue_corr:.2f} | 1.00 | | {(1 - hue_corr) * 4:.2f} | {"" if hue_corr > 0.75 else "palette differs: see hue bins"} |')
    score = max(0.0, 100 - 15 * float(np.mean(gaps)))
    txt = f'## Reference match score: {score:.1f} / 100  (compare.py v4: per-story locked nearest refs; v3 setting metrics vs nearest refs; v2 colour grade, OVERDONE flags, history)\n\n' + '\n'.join(lines) + '\n'
    # history across versions
    tag = os.environ.get('TAG', os.path.basename(os.path.dirname(os.path.abspath(ours_p))))
    rows = [l.strip().split(',') for l in open(HIST)] if os.path.exists(HIST) else [['version', 'score'] + keys]
    rows = [r for r in rows if r[0] != tag] + [[tag, f'{score:.1f}'] + [f'{ours.get(k, float("nan")):.3f}' for k in keys]]
    open(HIST, 'w').write('\n'.join(','.join(r) for r in rows) + '\n')
    txt += '\n### Version history\n\n| version | score |\n|---|---|\n' + '\n'.join(f'| {r[0]} | {r[1]} |' for r in rows[1:]) + '\n'
    # private side-by-side: our frames next to the nearest reference frame (by hue/luma signature); local only, never committed
    if os.environ.get('SBS', '1') == '1':
        def sig(f): hsv = cv2.cvtColor(cv2.resize(f, (54, 96)), cv2.COLOR_BGR2HSV); return np.concatenate([np.histogram(hsv[..., 0], 12, (0, 180))[0] / 5184, np.histogram(hsv[..., 2], 8, (0, 256))[0] / 5184])
        pool = []
        for v in sorted(glob.glob(REF + '/*.mp4')):
            for i, f in enumerate(frames(v, fps=0.25)): pool.append((sig(f), cv2.resize(f, (270, 480))))
        mine = list(frames(ours_p, fps=0.5)); pick = mine[::max(1, len(mine) // 4)][:4]; tiles = []
        for f in pick:
            sg = sig(f); j = int(np.argmin([np.abs(sg - p[0]).sum() for p in pool])); tiles.append(np.hstack([cv2.resize(f, (270, 480)), pool[j][1]]))
        cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(ours_p)), 'sbs_private.jpg'), np.hstack(tiles), [cv2.IMWRITE_JPEG_QUALITY, 80])
    print(txt)
    if out_md: open(out_md, 'w').write(txt)
    json.dump({'score': score, 'ours': ours}, open((out_md or '/tmp/cmp') + '.json', 'w'))
