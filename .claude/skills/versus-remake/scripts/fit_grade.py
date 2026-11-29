#!/usr/bin/env python3
"""Fit a colour grade per panel: a tone curve per channel plus a smooth brightness map.

  python3 -I scripts/fit_grade.py REF.mp4 REMAKE.mp4 SIM_DIR/grade.json [--grid 15] [--curves-only B] [--only A]

The reference panels are usually graded (lifted shadows, warm highlights, a vignette, light falloff);
procedural scenes are not. Over all frames, with the HUD boxes masked out:
  1. a 256-entry curve per channel maps the remake's colour distribution onto the reference's (CDF matching);
  2. after the curves, a GRIDxGRID map of mean-luminance ratios (smoothed, clamped 0.6..1.8) corrects
     where in the frame light is missing or extra.
The sim applies both to its WebGL layer only (see GRADE in world.js), so the DOM HUD is untouched.
Re-fit after changing models or lights: the grade is measured against the current render.
Score with and without it per panel and keep it only where it helps: on ring-run it lifted panel A by 0.01-0.02
and lowered panel B (curves alone too), whose dark station lost contrast when brightened.
"""
import json, subprocess, sys
import numpy as np

ref, rem, out = sys.argv[1:4]
G = int(sys.argv[sys.argv.index('--grid') + 1]) if '--grid' in sys.argv else 15
# --curves-only A,B: fit only the tone curves for these panels (a flat brightness map)
CURVES_ONLY = sys.argv[sys.argv.index('--curves-only') + 1].split(',') if '--curves-only' in sys.argv else []
PANELS = {'A': (30, 100), 'B': (946, 100)}
# --only A: grade only these panels (ring-run: grading B lowered its score, so B is left ungraded)
if '--only' in sys.argv:
    PANELS = {k: v for k, v in PANELS.items() if k in sys.argv[sys.argv.index('--only') + 1].split(',')}
N = 900
S = 4  # downscale: 900 -> 225
HUD = [(16, 14, 280, 78), (300, 14, 600, 62), (700, 14, 884, 78), (16, 360, 128, 470), (16, 776, 290, 884),
       (312, 846, 720, 882), (742, 728, 884, 892), (330, 96, 570, 132)]


def frames(path, x, y):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'crop={N}:{N}:{x}:{y},scale={N // S}:{N // S}:flags=area',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, N // S, N // S, 3).astype(np.float32)


n = N // S
mask = np.ones((n, n), bool)
for (x0, y0, x1, y1) in HUD:
    mask[y0 // S:(y1 + S - 1) // S, x0 // S:(x1 + S - 1) // S] = False

result = {}
for side, (x, y) in PANELS.items():
    R = frames(ref, x, y)
    M = frames(rem, x, y)
    k = min(len(R), len(M))
    R, M = R[:k], M[:k]
    lut = []
    for c in range(3):
        r = R[..., c][:, mask].ravel()
        m = M[..., c][:, mask].ravel()
        q = np.linspace(0, 100, 257)
        rq = np.percentile(r, q)
        mq = np.percentile(m, q)
        # map remake value v -> reference value at the same quantile; force monotonic
        v = np.arange(256)
        mq = np.maximum.accumulate(mq + np.arange(257) * 1e-6)
        curve = np.interp(v, mq, rq)
        lut.append([round(float(c_), 1) for c_ in curve])
    lut_np = np.array(lut)
    Mc = np.stack([np.interp(M[..., c], np.arange(256), lut_np[c]) for c in range(3)], -1)
    lr = R.mean(-1).mean(0)
    lm = Mc.mean(-1).mean(0)
    cell = n // G
    gain = np.ones((G, G))
    for i in range(G):
        for j in range(G):
            mm = mask[i * cell:(i + 1) * cell, j * cell:(j + 1) * cell]
            a = lr[i * cell:(i + 1) * cell, j * cell:(j + 1) * cell][mm]
            b = lm[i * cell:(i + 1) * cell, j * cell:(j + 1) * cell][mm]
            if mm.sum() > cell * cell * 0.3 and b.mean() > 4:
                gain[i, j] = a.mean() / b.mean()
    # smooth (3x3 box, twice) and clamp
    for _ in range(2):
        p = np.pad(gain, 1, mode='edge')
        gain = sum(p[di:di + G, dj:dj + G] for di in range(3) for dj in range(3)) / 9
    gain = np.clip(gain, 0.6, 1.8)
    if side in CURVES_ONLY:
        gain = np.ones((G, G))
    result[side] = {'lut': lut, 'gain': [[round(float(g), 3) for g in row] for row in gain]}
    after = Mc * np.kron(gain, np.ones((cell, cell)))[None, :, :, None][:, :n, :n] if n % G == 0 else Mc
    print(f'{side}: mean ref {R[:, mask].mean((0, 1)).round(1)} remake {M[:, mask].mean((0, 1)).round(1)} graded {after[:, mask].mean((0, 1)).round(1)}')
    print(f'   gain range {gain.min():.2f}..{gain.max():.2f}')
json.dump(result, open(out, 'w'))
print('→', out)
