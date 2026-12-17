"""The "face buttons" ad's soundtrack: a drift-phonk track at 120 BPM in A minor, written to the cuts.

Everything is synthesised here (cowbell lead, distorted 808, drums, scene sounds) on the timing that
scripts/export-ad.ts writes to out/ad_<cut>.json, so the picture and the sound share every frame.

python audio/ad_track.py <cut>      -> public/audio/ad_<cut>.wav + out/ad_<cut>_mix.json
"""
import json
import os
import sys

import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'audio'))
import master as M  # noqa: E402
import synth as S  # noqa: E402

SR = S.SR
cut = sys.argv[1]
T = json.load(open(os.path.join(ROOT, 'out', f'ad_{cut}.json')))
FPS = 60
DUR = T['total'] / FPS
N = int(DUR * SR)
ST = T['start']  # scene -> frame
AT = T['at']
STEP = 0.125  # a 16th
BAR = 2.0
bus = {k: np.zeros((N, 2)) for k in ('kick', 'b808', 'bell', 'clap', 'hat', 'stab', 'fx', 'send')}


def sec(scene, f=0):
    return (ST[scene] + f) / FPS


# ---------------------------------------------------------------- voices

def drive(x, d):
    return np.tanh(x * d) / np.tanh(d)


def kick(d=0.34, seed=1):
    t = S.tt(d)
    f = 52 + 190 * np.exp(-t / 0.018) + 60 * np.exp(-t / 0.06)
    y = S.sine(f, d) * np.exp(-t / 0.13)
    knock = S.filt(S.noise(d, seed), S.bp(1200, 4200, 2)) * np.exp(-t / 0.006) * 0.5
    return drive(y * 1.2 + knock, 2.6)


def b808(m, d, slide=None):
    """A distorted 808: sine with a short drop, optional slide to another note, hard driven."""
    t = S.tt(d)
    f0 = S.mtof(m)
    f = np.full_like(t, f0)
    if slide is not None:
        f = f0 * (S.mtof(slide) / f0) ** np.clip((t - d * 0.55) / (d * 0.3), 0, 1)
    f = f * (1 + 0.5 * np.exp(-t / 0.02))
    y = S.sine(f, d) + 0.25 * S.sine(2 * f, d)
    y = drive(y, 4.2) * 0.75 + 0.18 * drive(S.filt(S.saw(f, d), S.lp(1400, 2)), 2)
    env = np.minimum(1, t / 0.004) * np.exp(-t / (d * 1.1))
    env[-S.ns(0.02):] *= np.linspace(1, 0, S.ns(0.02))
    return y * env


def cowbell(m, d=0.34, vel=1.0):
    """The 808 cowbell, pitched: two squares a tritone-ish fifth apart through a band, driven."""
    t = S.tt(d)
    f = S.mtof(m)
    x = 0.62 * S.square(f, d) + 0.5 * S.square(f * 1.4983, d) + 0.16 * S.square(f * 2.0, d)
    x = S.filt(x, S.bp(f * 0.8, min(9000, f * 7), 1))
    env = np.minimum(1, t / 0.0015) * (0.45 * np.exp(-t / 0.018) + 0.55 * np.exp(-t / 0.17))
    return drive(x * env * 1.6, 1.8) * vel


def stab(notes, d=0.4):
    out = np.zeros((S.ns(d), 2))
    for i, m in enumerate(notes):
        out += S.supersaw(S.mtof(m), d, 5, 0.14, 5200, 0.003, 0.12, 40 + i)
    t = S.tt(d)
    out = out / len(notes) * (np.minimum(1, t / 0.002) * np.exp(-t / 0.16))[:, None]
    return np.tanh(out * 2.4) * 0.7


def pop(m, d=0.2):
    """A phone popping in: a round, pitched 'pup' with no click."""
    t = S.tt(d)
    f = S.mtof(m) * (1 + 1.4 * np.exp(-t / 0.012))
    return S.sine(f, d) * np.exp(-t / 0.05) * np.minimum(1, t / 0.003)


def crash(d=1.8, seed=9):
    t = S.tt(d)
    x = np.stack([S.noise(d, seed), S.noise(d, seed + 1)], 1)
    return S.filt(x, S.hp(3800, 2)) * (np.exp(-t / 0.5) * np.minimum(1, t / 0.002))[:, None] * 0.6


# ---------------------------------------------------------------- patterns (16ths)

RIFF = [
    [(0, 69), (2, 69), (3, 72), (6, 69), (8, 76), (10, 74), (12, 72), (14, 69)],
    [(0, 69), (2, 69), (3, 72), (6, 69), (8, 67), (10, 69), (12, 70), (14, 67)],
    [(0, 72), (2, 72), (3, 77), (6, 72), (8, 76), (10, 74), (12, 72), (14, 69)],
    [(0, 71), (2, 71), (3, 74), (6, 71), (8, 74), (10, 72), (12, 71), (14, 67)],
]
# The answer melody: higher, syncopated, with air in it. Skins, remotes and the RPG use it, so the tune moves on.
ANSWER = [
    [(0, 81), (3, 79), (6, 76), (8, 79), (11, 76), (14, 74)],
    [(0, 76), (3, 74), (6, 72), (8, 74), (10, 76), (12, 79), (14, 81)],
    [(0, 81), (3, 84), (6, 81), (8, 79), (11, 81), (14, 79)],
    [(0, 79), (3, 83), (6, 79), (8, 76), (10, 79), (12, 83), (14, 86)],
]
ROOTS = [33, 33, 29, 31]
KICKS = [0, 4, 8, 12]
KICKS_FILL = [0, 4, 8, 11, 12, 14]
BASS = [(0, 3), (3, 3), (6, 2), (8, 2), (10, 3), (13, 3)]


def bar_at(t0, n, kick_=True, bass_=True, bell=1.0, hats=1.0, clap_=True, half=False, fill=False, bell_lp=None, riff=None, stop=16):
    root = ROOTS[n % 4]
    if kick_:
        for s in [q for q in (KICKS_FILL if fill else ([0, 10] if half else KICKS)) if q < stop]:
            S.place(bus['kick'], kick(), t0 + s * STEP, 1.0)
            hits.append((t0 + s * STEP, 1.0))
    if bass_:
        for i, (s, ln) in enumerate(b for b in BASS if b[0] < stop):
            ln = min(ln, stop - s)
            nxt = root + 12 if (i == 4 and n % 2) else None
            S.place(bus['b808'], b808(root, ln * STEP * 1.02, nxt), t0 + s * STEP, 1.0 if s else 1.1)
    if clap_:
        for s in [q for q in (4, 12) if q < stop]:
            S.place(bus['clap'], S.clap(), t0 + s * STEP, 1.0)
    if hats:
        for s in range(stop):
            o = s % 4 == 2
            S.place(bus['hat'], S.hat(0.22 if o else 0.07, 0.07 if o else 0.014, 7200, 50 + s), t0 + s * STEP, hats * (0.9 if o else (0.6 if s % 2 == 0 else 0.34)), 0.25 if s % 4 == 1 else -0.2 if s % 4 == 3 else 0)
    if bell:
        for s, m in [q for q in (riff or RIFF)[n % 4] if q[0] < stop]:
            x = cowbell(m, 0.34, 1.0 if s in (0, 8) else 0.82)
            if bell_lp:
                x = S.filt(x, S.lp(bell_lp, 2))
            S.place(bus['bell'], x, t0 + s * STEP, bell, -0.08)
            S.place(bus['send'], x, t0 + s * STEP, bell * 0.35)


hits = []
n = 0  # bar counter for the harmony


def scene_bars(scene, **per_bar):
    pass


# 1. app: the riff far away behind a filter, opening up; a riser into the silence.
for s, m in RIFF[0]:
    if s * STEP < AT['hole'] / FPS - 0.05:
        S.place(bus['bell'], S.filt(cowbell(m, 0.34, 0.9), S.lp(500 + 200 * s, 2)), s * STEP, 0.75)
S.place(bus['b808'], S.filt(b808(33, 1.6), S.lp(220, 2)), 0.0, 0.55)
for i, f in enumerate(AT['pings']):
    S.place(bus['fx'], pop(57 + 5 * i, 0.5), sec('app', f), 0.5)
    S.place(bus['send'], pop(69 + 5 * i, 0.4), sec('app', f), 0.5)
rd = (AT['hole'] - AT['search']) / FPS
S.place(bus['fx'], S.riser(rd, 250, 6500, S.mtof(69)), sec('app', AT['search']), 0.55)

# 2. ctrl: the drop.
t0 = sec('ctrl')
S.place(bus['fx'], S.sub_boom(150, 55, 0.1, 1.6, tau=0.5), t0, 0.9)
S.place(bus['fx'], crash(), t0, 0.55)
bar_at(t0, 0)
S.place_at_peak(bus['fx'], S.whoosh(0.4, 140, 1200, 300, 0.85), 0.85, sec('ctrl', 118), 0.6)  # the B button floods the frame

# 3. play: full track; the tilts pan an air move; the diagonal line.
t0 = sec('play')
S.place(bus['fx'], crash(1.4, 11), t0, 0.35)
bar_at(t0, 1)
bar_at(t0 + BAR, 2, stop=14)  # a short hole, then the RPG lands on the answer melody
bar_at(t0 + 2 * BAR, 3, riff=ANSWER, fill=True)
S.place(bus['fx'], crash(1.4, 12), t0 + 2 * BAR, 0.4)
S.place(bus['stab'], stab([67, 71, 74, 79], 0.5), t0 + 2 * BAR, 0.6)
for f, v in T['tilts']:
    S.place_at_peak(bus['fx'], S.whoosh(0.42, 180, 1000, 220, 0.5, 1.2 if v > 0 else -1.2), 0.5, sec('play', f), 0.5)
S.place_at_peak(bus['fx'], S.whoosh(0.5, 160, 1500, 260, 0.5, 1.0), 0.5, sec('play', AT['rpg']), 0.75)

# 4. layouts: the drums step aside; every layout is a chord with the kick, and the bells echo it.
t0 = sec('layouts')
CH = [[57, 64, 69, 72], [53, 60, 65, 69], [48, 55, 64, 67], [55, 59, 62, 67]]
for i, f in enumerate(AT['pops']):
    t = t0 + f / FPS
    S.place(bus['stab'], stab([m + 12 for m in CH[i]], 0.5), t, 1.0)
    S.place(bus['stab'], stab([m + 12 for m in CH[i]], 0.2), t + 3 * STEP, 0.5)
    S.place(bus['send'], stab([m + 12 for m in CH[i]], 0.3), t, 0.4)
    S.place(bus['fx'], pop(57 + [0, 3, 7, 10][i]), t, 0.6)
    for k, (dt, m) in enumerate([(0, CH[i][3]), (0, CH[i][1] + 12), (2, CH[i][3]), (3, CH[i][3]), (6, CH[i][2] + 12)]):
        S.place(bus['bell'], cowbell(m, 0.34, 0.9), t + dt * STEP, 0.85 if dt == 0 else 0.55, 0.12 * (-1) ** k)
    S.place(bus['b808'], b808([33, 29, 36, 31][i], 0.8), t, 1.1)
    for dt, g in ((0, 1.0), (3, 0.8)):
        S.place(bus['kick'], kick(), t + dt * STEP, g)
        hits.append((t + dt * STEP, g))
    if i:
        S.place(bus['clap'], S.clap(), t + 4 * STEP, 0.6 + 0.1 * i)
for s in range(32):
    S.place(bus['hat'], S.hat(0.06, 0.013, 7600, 70 + s), t0 + s * STEP, (0.5 if s % 2 == 0 else 0.3) * (0.6 + 0.4 * s / 31))
S.place(bus['fx'], S.riser(1.0, 300, 6000, S.mtof(69)), t0 + 3.0, 0.35)

# 5. skins: the full drums come back, the answer melody on top, one hit per skin.
t0 = sec('skins')
S.place(bus['fx'], crash(1.4, 14), t0, 0.5)
bar_at(t0, 0, riff=ANSWER, fill=True)
for i, f in enumerate([0] + AT['wipes']):
    S.place(bus['fx'], pop(57 + 5 * i), t0 + f / FPS, 0.6)
    S.place(bus['stab'], stab([m + 12 for m in CH[[0, 1, 2, 3][i]]], 0.3), t0 + f / FPS, 0.7)
    if f:
        S.place_at_peak(bus['fx'], S.whoosh(0.25, 200, 1800, 300, 0.5, 1.0), 0.5, t0 + f / FPS, 0.6)

if 'edit' in ST:
    # 6. edit: a breather: bass, hats and the riff, half-time.
    t0 = sec('edit')
    S.place(bus['fx'], pop(57), t0, 0.5)
    bar_at(t0, 2, half=True, clap_=False, bell=0.8)
    # 7. mouse: two lighter bars, the riff filtered, then open.
    t0 = sec('mouse')
    bar_at(t0, 0, half=True, bell=0.7, bell_lp=2400)
    S.place(bus['fx'], pop(64), t0, 0.5)
    bar_at(t0 + BAR, 1, bell=0.85)
    S.place(bus['fx'], pop(69), t0 + BAR, 0.5)
    for i, f in enumerate(T['keys']):
        S.place(bus['bell'], cowbell([81, 84, 88, 84][i % 4], 0.12, 0.35), sec('mouse', f), 0.5, 0.2)
    # 8. remotes
    t0 = sec('remotes')
    S.place(bus['fx'], crash(1.4, 15), t0, 0.4)
    bar_at(t0, 2, riff=ANSWER)
    for i, f in enumerate(AT['arrive']):
        S.place(bus['fx'], pop(57 + 7 * i), sec('remotes', f), 0.6)
        S.place_at_peak(bus['fx'], S.whoosh(0.4, 160, 1100, 240, 0.4, [1.0, -1.0][i]), 0.4, sec('remotes', f), 0.5)
    # 9. links: kick drops out on Wi-Fi, a build into the sixteen phones.
    t0 = sec('links')
    bar_at(t0, 3, stop=8)
    for q, m in [(8, 71), (10, 74), (12, 79), (14, 83)]:
        S.place(bus['bell'], cowbell(m, 0.3, 0.8), t0 + q * STEP, 0.8)
        S.place(bus['send'], cowbell(m, 0.3, 0.8), t0 + q * STEP, 0.5)
    S.place(bus['fx'], pop(57), t0, 0.6)
    S.place(bus['fx'], pop(64), sec('links', AT['wifi']), 0.6)
    S.place(bus['fx'], S.riser(1.0, 300, 6000, S.mtof(69)), sec('links', 60), 0.4)

# 10. grid: sixteen phones in one bar, sixteen cowbells climbing, a snare roll under the second half.
t0 = sec('grid')
PENTA = [69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 93, 96, 98, 100]
for i, f in enumerate(T['grid']):
    t = t0 + f / FPS
    S.place(bus['bell'], cowbell(PENTA[i], 0.3, 0.8 + 0.2 * i / 15), t, 0.85, [-0.3, 0.3, -0.3, 0.3][i % 4])
    S.place(bus['send'], cowbell(PENTA[i], 0.2, 0.8), t, 0.3)
    S.place(bus['fx'], pop(50 + i), t, 0.55)
for b in range(4):
    S.place(bus['kick'], kick(), t0 + b * 0.5, 0.9)
    hits.append((t0 + b * 0.5, 0.8))
for s in range(16):
    S.place(bus['clap'], S.clap(0.16, 80 + s), t0 + 1.0 + s * STEP / 2, 0.25 + 0.45 * s / 15)
S.place(bus['fx'], S.riser(2.0, 220, 7500, S.mtof(69)), t0, 0.42)
S.place(bus['b808'], b808(33, 1.9), t0, 0.6)

# 11. end: everything is drawn in, the icon lands, the name.
t0 = sec('end')
ti = sec('end', AT['icon'])
S.place(bus['fx'], S.suck(AT['icon'] / FPS), t0, 0.7)
S.place(bus['fx'], S.sub_boom(160, 55, 0.1, 1.8, tau=0.55), ti, 1.0)
S.place(bus['fx'], crash(2.2, 13), ti, 0.5)
S.place(bus['kick'], kick(), ti, 1.0)
for k in (57, 64, 69, 76):
    S.place(bus['bell'], cowbell(k + 12, 0.7, 0.7), ti, 0.5)
S.place(bus['stab'], stab([57, 64, 69, 72, 76], 1.2), ti, 0.9)
for i, (f, m) in enumerate([(AT['word'], 76), (AT['word'] + 15, 79), (AT['cta'] + 8, 81)]):
    S.place(bus['bell'], cowbell(m, 0.5, 0.75), sec('end', f), 0.75, 0.1)
    S.place(bus['send'], cowbell(m, 0.4, 0.8), sec('end', f), 0.8)

# ---------------------------------------------------------------- mix

duck = M.sidechain_times(hits, N, depth=0.62, tau=0.11)
light = M.sidechain_times(hits, N, depth=0.3, tau=0.09)
bus['bell'] = S.pingpong(S.filt(bus['bell'], S.hp(320, 2)), 0.1875, 0.28, 0.14, 4200, 4)
bus['send'] = S.reverb(S.filt(bus['send'], S.hp(350, 2)), 'room') * 0.5
GAIN = dict(kick=0.46, b808=0.80, bell=0.56, clap=1.05, hat=0.62, stab=1.15, fx=0.72, send=0.6)
mix = np.zeros((N, 2))
rep = {}
for k, x in bus.items():
    y = x * GAIN[k]
    if k == 'b808':
        y = y * duck
    elif k in ('bell', 'stab', 'send', 'hat'):
        y = y * light
    mix += y
    a, b = int(sec('play') * SR), int((sec('play') + 4) * SR)
    rep[k] = round(float(20 * np.log10(np.sqrt(np.mean(y[a:b] ** 2)) + 1e-9)), 1)
# The hole: true silence between the searching screen and the drop.
h0, h1 = int(sec('app', AT['hole']) * SR), int(sec('ctrl') * SR)
r = int(0.02 * SR)
mix[h0:h0 + r] *= np.linspace(1, 0, r)[:, None]
mix[h0 + r:h1] = 0
out, info = M.finish(mix, -14.0, 0.77, fade=0.9, drive=1.2, air=0.2)
m = M.measure(out)
print(cut, {k: m[k] for k in m if k in ('lufs', 'true_peak_db', 'tp', 'lra', 'loudest')}, 'stems dB', rep, 'limiter max', round(float(info['limiter_gr_db'].max()), 2))
from scipy.io import wavfile  # noqa: E402

os.makedirs(os.path.join(ROOT, 'public', 'audio'), exist_ok=True)
wavfile.write(os.path.join(ROOT, 'public', 'audio', f'ad_{cut}.wav'), SR, (np.clip(out, -1, 1) * 32767).astype(np.int16))
json.dump({'measure': {k: (float(v) if isinstance(v, (int, float, np.floating)) else str(v)) for k, v in m.items()}, 'stems': rep}, open(os.path.join(ROOT, 'out', f'ad_{cut}_mix.json'), 'w'), indent=1)
