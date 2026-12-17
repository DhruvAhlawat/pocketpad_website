"""Phone roll per frame in the race selects, from the four coloured face buttons -> src/ad/tilt.json (deg, left negative)."""
import cv2, sys, json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); FD = os.path.join(HERE, '..', 'public', 'footage')
HUE = {'Y': (24, 34), 'A': (42, 62), 'B': (4, 14), 'X': (98, 112)}
# unit directions of each button from the diamond's centre (phone frame)
POS = {'Y': (0, -1), 'A': (0, 1), 'B': (1, 0), 'X': (-1, 0)}
def blobs(hsv, h):
    m = ((hsv[..., 0] >= h[0]) & (hsv[..., 0] <= h[1]) & (hsv[..., 1] > 165) & (hsv[..., 2] > 200)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, l, s, c = cv2.connectedComponentsWithStats(m)
    return [c[i] for i in range(1, n) if 300 < s[i, 4] < 2800 and .5 < s[i, 2] / s[i, 3] < 2 and c[i][1] > 560]
out = {}
for n in ['race_hardleft', 'race_sweepright', 'race_boost', 'race_light', 'race_arch']:
    c = cv2.VideoCapture(os.path.join(FD, n + '.mp4')); a = []
    while True:
        ok, im = c.read()
        if not ok: break
        hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 1), cv2.COLOR_BGR2HSV)
        bl = {k: blobs(hsv, h) for k, h in HUE.items()}; votes = []
        ks = list(bl)
        for i in range(4):
            for j in range(i + 1, 4):
                p = np.array(POS[ks[j]]) - np.array(POS[ks[i]]); base = np.arctan2(p[1], p[0]); ln = np.hypot(*p)
                for u in bl[ks[i]]:
                    for v in bl[ks[j]]:
                        d = v - u; L = np.hypot(*d)
                        if 21 * ln < L < 58 * ln:
                            t = np.degrees(np.arctan2(d[1], d[0]) - base); t = (t + 180) % 360 - 180
                            if abs(t) < 55: votes.append(t)
        a.append(float(np.median(votes)) if votes else np.nan)
    a = np.array(a); x = np.arange(len(a))
    # reject jumps, fill, smooth
    for _ in range(2):
        g = ~np.isnan(a); f = np.interp(x, x[g], a[g]); med = np.array([np.median(f[max(0, i - 6):i + 7]) for i in x]); a[np.abs(f - med) > 7] = np.nan
    g = ~np.isnan(a); f = np.interp(x, x[g], a[g]); k = np.exp(-.5 * (np.arange(-9, 10) / 3) ** 2); k /= k.sum()
    f = np.convolve(np.pad(f, 9, mode='edge'), k, 'valid'); out[n] = [round(float(v), 2) for v in f]
    print(n, len(f), 'missing', int((~g).sum()), [round(v) for v in f[::12]])
json.dump(out, open(os.path.join(HERE, '..', 'src', 'ad', 'tilt.json'), 'w'))
