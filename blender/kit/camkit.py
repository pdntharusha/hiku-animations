"""Mizo camera + animation kit. Pure math (no bpy), usable from planners and from Blender.

Ideas adapted (rewritten, not copied) from:
  - edemaistre/blender-expert-skills (previs-storyboard, animation): shot sizes -> distance, one fact per beat,
    eye-height default, 180-degree line, screen direction, snaps 2-3 f after a hold, reaction ~6 f after the stimulus,
    hold >= 6 f to read an idea, subject >= 12-15 % of frame height, audit before render.
  - arjun988/blender-skills (camera-cinematography, MIT): lens-by-feel table, motivated moves, check framing at the
    start, middle and end of every move.
  - kevinbadi/blender-skills (slow-zoom, crane-shot, dolly-rotate): push-in with lens compression, crane reveal, orbit.
Mizo specifics: portrait 1440x2560 with sensor fit AUTO puts the 36 mm sensor on the HEIGHT (lesson L114).
"""
import math

SENSOR = 36.0                 # mm, along the larger image side
ASPECT = 1440 / 2560          # width / height (portrait)

def fov(lens):
    """(horizontal, vertical) field of view in degrees for the portrait frame."""
    v = 2 * math.degrees(math.atan(SENSOR / 2 / lens))
    h = 2 * math.degrees(math.atan(SENSOR * ASPECT / 2 / lens))
    return h, v

# visible frame height as a multiple of the subject's height (shot-size grammar)
SIZE = {"ews": 4.0, "ws": 2.0, "full": 1.15, "mws": 0.8, "ms": 0.6, "mcu": 0.4, "cu": 0.25, "ecu": 0.12}

LENS_FEEL = {  # mm (36 mm-sensor equivalent)
    "establish": 24, "wide": 28, "story": 35, "medium": 40, "portrait": 50, "isolate": 60, "tele": 85}

def distance_for(size, subject_h, lens):
    """Camera distance so the subject fills the shot size (vertical frame)."""
    vis = SIZE[size] * subject_h
    return vis * lens / SENSOR

def frame_shot(subject_xyz, subject_h, size="ms", lens=35, yaw_deg=0.0, height="eye", eye_h=None, tilt_bias=0.0):
    """Return (cam_pos, target) for a subject standing at subject_xyz (feet), viewed from yaw (0 = from -Y)."""
    x, y, z = subject_xyz
    d = distance_for(size, subject_h, lens)
    eye = z + (eye_h if eye_h is not None else subject_h * 0.88)
    h = {"eye": eye, "low": z + subject_h * 0.35, "high": z + subject_h * 1.6, "ground": z + 0.25}.get(height, eye)
    a = math.radians(yaw_deg)
    cx, cy = x - math.sin(a) * d, y - math.cos(a) * d
    vis = SIZE[size] * subject_h
    tz = z + subject_h - vis / 2 + tilt_bias if size in ("cu", "ecu", "mcu", "ms") else z + subject_h * 0.55 + tilt_bias
    return [round(cx, 3), round(cy, 3), round(h, 3)], [x, y, round(tz, 3)]

# ---------------------------------------------------------------- moves (keys for the plan's cam {"a","b"})
def push_in(pos, tgt, lens, amount=0.08, lens_to=None):
    """Slow push: move `amount` of the distance toward the target; optional lens compression (slow-zoom)."""
    p2 = [p + (t - p) * amount for p, t in zip(pos, tgt)]
    return [[pos, tgt, lens], [p2, tgt, lens_to or lens]]

def crane_up(pos, tgt, lens, rise=3.0, back=1.5):
    dx, dy = pos[0] - tgt[0], pos[1] - tgt[1]; n = math.hypot(dx, dy) or 1
    p2 = [pos[0] + dx / n * back, pos[1] + dy / n * back, pos[2] + rise]
    return [[pos, tgt, lens], [p2, tgt, lens]]

def orbit(tgt, radius, h, yaw0, yaw1, lens):
    def at(yw):
        a = math.radians(yw); return [tgt[0] - math.sin(a) * radius, tgt[1] - math.cos(a) * radius, h]
    return [[at(yaw0), tgt, lens], [at(yaw1), tgt, lens]]

def truck(pos, tgt, lens, dx):
    """Side-on track (the most neutral screen motion)."""
    return [[pos, tgt, lens], [[pos[0] + dx, pos[1], pos[2]], [tgt[0] + dx, tgt[1], tgt[2]], lens]]

def handheld(frame, strength=0.012, scale=22.0, seed=0):
    """Small rotation noise (rad) for watcher/POV shots: (pitch, yaw). Deterministic, smooth."""
    def n(t, s):
        return sum(math.sin(t * f + s * k) / k for k, f in ((1, 1.0), (2, 2.13), (3, 3.71))) / 1.83
    t = frame / scale
    return strength * n(t, seed + 1.3), strength * n(t, seed + 7.9)

# ---------------------------------------------------------------- animation timing for card characters
SNAP_F = 2          # a pose change lands 2-3 frames after a hold (no long tween)
REACT_F = 6         # a reaction lands ~6 frames after its stimulus
HOLD_MIN = 6        # a pose must hold >= 6 frames to read
BLINK_EVERY = (45, 80)

def pose_squash(lf, change_frames):
    """Scale (sx, sz) for a card around pose swaps: 1 f anticipation squash, 2 f overshoot stretch, settle.
    Hides the instant texture swap (QA 'pop')."""
    for c in change_frames:
        d = lf - c
        if d == -1: return 1.04, 0.95
        if d == 0: return 0.96, 1.05
        if d == 1: return 0.98, 1.02
    return 1.0, 1.0

# ---------------------------------------------------------------- audit (run before any render)
def _cam_basis(pos, tgt):
    fx, fy, fz = (t - p for t, p in zip(tgt, pos)); n = math.sqrt(fx * fx + fy * fy + fz * fz) or 1
    f = (fx / n, fy / n, fz / n)
    r = (f[1], -f[0], 0.0); rn = math.hypot(r[0], r[1]) or 1; r = (r[0] / rn, r[1] / rn, 0.0)
    u = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
    return f, r, u

def project(pos, tgt, lens, p):
    """Point -> normalised screen coords (sx, sy in -1..1 inside the frame), depth. None if behind camera."""
    f, r, u = _cam_basis(pos, tgt)
    d = [a - b for a, b in zip(p, pos)]
    z = sum(a * b for a, b in zip(d, f))
    if z <= 0.05: return None
    hx, hy = math.tan(math.radians(fov(lens)[0] / 2)), math.tan(math.radians(fov(lens)[1] / 2))
    return (sum(a * b for a, b in zip(d, r)) / z / hx, sum(a * b for a, b in zip(d, u)) / z / hy, z)

def audit_subject(pos, tgt, lens, feet, h, name="", main=False, caption_band=(-1.0, -0.33)):
    """Checks for one standing card: head in frame, feet in frame (unless a close size), screen height share,
    face out of the caption band."""
    out = []
    head = project(pos, tgt, lens, (feet[0], feet[1], feet[2] + h * 0.85))
    ft = project(pos, tgt, lens, feet)
    if head is None: return [f"{name}: behind camera"]
    hx, hy, _ = head
    if abs(hx) > 0.92 or abs(hy) > 0.95: out.append(f"{name}: head out of frame ({hx:+.2f},{hy:+.2f})")
    if ft:
        share = abs(head[1] - ft[1]) / 2 / 0.85
        if main and share < 0.15: out.append(f"{name}: main subject too small ({share:.0%} of frame height, need >= 15%)")
        if not main and share < 0.08: out.append(f"{name}: tiny ({share:.0%})")
    if main and caption_band[0] <= hy <= caption_band[1]: out.append(f"{name}: face sits in the caption band")
    return out

def audit_plan(plan, char_h=1.75, ground=lambda x, y: 0.0):
    """Audit every shot at its start, middle and end (arjun988: check framing across the move)."""
    issues = {}
    for s in plan["shots"]:
        c = s["cam"]; n = s["f1"] - s["f0"]
        for tag, t in (("start", 0.0), ("mid", 0.5), ("end", 1.0)):
            pos = [a + (b - a) * t for a, b in zip(c["a"][0], c["b"][0])]
            tgt = [a + (b - a) * t for a, b in zip(c["a"][1], c["b"][1])]
            lens = c["a"][2] + (c["b"][2] - c["a"][2]) * t
            for i, ch in enumerate(s.get("chars", [])):
                x0, y0 = ch["at"]; x1, y1 = ch.get("to", ch["at"])
                x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
                h = char_h * (0.68 if "lila" in ch["key"] else 1.0)
                for msg in audit_subject(pos, tgt, lens, (x, y, ground(x, y)), h, ch["key"], main=(i == 0) and len(s["chars"]) <= 2):
                    issues.setdefault(s["id"], []).append(f"{tag}: {msg}")
        # holds: every pose must hold >= HOLD_MIN frames
        for ch in s.get("chars", []):
            st = [p[0] for p in ch["poses"]] + [n]
            for a, b in zip(st, st[1:]):
                if 0 < b - a < HOLD_MIN: issues.setdefault(s["id"], []).append(f"{ch['key']}: pose held only {b - a} f")
    return issues
