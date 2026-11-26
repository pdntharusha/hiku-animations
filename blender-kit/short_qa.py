# Compact port of templates/scripts/short_qa.py: specs, loudness, black/white/frozen/pop frames, luma gate (L003),
# 2 s contact sheets. python short_qa.py video.mp4 outdir plan.json
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
vid, out = sys.argv[1], sys.argv[2]
plan = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {"shots": []}
cuts = set()
for s in plan["shots"]: cuts.update((s["f0"] - 2, s["f0"] - 1, s["f0"]))
for s in plan["shots"]:
    for k in s.get("kicks", []): cuts.update(range(s["f0"] + k - 2, s["f0"] + k + 9))
os.makedirs(out, exist_ok=True)
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
R = []
pr = json.loads(run("ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration", "-of", "json", vid).stdout)
v = next(s for s in pr["streams"] if s["codec_type"] == "video"); au = [s for s in pr["streams"] if s["codec_type"] == "audio"]
R.append(f"SPECS {v['codec_name']} {v['width']}x{v['height']} {v['r_frame_rate']} {v.get('nb_frames')} frames {float(pr['format']['duration']):.3f}s; audio "
         + ", ".join(f"{s['codec_name']} {s['sample_rate']}Hz {s['channels']}ch" for s in au))
e = run("ffmpeg", "-nostats", "-i", vid, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
tail = e[e.rfind("Summary:"):]
R.append("LOUDNESS " + " | ".join(l.strip() for l in tail.splitlines() if l.strip().startswith(("I:", "LRA:", "Peak:"))))
W, H = 180, 320
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); n = len(F)
luma = (F.astype(np.float32) / 255 @ np.array([0.2126, 0.7152, 0.0722], np.float32)).reshape(n, -1).mean(1)
diff = np.abs(np.diff(F.astype(np.int16), axis=0)).mean(axis=(1, 2, 3))
med = np.array([np.median(diff[max(0, i - 8):i + 9]) for i in range(len(diff))])
pops = [i + 2 for i in range(len(diff)) if diff[i] > 3 * med[i] + 1.0 and (i + 2) not in cuts]
black = [i + 1 for i in range(n) if luma[i] < 0.15]
white = [i + 1 for i in range(n) if luma[i] > 0.93]
frozen, rs = [], None
for i in range(len(diff)):
    if diff[i] < 0.02: rs = i if rs is None else rs
    else:
        if rs is not None and i - rs >= 12: frozen.append((rs + 1, i + 1))
        rs = None
R.append(f"FRAMES {n}; luma<0.15 {black[:20]}; white {white[:20]}; frozen>=12f {frozen}")
R.append(f"POPS (unplanned) {pops[:40]}")
R.append(f"LUMA mean {luma.mean():.3f} min {luma.min():.3f} max {luma.max():.3f}; held frames (diff<0.3) {(diff < 0.3).mean() * 100:.0f}%")
cw, chh = 108, 192
for k in range(0, n, 60):
    S = Image.new("RGB", (cw * 10, chh * 6)); d = ImageDraw.Draw(S)
    for j in range(min(60, n - k)):
        x, y = (j % 10) * cw, (j // 10) * chh
        S.paste(Image.fromarray(F[k + j]).resize((cw, chh)), (x, y)); d.text((x + 2, y + 1), str(k + j + 1), fill="yellow")
    S.save(os.path.join(out, f"sheet_{k + 1:04d}.jpg"), quality=80)
open(os.path.join(out, "report.md"), "w").write("\n".join(R) + "\n"); print("\n".join(R))
