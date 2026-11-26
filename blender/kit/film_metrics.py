"""Film-reading metrics (the 'measure every frame' gate). Works on any video: references or our renders.
python film_metrics.py video.mp4 [out.json]
Per frame:
  motion_px  - global camera speed in px/frame at 1080-wide scale (median optical-flow magnitude)
  edge       - edge density: fraction of Canny edge pixels at 540x960 (detail / dressing measure)
  luma, sat
Summary: hops per 10 s (frames with motion > HOP_PX that are not hard cuts), max px/frame, hard cuts,
p50/p90 motion, edge density mean / p10 (plainest frames), share of near-static frames.
"""
import sys, json, subprocess, numpy as np, cv2

HOP_PX = 120          # px/frame at 1080 wide: faster than the eye can follow = a "jump"
STATIC_PX = 0.6

def read(v, W=270, H=480):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W)

def edges(v):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", "fps=6,scale=540:960:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True).stdout
    E = np.frombuffer(raw, np.uint8).reshape(-1, 960, 540)
    # ignore the caption band (rows 62-82 %) so burned-in text does not inflate detail
    mask = np.ones((960, 540), bool); mask[int(960 * 0.62):int(960 * 0.82)] = False
    return [float((cv2.Canny(cv2.GaussianBlur(e, (3, 3), 0), 60, 140) > 0)[mask].mean()) for e in E]

def main(v, out=None):
    G = read(v); n = len(G); scale = 1080 / G.shape[1]
    mot = [0.0]; cut = [False]
    for i in range(1, n):
        a, b = G[i - 1], G[i]
        c = np.corrcoef(a.ravel()[::7].astype(np.float32), b.ravel()[::7].astype(np.float32))[0, 1]
        if c < 0.35:                       # content replaced in one frame = hard cut, not motion
            mot.append(0.0); cut.append(True); continue
        fl = cv2.calcOpticalFlowFarneback(a, b, None, 0.5, 3, 21, 3, 5, 1.1, 0)
        mag = np.hypot(fl[..., 0], fl[..., 1])
        mot.append(float(np.median(mag)) * scale); cut.append(False)
    mot = np.array(mot); dur = n / 30
    hops = int(((mot > HOP_PX) & ~np.array(cut)).sum())
    ed = edges(v)
    res = dict(video=v.split("/")[-1], sec=round(dur, 2), hard_cuts=int(sum(cut)),
               motion_p50=round(float(np.median(mot)), 1), motion_p90=round(float(np.percentile(mot, 90)), 1),
               motion_max=round(float(mot.max()), 1), hops_per_10s=round(hops / dur * 10, 2),
               static_share=round(float((mot < STATIC_PX).mean()), 3),
               edge_mean=round(float(np.mean(ed)), 4), edge_p10=round(float(np.percentile(ed, 10)), 4),
               edge_min=round(float(np.min(ed)), 4))
    if out:
        json.dump(dict(summary=res, motion=[round(m, 1) for m in mot], cuts=[i for i, c in enumerate(cut) if c], edge=[round(e, 4) for e in ed]),
                  open(out, "w"))
    return res

if __name__ == "__main__":
    print(json.dumps(main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)))
