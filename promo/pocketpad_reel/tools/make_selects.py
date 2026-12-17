"""Cuts the gameplay selects out of the headset recordings into public/footage.

Each select: nearest-frame resample to 60 fps, the TV held steady (the headset drifts a little),
a shadow lift so the hands read in the dark room, light denoise, BT.709 H.264 with short GOPs.

python tools/make_selects.py <folder with q_*.mp4> [names...]
"""
import os, subprocess, sys
import cv2
import numpy as np

# name: (recording, start s, length s, stabilise)
SELECTS = {
    'race_hardleft': ('q_200123', 33.5, 3.0, True),
    'race_sweepright': ('q_200123', 40.2, 3.6, True),
    'race_boost': ('q_200123', 90.7, 4.3, True),
    'race_village': ('q_200410', 12.0, 4.4, True),
    'race_light': ('q_200410', 18.6, 3.8, True),
    'race_overtake': ('q_200410', 22.4, 2.8, True),
    'race_hardright': ('q_200410', 42.6, 2.4, True),
    'race_arch': ('q_200123', 55.9, 3.0, True),
    'rpg_jump': ('q_195253', 27.4, 3.6, True),
    'rpg_tree': ('q_195253', 39.2, 4.0, False),
    'rpg_look': ('q_195253', 57.3, 2.6, False),
    'rpg_village': ('q_195253', 59.9, 2.6, False),
    'rpg_roll': ('q_195253', 62.7, 3.4, False),
    'rpg_forest': ('q_195253', 66.2, 4.4, False),
}
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'footage')

x = np.arange(256) / 255.0
lift = np.clip((x - 0.018) / (1 - 0.018), 0, 1)
lift = lift + 0.16 * lift ** 0.6 * (1 - lift) ** 6 * 1.6 * np.clip(lift / 0.05, 0, 1)
LUT = np.clip(lift * 255, 0, 255).astype(np.uint8)


def smooth(v, s):
    r = int(s * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2)
    return np.convolve(np.pad(v, r, mode='edge'), k / k.sum(), mode='valid')


def edges(im):
    """The TV's left and top edge (the phone and hands never reach those)."""
    g = cv2.GaussianBlur(im.max(axis=2), (0, 0), 3)
    m = (g > 40).astype(np.uint8)
    _, _, s, _ = cv2.connectedComponentsWithStats(m)
    i = 1 + np.argmax(s[1:, 4])
    x0, y0, w, h, _ = s[i]
    sub = m[y0:y0 + h, x0:x0 + w]
    rows = sub[int(h * 0.15):int(h * 0.55)]
    left = np.median([np.argmax(r) if r.any() else w for r in rows])
    cols = sub[:, int(w * 0.2):int(w * 0.8)]
    top = np.median([np.argmax(c) if c.any() else h for c in cols.T])
    return x0 + left, y0 + top


def run(src, name):
    rec, t0, n, stab = SELECTS[name]
    cap = cv2.VideoCapture(os.path.join(src, rec + '.mp4'))
    cap.set(cv2.CAP_PROP_POS_MSEC, (t0 - 0.2) * 1000)
    ts, fr = [], []
    while True:
        ok, im = cap.read()
        t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000
        if not ok or t > t0 + n + 0.1:
            break
        ts.append(t)
        fr.append(im)
    ts = np.array(ts)
    idx = [int(np.argmin(np.abs(ts - (t0 + k / 60)))) for k in range(int(n * 60))]
    if stab:
        e = np.array([edges(fr[i]) for i in idx], float)
        from statistics import median
        med = np.array([[median(e[max(0, k - 4):k + 5, j]) for k in range(len(e))] for j in (0, 1)]).T
        sm = np.stack([smooth(med[:, 0], 6), smooth(med[:, 1], 6)], 1)
        d = sm.mean(axis=0) - sm
        print(name, 'drift corrected px', np.ptp(sm, axis=0).round(0))
    else:
        d = np.zeros((len(idx), 2))
    out = os.path.join(OUT, name + '.mp4')
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', '60', '-i', '-',
                          '-vf', 'hqdn3d=1.5:1.5:5:5,unsharp=5:5:0.35:5:5:0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                          '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-g', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                          '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for k, i in enumerate(idx):
        im = cv2.LUT(fr[i], LUT)
        if stab:
            im = cv2.warpAffine(im, np.float32([[1, 0, d[k, 0]], [0, 1, d[k, 1]]]), (1920, 1080), flags=cv2.INTER_CUBIC, borderValue=(3, 2, 2))
        p.stdin.write(im.tobytes())
    p.stdin.close()
    p.wait()


if __name__ == '__main__':
    for nm in (sys.argv[2:] or SELECTS):
        run(sys.argv[1], nm)
