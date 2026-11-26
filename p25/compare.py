"""Pixel-level comparison of a Mizo clip against the 11 reference videos (numbers only, never their content).
python3 compare.py ours.mp4 [out.md]
Metrics per frame at 2 fps, 540x960: luma mean/std, saturation, shade hue (dark-ish pixels), ink ratio (near-black),
edge density (Canny), detail (Laplacian variance), hue histogram (12 bins), plus camera motion from ref-tools/motion.py.
Each metric gets a gap = |ours - ref| / ref_spread (spread = std across refs, floor 10% of mean). Score = 100 - 15*mean(gap), clipped.
"""
import sys, os, json, glob, subprocess
import numpy as np, cv2

REF = '/home/claude/ref/src'; CACHE = '/home/claude/p25/ref_pixel_metrics.json'
MOTION = '/home/claude/ref/motion.py'

def frames(path, fps=2):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={fps},scale=540:960', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(540 * 960 * 3)
        if len(b) < 540 * 960 * 3: break
        yield np.frombuffer(b, np.uint8).reshape(960, 540, 3)

def pixel_metrics(path):
    acc = {k: [] for k in ('luma', 'luma_std', 'sat', 'ink', 'edge', 'detail', 'shade_hue', 'warm')}; hh = np.zeros(12)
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
    keys = ['luma', 'luma_std', 'sat', 'shade_hue', 'warm', 'ink', 'edge', 'detail', 'moving_pct', 'move_speed_median', 'move_speed_p90', 'cuts_per_10s']
    lines = ['| metric | ours | refs mean | refs range | gap | hint |', '|---|---|---|---|---|---|']; gaps = []
    hints = {'luma': ('darker', 'brighter'), 'luma_std': ('less contrast', 'more contrast'), 'sat': ('less saturated', 'more saturated'),
             'shade_hue': ('shift shadows warmer', 'shift shadows bluer'), 'warm': ('fewer warm colours', 'more warm colours (reds/oranges)'),
             'ink': ('thinner/less ink', 'more/thicker ink'), 'edge': ('less detail', 'more edges/detail'), 'detail': ('smoother', 'more texture/detail'),
             'moving_pct': ('more holds', 'move the camera more'), 'move_speed_median': ('calmer camera', 'faster camera'),
             'move_speed_p90': ('fewer fast moves', 'more fast whips/pushes'), 'cuts_per_10s': ('fewer setups', 'more setups/cuts')}
    for k in keys:
        vals = np.array([r[k] for r in refs.values() if k in r]); mu, sd = vals.mean(), vals.std()
        sd = max(sd, abs(mu) * 0.10, 1e-6); o = ours.get(k, float('nan')); gap = abs(o - mu) / sd; gaps.append(min(gap, 4))
        hint = '' if gap < 1 else (hints[k][0] if o > mu else hints[k][1])
        lines.append(f'| {k} | {o:.3f} | {mu:.3f} | {vals.min():.3f}-{vals.max():.3f} | {gap:.2f} | {hint} |')
    rh = np.mean([r['hue_hist'] for r in refs.values()], axis=0); hh = np.array(ours['hue_hist'])
    hue_corr = float(np.corrcoef(rh, hh)[0, 1]); gaps.append(min(4, (1 - hue_corr) * 4))
    lines.append(f'| hue palette correlation | {hue_corr:.2f} | 1.00 | | {(1 - hue_corr) * 4:.2f} | {"" if hue_corr > 0.75 else "palette differs: see hue bins"} |')
    score = max(0.0, 100 - 15 * float(np.mean(gaps)))
    txt = f'## Reference match score: {score:.1f} / 100\n\n' + '\n'.join(lines) + '\n'
    print(txt)
    if out_md: open(out_md, 'w').write(txt)
    json.dump({'score': score, 'ours': ours}, open((out_md or '/tmp/cmp') + '.json', 'w'))
