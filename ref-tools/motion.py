"""Film-grammar metrics per video (the numbers to copy, not the look):
camera speed px/frame (at 1080 width), % time at rest, hops per 10 s (speed > 120 px/f or a hard cut),
peak speed, glide transitions, edge density (Canny at 540x960), luma, saturation, shade hue.
python motion.py video.mp4 out.json"""
import sys, json, subprocess, numpy as np, cv2
vid, out = sys.argv[1], sys.argv[2]
W, H = 270, 480; SCALE = 1080 / W
proc = subprocess.Popen(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
proc2 = subprocess.Popen(["ffmpeg", "-v", "error", "-i", vid, "-vf", "fps=2,scale=540:960", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
speed = []; prev = None; cutlike = 0
while True:
    b = proc.stdout.read(W * H)
    if len(b) < W * H: break
    g = np.frombuffer(b, np.uint8).reshape(H, W)
    if prev is not None:
        mask = np.full((H, W), 255, np.uint8); mask[int(H * 0.60):int(H * 0.80)] = 0   # ignore the caption band
        p0 = cv2.goodFeaturesToTrack(prev, 250, 0.01, 5, mask=mask)
        s = np.nan
        if p0 is not None and len(p0) >= 12:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(21, 21), maxLevel=3)
            ok = st.flatten() == 1
            if ok.sum() >= 10:
                M, _ = cv2.estimateAffinePartial2D(p0[ok], p1[ok], method=cv2.RANSAC, ransacReprojThreshold=2.0)
                if M is not None:
                    sc = np.hypot(M[0, 0], M[1, 0])
                    # equivalent image motion: translation + zoom displacement at the frame edge
                    s = (np.hypot(M[0, 2], M[1, 2]) + abs(sc - 1) * W / 2) * SCALE
        a = prev.astype(np.float32)[:int(H * 0.6)]; c = g.astype(np.float32)[:int(H * 0.6)]
        a -= a.mean(); c -= c.mean()
        ncc = (a * c).sum() / np.sqrt((a * a).sum() * (c * c).sum() + 1e-6)
        if ncc < 0.5: s = 999.0; cutlike += 1          # content jump = hop/cut
        speed.append(s)
    prev = g
sp = np.array(speed, float); sp_valid = sp[~np.isnan(sp)]
n = len(sp) + 1; dur = n / 30
rest = float((sp_valid < 1.5).mean())
hops = int(((sp_valid > 120)).sum())
# collapse consecutive hop frames into events
ev = 0; inhop = False
cut_ev = 0; incut = False
for v in sp:
    if v == 999.0:
        if not incut: cut_ev += 1
        incut = True
    else: incut = False
for v in sp:
    if not np.isnan(v) and v > 120:
        if not inhop: ev += 1
        inhop = True
    else: inhop = False
moving = sp_valid[(sp_valid >= 1.5) & (sp_valid < 120)]
# look metrics on 2 fps samples
ed = []; lum = []; sat = []; shade_h = []
while True:
    b = proc2.stdout.read(540 * 960 * 3)
    if len(b) < 540 * 960 * 3: break
    f = np.frombuffer(b, np.uint8).reshape(960, 540, 3)
    gr = cv2.cvtColor(f, cv2.COLOR_RGB2GRAY)
    e = cv2.Canny(gr, 80, 160); ed.append(float((e > 0).mean()))
    hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV)
    lum.append(float(gr.mean() / 255)); sat.append(float(hsv[..., 1].mean() / 255))
    m = (gr > 40) & (gr < 110) & (hsv[..., 1] > 40)
    if m.sum() > 500: shade_h.append(float(np.median(hsv[..., 0][m]) * 2))
res = dict(video=vid.split("/")[-1], sec=round(dur, 2),
           rest_pct=round(rest * 100, 1), moving_pct=round((1 - rest) * 100, 1),
           move_speed_median=round(float(np.median(moving)), 2) if len(moving) else 0,
           move_speed_p90=round(float(np.percentile(moving, 90)), 2) if len(moving) else 0,
           peak_speed_noncut=round(float(np.max(moving)), 1) if len(moving) else 0,
           hop_events=ev, hops_per_10s=round(ev / dur * 10, 2), cut_events=cut_ev, cuts_per_10s=round(cut_ev / dur * 10, 2), cutlike_frames=cutlike,
           edge_density_mean=round(float(np.mean(ed)), 3), edge_density_min=round(float(np.min(ed)), 3),
           luma_mean=round(float(np.mean(lum)), 3), sat_mean=round(float(np.mean(sat)), 3),
           shade_hue_median=round(float(np.median(shade_h)), 1) if shade_h else None)
json.dump(dict(res, speed=[None if np.isnan(v) else round(float(v), 1) for v in sp]), open(out, "w"))
print(json.dumps(res))
