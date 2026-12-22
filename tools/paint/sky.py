#!/usr/bin/env python3
# Paints the night: a belt of clouds that closes on itself, the broad strokes of the sky behind them, and the moon as a real ball that moths have bitten into.
# Everything is worked out as a solid thing first (balls of cloud, a ball of moon with balls cut out of it), lit from above, and then painted over with thousands of strokes that follow the shape.
# One gray sheet comes out, 2048 wide: clouds how much / clouds how light / strokes of the sky (512 each, 120 by 30 degrees), under them the moon: how light and how much (1024 each).
#   python3 tools/paint/sky.py            writes public/assets/paint/sky.webp
import sys, math, numpy as np, cv2
from pathlib import Path
from scipy.ndimage import gaussian_filter
cv2.setNumThreads(1)
OUT = Path(__file__).resolve().parents[2] / 'public/assets/paint/sky.webp'
R = np.random.default_rng(7)
W, H, PX = 2048, 512, 2048 / 120                       # a belt of 120 degrees, 17 dots to a degree
FOOT = 2.0                                             # degrees of the sheet that lie under the horizon

def noise(h, w, cells, seed, wrap=True):
    r = np.random.default_rng(seed); cy = max(2, round(cells * h / w)); g = np.pad(r.random((cy, cells)).astype(np.float32), 2, 'wrap'); k = w / cells; ky = h / cy
    return cv2.resize(g, (round((cells + 4) * k), round((cy + 4) * ky)), interpolation=cv2.INTER_CUBIC)[round(2 * ky):round(2 * ky) + h, round(2 * k):round(2 * k) + w]
def fbm(h, w, cells, seed, n=4): return sum(noise(h, w, cells * 2 ** i, seed + i) * .5 ** i for i in range(n)) / sum(.5 ** i for i in range(n))

# ---- brushes: a flat bristle brush, pulled once ----
def brush(seed, w=96, h=30):
    r = np.random.default_rng(seed); y, x = np.mgrid[0:h, 0:w]; v = (y - h / 2) / (h / 2)
    hair = gaussian_filter(r.random((h, w)), (.8, 13)); hair = (hair - hair.min()) / (np.ptp(hair) + 1e-6)
    lead = 6 + 8 * gaussian_filter(r.random(h), 2.4)[y]; tail = w - 8 - 30 * gaussian_filter(r.random(h), 1.6)[y] * 1.6
    a = np.clip((x - lead) / 3, 0, 1) * np.clip((tail - x) / 9, 0, 1) * np.clip((1 - np.abs(v) ** 3.2) * 3, 0, 1)
    return (a * np.clip(.50 + .9 * hair, 0, 1)).astype(np.float32)
BR = [brush(100 + i) for i in range(14)]
def dab(can, x, y, ang, ln, wd, tone, a, wrap=True, mask=None):
    b = BR[R.integers(len(BR))]; bh, bw = b.shape; n = int(math.ceil(max(ln, wd) * .75)) + 2; c, s = math.cos(ang), math.sin(ang); sx, sy = ln / bw, wd / bh
    M = np.array([[c * sx, -s * sy, n - c * sx * bw / 2 + s * sy * bh / 2], [s * sx, c * sy, n - s * sx * bw / 2 - c * sy * bh / 2]], np.float32)
    p = cv2.warpAffine(b, M, (2 * n, 2 * n), flags=cv2.INTER_AREA if sx < .7 else cv2.INTER_LINEAR) * a
    h, w = can.shape; x0, y0 = int(x) - n, int(y) - n; ya, yb = max(0, y0), min(h, y0 + 2 * n)
    if ya >= yb: return
    if wrap: xs = np.arange(x0, x0 + 2 * n) % w; p = p[ya - y0:yb - y0]
    else:
        xa, xb = max(0, x0), min(w, x0 + 2 * n)
        if xa >= xb: return
        xs = np.arange(xa, xb); p = p[ya - y0:yb - y0, xa - x0:xb - x0]
    if mask is not None: p = p * mask[ya:yb][:, xs]
    q = can[ya:yb][:, xs]; can[ya:yb, xs] = q + (tone - q) * p

# ---- the clouds as heaps of balls ----
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
EL = (H - yy) / PX - FOOT                              # height above the horizon in degrees
def ball_heap(balls):
    z = np.full((H, W), -1e3, np.float32); which = np.zeros((H, W), np.int32)
    for i, (cx, cy, r, front) in enumerate(balls):
        n = int(r * PX) + 2; X = int(cx * PX); Y = int(H - (cy + FOOT) * PX); xs = np.arange(X - n, X + n) ; ya, yb = max(0, Y - n), min(H, Y + n)
        if ya >= yb: continue
        d2 = ((xs - cx * PX) ** 2)[None] + ((np.arange(ya, yb) - (H - (cy + FOOT) * PX)) ** 2)[:, None]; zz = np.sqrt(np.maximum((r * PX) ** 2 - d2, 0)) * .85 + front * PX; zz[d2 > (r * PX) ** 2] = -1e3
        xs %= W; cur = z[ya:yb][:, xs]; w = which[ya:yb][:, xs]; up = zz > cur; cur[up] = zz[up]; w[up] = i + 1; z[ya:yb, xs] = cur; which[ya:yb, xs] = w
    return z, which
def cumulus(az, foot, wide, high, seed):
    """A heap that leans: big heads at the bottom, smaller ones budding out of their upper edges, a foot as flat as a table (the height where the air gets damp)."""
    r = np.random.default_rng(seed); out = []; peak = r.uniform(.32, .68)
    def hump(u): t = u / peak if u < peak else (1 - u) / (1 - peak); return max(0, t) ** .72 * (.80 + .20 * math.sin(u * 9 + seed))
    u = .04
    while u < .97:
        e = max(.12, hump(u)) * high; c = e * r.uniform(.42, .56) + .30; out.append((az + (u - .5) * wide, foot + e - c, c, r.uniform(-.4, .4) * c)); u += c / wide * r.uniform(1.0, 1.5)
    for lvl in range(2):                               # buds on the heads
        new = []
        for (x, y, c, f) in out if lvl == 0 else last:
            for _ in range(4 if lvl == 0 else 2):
                a = r.uniform(.12, .88) * math.pi; k = c * r.uniform(.42, .66); new.append((x + math.cos(a) * c * .86, y + math.sin(a) * c * .86, k, f + c * r.uniform(.05, .45)))
        last = new; out += new
    return out
BANKS = [(-3, .8, 30, 6.4, 3), (26, .5, 22, 8.6, 8), (47, .9, 17, 5.0, 12), (71, .4, 33, 7.6, 21), (99, .9, 19, 5.8, 35), (113, .3, 15, 3.6, 44)]
LOW = [(12, -.4, 36, 2.6, 61), (50, -.4, 42, 3.0, 62), (88, -.4, 34, 2.4, 63), (112, -.4, 30, 2.8, 64)]
def solid(balls, foot, soft=.0):
    z, which = ball_heap(balls); m = (z > -900) & (EL > foot + .10 * np.sin(xx / PX * 1.9 + foot) + .05 * np.sin(xx / PX * 5.3))
    zz = np.where(m, z, 0); f = m.astype(np.float32); s = 3.0; zs = gaussian_filter(zz, s, mode=('nearest', 'wrap')) / np.maximum(gaussian_filter(f, s, mode=('nearest', 'wrap')), 1e-3)
    gy, gx = np.gradient(zs); gx = np.clip(gx, -4, 4); gy = np.clip(gy, -4, 4); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); return m, zs, -gx * nz, gy * nz, nz, which
cover = np.zeros((H, W), np.float32); light = np.full((H, W), .30, np.float32)

def paint_heap(az, foot, wide, high, seed, far=False):
    global cover, light
    m, z, nx, ny, nz, which = solid(cumulus(az, foot, wide, high, seed), foot)
    e = np.clip((EL - foot) / high, 0, 1); inner = gaussian_filter(m.astype(np.float32), 9, mode=('nearest', 'wrap'))
    top = np.clip(ny * .85 + nz * .05 - .10, 0, 1); rim = np.clip(1 - (inner - .5) * 2.3, 0, 1) * np.clip(ny + .25, 0, 1)
    t = .14 + .46 * top ** 1.25 * (.45 + .55 * e) + .10 * e + .34 * rim ** 1.6 * (.4 + .6 * e) - .12 * np.clip(-ny, 0, 1)
    if far: t = .22 + .10 * e + .10 * rim
    t = np.clip(t + (fbm(H, W, 40, seed + 5) - .5) * .08, .05, .97); bd = np.zeros_like(m); edge = m & ~(cv2.erode(np.pad(m.astype(np.uint8), ((0, 0), (4, 4)), 'wrap'), np.ones((3, 3)))[:, 4:-4] > 0)
    mm = m.astype(np.float32); can = np.where(m, t, light).astype(np.float32); ys, xs = np.nonzero(m); n = len(ys)
    # along the shape: a stroke runs across the way it falls, so it wraps round each head
    ang = np.arctan2(nx, -ny * 1.0) ; soft = cv2.GaussianBlur(np.pad(mm, 16, 'wrap'), (0, 0), 1.1)[16:-16, 16:-16]; hold = np.clip(soft * 1.6 - .25, 0, 1)
    for size, wd, k, al in ((74, 26, .0030, .85), (42, 15, .0075, .80), (22, 8, .0110, .75)):
        if far: k *= .5
        for i in R.integers(0, n, int(n * k)):
            y, x = ys[i], xs[i]; a = ang[y, x] + R.normal(0, .22); q = t[y, x] + R.normal(0, .035 if not far else .015); dab(can, x, y, a if nz[y, x] < .985 else R.normal(0, .5), size * R.uniform(.7, 1.3), wd * R.uniform(.7, 1.25), np.clip(q, .05, .98), al, mask=hold)
    if not far:                                       # a dark line in the folds, drawn with a pointed brush: only where one head hangs well in front of another, thick below, gone above
        zz = np.pad(z, ((0, 0), (8, 8)), 'wrap'); fold = np.zeros((H, W + 16), np.float32)
        for dx, dy in ((0, 3), (3, 0), (-3, 0), (2, 2), (-2, 2)): fold = np.maximum(fold, np.roll(zz, (-dy, dx), (0, 1)) - zz)
        fold = fold[:, 8:-8] * mm; press = fbm(H, W, 60, seed + 9); f = np.clip((fold - 3) / 6, 0, 1) * np.clip((press - .36) * 6, 0, 1); can -= gaussian_filter(f, .9) * np.clip(can - .03, 0, 1) * .80
    # its edge: brushed out a little in the wind's way, never cut with scissors
    ragged = np.clip((soft + (fbm(H, W, 160, seed + 3, 3) - .5) * .55) * 2.2 - .6, 0, 1)
    light = light * (1 - ragged) + can * ragged if True else light; cover = np.maximum(cover, ragged) if not far else np.maximum(cover, ragged * .92)
def streak(az, el, wide, thick, seed, k):
    """High thin cloud: ice combed out by the wind, so nothing but long strokes."""
    global cover, light
    r = np.random.default_rng(seed); can = light.copy(); cov = np.zeros((H, W), np.float32)
    for i in range(int(wide * 7)):
        u = r.normal(0, .24); v = r.normal(0, .30) * (1 - min(1, abs(u) * 1.6)); x = (az + u * wide) * PX; y = H - (el + v * thick + u * wide * .035 + .35 * math.sin(u * 7 + seed) + FOOT) * PX; tone = .46 + .30 * v + r.normal(0, .06); ln = r.uniform(70, 190) * (1 - .5 * abs(u)); wd = r.uniform(4, 12); an = -.035 + r.normal(0, .035)
        dab(can, x, y, an, ln, wd, np.clip(tone, .2, .9), .8); dab(cov, x, y, an, ln * 1.02, wd, 1., .55)
    a = np.clip(cov * 1.15, 0, 1) * k; light = light * (1 - np.clip(a * 1.5, 0, 1)) + can * np.clip(a * 1.5, 0, 1); cover = np.maximum(cover, a)

for q in ((9, 13.5, 26, 1.5, 21, .75), (-20, 19.5, 20, 1.2, 5, .6), (44, 16.2, 28, 1.7, 14, .8), (70, 21.5, 18, 1.1, 15, .55), (88, 14.4, 24, 1.5, 9, .75), (27, 23.5, 16, 1.0, 17, .5)): streak(*q)
for q in LOW: paint_heap(*q, far=True)
for q in BANKS: paint_heap(*q)

# ---- the strokes of the sky itself: a wide brush, mostly level, a little up and down like a hand does it ----
sky = np.full((H, W), .5, np.float32); drift = fbm(H, W, 9, 501, 3)
for size, wd, n, al in ((300, 70, 900, .55), (190, 40, 1500, .50), (110, 22, 2200, .40)):
    for _ in range(n):
        x, y = R.uniform(0, W), R.uniform(-20, H + 20); t = drift[int(np.clip(y, 0, H - 1)), int(x) % W]; dab(sky, x, y, R.normal(-.04, .16), size * R.uniform(.7, 1.3), wd * R.uniform(.6, 1.3), np.clip(.5 + (t - .5) * 1.7 + R.normal(0, .13), 0, 1), al)

# ---- the moon: a ball, with balls cut out of it ----
S = 1024; my, mx = np.mgrid[0:S, 0:S].astype(np.float32); X = (mx - S / 2) / (S / 2) * 1.10; Y = -(my - S / 2) / (S / 2) * 1.10; d2 = X * X + Y * Y
wob = 1 + .006 * np.sin(np.arctan2(Y, X) * 7) + .005 * np.sin(np.arctan2(Y, X) * 13 + 1); inside = d2 < wob * wob; Z = np.sqrt(np.maximum(wob * wob - d2, 0)); back = -Z
def on(x, y): return math.sqrt(max(0, 1 - x * x - y * y))
CUT = [(.88, .50, .22, .21), (.72, .70, .12, .17), (.985, .27, .05, .15), (.62, .86, .0, .11), (-.52, -.90, .10, .18), (-.34, -.99, .05, .12), (-.71, -.78, .06, .11), (-1.0, .26, .10, .11), (-1.03, .12, .06, .08)]          # bitten off at the edge
PIT = [(.24, -.18, .17), (.36, -.10, .12), (.13, -.07, .11), (.31, -.30, .10), (-.40, .36, .12), (-.31, .39, .085), (-.42, .27, .08), (.55, -.49, .085), (.60, -.54, .065), (-.10, .64, .065), (-.15, .66, .05), (-.58, -.32, .072), (-.53, -.28, .055), (.05, .23, .045), (.64, .11, .05), (.67, .14, .036), (-.27, -.58, .042), (.40, .44, .05), (-.68, .10, .045), (.10, -.62, .05), (-.05, -.33, .032), (.44, .20, .03), (-.22, .08, .035), (.20, .47, .03), (-.45, -.08, .028), (.34, -.62, .03), (-.02, -.80, .038)]
N = np.stack([X, Y, Z]) ; ink = np.zeros((S, S), np.float32); hollow = np.zeros((S, S), np.float32); surf = Z.copy()
for x, y, z, r, tall in [(*c, 4.) for c in CUT] + [(x, y, on(x, y) + r * .22, r * 1.05, 1.) for x, y, r in PIT]:   # the ones at the edge are long, like a bite taken out of a biscuit
    q = r * r - (X - x) ** 2 - (Y - y) ** 2; h = np.sqrt(np.maximum(q, 0)) * tall; wall = z - h; hit = (q > 0) & inside & (surf > wall) & (surf < z + h + 1e-3); thru = hit & (wall < back)
    for i, v in enumerate(((x - X), (y - Y), (z - wall) / tall ** 2)): N[i][hit] = (v / r)[hit]
    surf[hit] = wall[hit]; hollow[hit] = 1; inside &= ~thru
Nl = np.sqrt((N ** 2).sum(0)) + 1e-6; N /= Nl; L = np.array([-.42, .50, .76]); L /= np.linalg.norm(L); lam = np.clip((N * L[:, None, None]).sum(0), 0, 1)
# its seas, where the real ones lie (dark, upper left and right), and the white crater low down with its rays
def blob(x, y, rx, ry, a=0): c, s = math.cos(a), math.sin(a); u = (X - x) * c + (Y - y) * s; v = -(X - x) * s + (Y - y) * c; return np.clip(1.25 - np.sqrt((u / rx) ** 2 + (v / ry) ** 2), 0, 1)
seas = np.zeros((S, S), np.float32)
for q in ((-.46, .28, .40, .30, .5), (-.30, .56, .30, .17, .1), (.30, .38, .22, .19, 0), (.50, .16, .24, .15, -.5), (.72, .02, .12, .16, 0), (-.62, -.02, .22, .30, .1), (-.22, -.22, .20, .14, .2), (.42, -.10, .13, .12, 0)): seas = np.maximum(seas, blob(*q))
n1 = fbm(S, S, 9, 901, 5); seas = np.clip((seas + (n1 - .5) * .9 - .22) * 3.2, 0, 1); tx, ty = -.16, -.66; ta = np.arctan2(Y - ty, X - tx); tr = np.hypot(X - tx, Y - ty); rays = np.clip((noise(S, S, 5, 77) * 0 + .5 + .5 * np.sin(ta * 9 + 2 * np.sin(ta * 4)) * np.sin(ta * 5 + 1) - .52) * 2.6, 0, 1) * np.clip(1 - tr / .95, 0, 1) ** 1.3 * np.clip(tr * 14, 0, 1)
edge = np.sqrt(np.clip(d2, 0, 1)); tone = .56 + .34 * lam - .26 * seas + .14 * rays + .10 * np.clip(1 - tr / .09, 0, 1) - .30 * np.clip((edge - .55) / .45, 0, 1) ** 2 * np.clip(.35 + .75 * (X * .64 - Y * .77), 0, 1)
tone = np.where(hollow > 0, .10 + .50 * lam ** 1.7, tone) + (fbm(S, S, 22, 911, 4) - .5) * .16; tone = np.clip(tone, .08, 1)
can = tone.astype(np.float32); full = inside.astype(np.float32); hold = np.clip(gaussian_filter(full, 1.2) * 1.8 - .5, 0, 1); ys, xs = np.nonzero(inside); hg = gaussian_filter(hollow, 2)
for size, wd, k, al in ((120, 40, .0016, .75), (70, 22, .0050, .70), (38, 12, .0110, .65)):
    for i in R.integers(0, len(ys), int(len(ys) * k)):
        y, x = ys[i], xs[i]; hol = hollow[y, x] > 0
        if hol and size > 50: continue
        if not hol and hg[y, x] > .02 and size > 50: continue
        nxy = math.hypot(N[0][y, x], N[1][y, x]); a = math.atan2(N[0][y, x], N[1][y, x]) if nxy > .18 else -.6   # round the ball
        dab(can, x, y, a + R.normal(0, .30), size * R.uniform(.6, 1.2) * (.6 if hol else 1), wd * R.uniform(.7, 1.2) * (.6 if hol else 1), np.clip(tone[y, x] + R.normal(0, .045), .05, 1), al, wrap=False, mask=hold)
# ink: round the ball (heavier below right), and a crescent on the shaded lip of every bite
def ring(mask, w): k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * w + 1, 2 * w + 1)); return cv2.dilate(mask.astype(np.uint8), k) > 0
lip = np.zeros((S, S), np.float32); press = fbm(S, S, 14, 931, 3)
sm = gaussian_filter(surf * full, 1.0); sx = np.roll(sm, -5, 1) - np.roll(sm, 5, 1); sy = np.roll(sm, -5, 0) - np.roll(sm, 5, 0); jump = np.hypot(sx, sy) * inside
he = gaussian_filter(hollow * full, 3.6); band = np.clip(1 - np.abs(he - .5) * 2.4, 0, 1); upper = np.clip(.40 + .9 * (N[0] * .64 - N[1] * .77) * hollow + .25 * (1 - hollow), 0, 1); lip = np.clip(band * 1.7 * (.35 + .85 * gaussian_filter(upper, 5)) * (.55 + .9 * press) - .12, 0, 1)
can = can * (1 - lip * .96) + .015 * lip
glint = np.roll(np.roll(band, -5, 0), -5, 1) * (1 - hollow) * inside * np.clip((press - .40) * 5, 0, 1); can = np.minimum(1, can + gaussian_filter(glint, 1.) * .16)
dist = cv2.distanceTransform(inside.astype(np.uint8), cv2.DIST_L2, 5); need = 9 + 9 * np.clip(.35 + .8 * (X * .64 - Y * .77), 0, 1) + 5 * (press - .5); rimk = np.clip(need - dist, 0, 1.6) / 1.6 * inside; can = can * (1 - rimk) + .015 * rimk
moonA = np.clip(gaussian_filter(full, .9) * 1.15 - .05, 0, 1)

sheet = np.zeros((3 * H + S, W), np.float32); sheet[0:H] = cover; sheet[H:2 * H] = light; sheet[2 * H:3 * H] = sky; sheet[3 * H:, :S] = can; sheet[3 * H:, S:] = moonA
from PIL import Image
im = Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype(np.uint8), 'L'); OUT.parent.mkdir(parents=True, exist_ok=True); im.save(OUT, quality=int(sys.argv[1]) if len(sys.argv) > 1 else 80, method=6)
print(OUT, im.size, OUT.stat().st_size // 1024, 'KB')
