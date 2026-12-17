"""Extra selects for the reels, per-frame phone tilt, and beat grids. Output: out/reels/{clips,tilt.json,beats.json}.
python tools/reels/prep.py clips|tilt|beats"""
import glob, json, os, sys
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'out' / 'reels'
sys.path.insert(0, str(ROOT / 'tools'))


def clips():
    import make_selects as m
    (OUT / 'clips').mkdir(parents=True, exist_ok=True)
    m.OUT = str(OUT / 'clips')
    m.SELECTS.clear()
    m.SELECTS.update({
        'lap': ('q_200123', 31.6, 13.0, True),        # gate, hard left, village, long right, harbour
        'lap2': ('q_200123', 86.0, 11.0, True),       # tunnel, boost, left right left right
        'lap3': ('q_200410', 16.0, 11.0, True),       # village, light right, overtake, harbour
        'cold': ('q_200410', 8.2, 8.0, True),         # start of the race, hard left
        'rpg': ('q_195253', 57.4, 13.4, False),        # village run, roll, meadow
        'rpg_near': ('q_195253', 27.4, 4.0, True),
    })
    for n in (sys.argv[2].split(',') if len(sys.argv) > 2 and ',' in sys.argv[2] else m.SELECTS):
        m.run('D:/pocketpad_reel_render/quest', n)


HUE = {'Y': (24, 34), 'A': (42, 62), 'B': (4, 14), 'X': (98, 112)}
POS = {'Y': (0, -1), 'A': (0, 1), 'B': (1, 0), 'X': (-1, 0)}


def blobs(hsv, h):
    m = ((hsv[..., 0] >= h[0]) & (hsv[..., 0] <= h[1]) & (hsv[..., 1] > 165) & (hsv[..., 2] > 200)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, l, s, c = cv2.connectedComponentsWithStats(m)
    return [c[i] for i in range(1, n) if 300 < s[i, 4] < 2800 and .5 < s[i, 2] / s[i, 3] < 2 and c[i][1] > 560]


def tilt():
    out = {}
    for n in ['lap', 'lap2', 'lap3', 'cold']:
        c = cv2.VideoCapture(str(OUT / 'clips' / (n + '.mp4')))
        a, pos = [], []
        while True:
            ok, im = c.read()
            if not ok:
                break
            hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 1), cv2.COLOR_BGR2HSV)
            bl = {k: blobs(hsv, h) for k, h in HUE.items()}
            votes, pts, ks = [], [], list(bl)
            for i in range(4):
                for j in range(i + 1, 4):
                    p = np.array(POS[ks[j]]) - np.array(POS[ks[i]])
                    base, ln = np.arctan2(p[1], p[0]), np.hypot(*p)
                    for u in bl[ks[i]]:
                        for v in bl[ks[j]]:
                            d = v - u
                            if 21 * ln < np.hypot(*d) < 58 * ln:
                                t = (np.degrees(np.arctan2(d[1], d[0]) - base) + 180) % 360 - 180
                                if abs(t) < 55:
                                    votes.append(t)
                                    pts += [u, v]
            a.append(float(np.median(votes)) if votes else np.nan)
            pos.append(np.median(pts, axis=0) if pts else [np.nan, np.nan])
        a, pos = np.array(a), np.array(pos, float)
        x = np.arange(len(a))

        def clean(v, jump):
            v = v.copy()
            for _ in range(2):
                g = ~np.isnan(v)
                f = np.interp(x, x[g], v[g])
                med = np.array([np.median(f[max(0, i - 6):i + 7]) for i in x])
                v[np.abs(f - med) > jump] = np.nan
            g = ~np.isnan(v)
            f = np.interp(x, x[g], v[g])
            k = np.exp(-.5 * (np.arange(-12, 13) / 4) ** 2)
            return np.convolve(np.pad(f, 12, mode='edge'), k / k.sum(), 'valid'), int((~g).sum())
        ang, miss = clean(a, 7)
        px, _ = clean(pos[:, 0], 60)
        py, _ = clean(pos[:, 1], 60)
        out[n] = {'deg': [round(float(v), 2) for v in ang], 'x': [round(float(v)) for v in px], 'y': [round(float(v)) for v in py]}
        print(n, len(a), 'missing', miss, [round(float(v)) for v in ang[::24]])
    (OUT / 'tilt.json').write_text(json.dumps(out))


def beats():
    import librosa
    res = {}
    for f in sorted(glob.glob(str(OUT / 'music' / '*' / 'take*.wav'))):
        key = Path(f).parent.name + '/' + Path(f).stem
        hint = json.loads(Path(f).with_suffix('.json').read_text())['bpm']
        y, sr = librosa.load(f, sr=22050, mono=True)
        hop = 256
        fps = sr / hop
        o = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop, aggregate=np.median)
        z, idx = o - o.mean(), np.arange(len(o))
        best = max(np.arange(hint * .94, hint * 1.06, .02), key=lambda b: sum(w * abs((z * np.exp(-2j * np.pi * idx * m / (60 / b * fps))).sum()) for w, m in [(1, 1), (.5, 2), (.3, 4)]))
        per = 60 / best * fps
        fold = np.zeros(64)
        for i in range(len(o)):
            fold[int((i % per) / per * 64) % 64] += max(0, o[i])
        ph = (np.argmax(fold) + .5) / 64 * per / fps
        S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop))
        fr = librosa.fft_frequencies(sr=sr, n_fft=2048)
        low = S[(fr > 35) & (fr < 120)].sum(0)
        beat = 60 / best
        nb = int((len(y) / sr - ph) / beat)
        on = [o[max(0, int((ph + k * beat) * fps) - 2):int((ph + k * beat) * fps) + 4].max() for k in range(nb)]
        down = int(np.argmax([np.mean(on[j::4]) for j in range(4)]))
        rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0]
        bars = []
        for k in range(down, nb - 3, 4):
            a, b = int((ph + k * beat) * fps), int((ph + (k + 4) * beat) * fps)
            bars.append([round(ph + k * beat, 3), round(float(20 * np.log10(rms[a:b].mean() + 1e-9)), 1), round(float(low[a:b].mean()))])
        res[key] = {'file': f, 'bpm': round(float(best), 2), 'phase': float(ph), 'beat': beat, 'down': down, 'clarity': round(float(fold.max() / fold.mean()), 2), 'bars': bars}
        print(key, res[key]['bpm'], 'clarity', res[key]['clarity'], [(b[0], b[1], b[2]) for b in bars])
    (OUT / 'beats.json').write_text(json.dumps(res))


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for c in sys.argv[1:2]:
        globals()[c]()
