"""Per-video measurement: cuts/dissolves, shot lengths, camera motion per shot (pan, tilt, zoom via
similarity transform on tracked features), loudness, speech pacing (voiced segments), caption OCR.
python analyze.py video.mp4 outdir"""
import sys, os, json, subprocess, numpy as np, cv2

vid, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
W, H = 270, 480
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                     capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); n = len(F)
G = [cv2.cvtColor(f, cv2.COLOR_RGB2GRAY) for f in F]
# ---- transition detection (cuts.py): runs of low frame-to-frame correlation that change content
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cuts as CU
trans, ccurve = CU.detect(np.stack([cv2.resize(f, (135, 240)) for f in F]))
cuts = [t[0] for t in trans]; diss = trans
segs = []; prev = 0
for t0, t1 in trans:
    segs.append((prev, t0)); prev = t1
segs.append((prev, n))
shots = []
# ---- camera motion per shot via feature tracking + partial affine (scale, rotation, translation)
for a, b in segs:
    if b - a < 3: continue
    sc = []; tx = []; ty = []; rot = []
    for k in range(a, b - 1):
        p0 = cv2.goodFeaturesToTrack(G[k], 200, 0.01, 6)
        if p0 is None or len(p0) < 12: continue
        p1, stt, _ = cv2.calcOpticalFlowPyrLK(G[k], G[k + 1], p0, None)
        good = stt.flatten() == 1
        if good.sum() < 10: continue
        M, inl = cv2.estimateAffinePartial2D(p0[good], p1[good], method=cv2.RANSAC, ransacReprojThreshold=2.0)
        if M is None: continue
        s = np.hypot(M[0, 0], M[1, 0]); sc.append(s); rot.append(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
        tx.append(M[0, 2] * 720 / W); ty.append(M[1, 2] * 720 / W)
    L = b - a
    if sc:
        zoom_total = float(np.prod(sc)); pan = float(np.sum(tx)); tilt = float(np.sum(ty))
        zoom_pf = (zoom_total ** (1 / max(1, len(sc))) - 1) * 100
        speed = float(np.mean(np.hypot(tx, ty)))
        jit = float(np.std(np.diff(tx))) if len(tx) > 3 else 0.0
    else:
        zoom_total = 1; pan = tilt = zoom_pf = speed = jit = 0.0
    kind = []
    if abs(zoom_pf) > 0.05: kind.append("push" if zoom_pf > 0 else "pull")
    if abs(pan) > 40: kind.append("pan-R" if pan < 0 else "pan-L")
    if abs(tilt) > 40: kind.append("tilt")
    if speed < 0.25 and abs(zoom_pf) <= 0.05: kind.append("static/creep")
    shots.append(dict(a=a, b=b, sec=round(L / 30, 2), zoom_total=round(zoom_total, 3), zoom_pct_per_f=round(zoom_pf, 3),
                      pan_px720=round(pan, 1), tilt_px720=round(tilt, 1), mean_speed=round(speed, 2), jitter=round(jit, 2),
                      move=",".join(kind) or "mixed", luma=round(float(G[(a + b) // 2].mean() / 255), 3),
                      sat=round(float(cv2.cvtColor(F[(a + b) // 2], cv2.COLOR_RGB2HSV)[..., 1].mean() / 255), 3)))
# ---- audio: loudness + voiced segments (speech pacing)
e = subprocess.run(["ffmpeg", "-nostats", "-i", vid, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
I = [l.strip() for l in e[e.rfind("Summary"):].splitlines() if l.strip().startswith(("I:", "LRA:"))]
araw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
x = np.frombuffer(araw, np.int16).astype(np.float32) / 32768
hop = 160; m = len(x) // hop; r = np.sqrt((x[:m * hop].reshape(m, hop) ** 2).mean(1) + 1e-12); db = 20 * np.log10(r)
thr = np.percentile(db, 95) - 18
v = db > thr; pauses = []; i = 0
while i < m:
    if not v[i]:
        j = i
        while j < m and not v[j]: j += 1
        if j - i >= 15: pauses.append(round((j - i) / 100, 2))
        i = j
    else: i += 1
first_voice = float(np.argmax(v) / 100)
# ---- caption OCR every 6 frames in the lower-middle band
caps = []
try:
    import pytesseract  # noqa
except Exception:
    pytesseract = None
cap_frames = list(range(0, n, 6))
band = (int(H * 0.55), int(H * 0.85))
strip_dir = os.path.join(out, "capstrip"); os.makedirs(strip_dir, exist_ok=True)
crops = []
for k in cap_frames:
    c = F[k][band[0]:band[1]]
    crops.append(c)
# montage of crops for visual reading
cols = 4; rows = (len(crops) + cols - 1) // cols
cw, ch = W, band[1] - band[0]
for page in range(0, rows, 30):
    pr = min(30, rows - page)
    img = np.zeros((pr * ch, cols * cw, 3), np.uint8)
    for idx in range(page * cols, min(len(crops), (page + pr) * cols)):
        rr, cc = divmod(idx - page * cols, cols)
        img[rr * ch:(rr + 1) * ch, cc * cw:(cc + 1) * cw] = crops[idx]
        cv2.putText(img, str(cap_frames[idx]), (cc * cw + 2, rr * ch + 12), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (255, 255, 0), 1)
    cv2.imwrite(os.path.join(strip_dir, f"caps_{page:02d}.jpg"), cv2.cvtColor(img, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 70])
# ---- one keyframe per shot (middle) for sheets
kdir = os.path.join(out, "keys"); os.makedirs(kdir, exist_ok=True)
for si, s in enumerate(shots):
    for tag, fr in (("a", s["a"] + 1), ("m", (s["a"] + s["b"]) // 2), ("b", s["b"] - 2)):
        fr = max(0, min(n - 1, fr))
        cv2.imwrite(os.path.join(kdir, f"s{si:02d}_{tag}.jpg"), cv2.cvtColor(F[fr], cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 85])
lens = [s["sec"] for s in shots]
tl = [b - a for a, b in trans]
summary = dict(video=os.path.basename(vid), frames=n, sec=round(n / 30, 2), shots=len(shots), transitions=trans, trans_len_median=float(np.median(tl)) if tl else 0, hard_cuts=sum(1 for x in tl if x <= 2),
               shot_sec_mean=round(float(np.mean(lens)), 2), shot_sec_median=round(float(np.median(lens)), 2),
               shot_sec_min=min(lens), shot_sec_max=max(lens), loudness=I, first_voice_s=first_voice,
               pauses_ge_150ms=len(pauses), pause_mean=round(float(np.mean(pauses)), 2) if pauses else 0,
               voiced_ratio=round(float(v.mean()), 3), shots_detail=shots)
json.dump(summary, open(os.path.join(out, "analysis.json"), "w"), indent=1)
print(summary["video"], summary["shots"], "shots, mean", summary["shot_sec_mean"], "s; loud", I)
