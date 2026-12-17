"""PocketPad reels, round 2: classical pieces (public domain, played here on a sampled piano) and new hooks.
python tools/reels/reels2.py <name ...|all>   (stills: add --sheet)"""
import sys
from kit import *
import kit
from reels import desk, on_desk, race, rpgv, rpg_end, g_src, track, CFG, typing

CLASSICAL = OUT / 'classical'
WHITE, DARK = (255, 255, 255), (28, 28, 32)
COL = {'Y': Y, 'X': X, 'B': B, 'A': A}


class FileTrack(Track):
    """A finished piece of music used whole from its start (the classical ones)."""

    def __init__(self, name, beat=.5):
        self.file, self.beat, self.t0 = str(CLASSICAL / (name + '.wav')), beat, 0.0
        self.meta = json.loads((CLASSICAL / (name + '.json')).read_text())


def pt(long, cx, cy, x, y):
    """A point of a landscape capture (2745 x 1236) on a phone sprite of `long` px centred at (cx, cy)."""
    sh = round(long * 1236 / 2745)
    bz = max(4, round(sh * .035))
    s = long / 2745
    return cx - (long + 2 * bz + 4) / 2 + bz + 2 + x * s, cy - (sh + 2 * bz + 4) / 2 + bz + 2 + y * s, s


def press(f, x, y, r, col, age):
    """A press on the screen: the button flashes, a ring of its colour leaves it."""
    if age < 0 or age > .5:
        return
    o = f.copy()
    k = 1 - min(1, age / .16)
    if k > 0:
        cv2.circle(o, (int(x), int(y)), int(r * (1 - .1 * k)), (255, 255, 255), -1, cv2.LINE_AA)
    e = out_e(age / .5)
    cv2.circle(o, (int(x), int(y)), int(r * (1 + 1.3 * e)), col[::-1], max(2, int(r * .22 * (1 - e))), cv2.LINE_AA)
    a = .55 * k + .0
    cv2.addWeighted(o, max(a, .9 * (1 - e)), f, 1 - max(a, .9 * (1 - e)), 0, f)


def pads(skins=None):
    """Every captured layout and skin."""
    out = []
    for p in ['ps_full', 'xbox_full', 'racing', 'mario_dpad']:
        for s in skins or ['classic', 'aurora', 'golden', 'neon', 'red', 'metal', 'ocean', 'neon_grid']:
            out.append(f'pad/{p}__skin_{s}.png')
    return out


def slow(c, f0, speed=.7, w=880, cx=1230, ys=200, yt=452, push=.03, dur=4.0, bumps=(), bump=.05):
    """A recording at `speed`, with a short push-in on each time in `bumps` (seconds from the start of the shot)."""
    def fn(t):
        z = 1 + push * min(1, t / dur)
        for b in bumps:
            if 0 <= t - b < .6:
                z *= 1 + bump * (1 - out_e((t - b) / .6)) * min(1, (t - b) / .05)
        return view(c.at(f0 + t * 60 * speed), cx, w / z, ys, yt)
    return fn


def freeze(c, f0, w=880, cx=1230, ys=200, yt=452):
    """A frozen, drained frame of a recording."""
    im = view(c.at(f0), cx, w * .97, ys, yt)
    g = cv2.cvtColor(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)

    def fn(t):
        k = out_e(t / .25)
        return (im * (1 - k) + g * .55 * k).astype(np.uint8)
    return fn


def labels(R, rows, y=404, px=52, t1=None):
    """A list caption: each row on its own time span."""
    for a, b, txt in rows:
        R.cap(a, b, txt, y=y, px=px, fg=WHITE, bg=DARK, pop=True)


# ------------------------------------------------------------------ 11 Für Elise, every note a button
ELISE_R = {88: 'RT', 77: 'RT', 76: 'B', 75: 'Y', 74: 'RB', 72: 'A', 71: 'X', 69: 'LB', 68: 'RS', 67: 'RS', 65: 'LS', 64: 'LS', 60: 'START', 59: 'START'}
ELISE_L = {40: 'D', 43: 'D', 45: 'L', 48: 'L', 52: 'U', 55: 'R', 56: 'R', 57: 'R', 59: 'LT', 60: 'LT'}


def spots_of(src):
    js = json.loads((APP / src.replace('.png', '.json')).read_text())['spots']
    S = {}
    for s in js:
        cx, cy = s['x'] + s['w'] / 2, s['y'] + s['h'] / 2
        if s['kind'] == 'button':
            S[s['label']] = (cx, cy, s['w'] / 2)
        elif s['kind'] == 'dpad':
            q = s['w'] * .33
            S.update({'U': (cx, cy - q, q * .55), 'D': (cx, cy + q, q * .55), 'L': (cx - q, cy, q * .55), 'R': (cx + q, cy, q * .55)})
        elif s['kind'] == 'stick':
            S['LS' if 'LS' not in S else 'RS'] = (cx, cy, s['h'] * .32)
    S.setdefault('LT', (355, 195, 110))
    S.setdefault('RT', (2362, 172, 110))
    S.setdefault('START', (1634, 113, 70))
    return S


def r11():
    T = FileTrack('elise')
    m = T.meta
    d = m['end'] + 2.4
    R = Reel('11_fur_elise_every_note_a_button', d)
    down = m['down']
    order = ['classic', 'aurora', 'golden', 'neon', 'metal', 'ocean']
    starts = [0] + [down[b] - .02 for b in (4, 8, 12, 16, 20)]
    L, cy = 1040, 880
    NAME = {'RS': 'R3', 'LS': 'L3'}
    S = spots_of('pad/ps_full__skin_classic.png')
    notes = m['notes']

    def fn(t):
        i = max(j for j, s in enumerate(starts) if t >= s)
        fr = desk('lap', 60, .3).copy()
        k = out_e((t - starts[i]) / .14) if i else 1
        blit(fr, phone(f'pad/ps_full__skin_{order[i]}.png', L), W / 2, cy, .95 + .05 * k)
        for (s, mi, h) in notes:
            if s > t:
                break
            if t - s > .5:
                continue
            key = (ELISE_R if h == 1 else ELISE_L).get(mi)
            if key and key in S:
                x, y, r = S[key]
                X0, Y0, sc = pt(L, W / 2, cy, x, y)
                press(fr, X0, Y0, r * sc * 1.05, COL.get(key, (255, 255, 255)), t - s)
        # the melody's last button, big, under the phone
        last = [(s, mi) for (s, mi, h) in notes if h == 1 and s <= t]
        if last and t < m['end'] + .3:
            s, mi = last[-1]
            key = ELISE_R.get(mi)
            if key:
                age = t - s
                blit(fr, kit.text(NAME.get(key, key), 230, COL.get(key, (255, 255, 255))), W / 2, 1330, .8 + .2 * out_e(age / .1), 1 - .5 * min(1, age / .6))
        return fr
    R.seg(0, d, fn)
    R.cap(0, down[4] - .05, 'Für Elise, but every note\nis a button on my phone', y=330, pop=False)
    R.cap(down[4], down[8], 'it changes skin every 4 bars', y=330, px=48, fg=WHITE, bg=DARK)
    R.cap(down[16], down[20], 'it is a real controller for your PC', y=330, px=48, fg=WHITE, bg=DARK)
    R.tag(m['end'] - .3, d)
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 12 Mountain King, every note a new controller
KING_B1 = [1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2]
KING_B2 = [1] * 12 + [4]
KING = [('1', KING_B1[:7], 150, 156), ('2', KING_B1[7:], 160, 168), ('4', KING_B2, 178, 192), ('8', KING_B2, 202, 216), ('16', KING_B1 + KING_B2, 228, 258)]


def king_notes(marks):
    out = []
    for si, (name, lens, b0, b1) in enumerate(KING):
        n8 = sum(lens)
        times = [0.0]
        for k in range(n8):
            times.append(times[-1] + 30.0 / (b0 + (b1 - b0) * k / n8))
        t0, t1 = marks[si][1], marks[si + 1][1]
        sc = (t1 - t0) / times[-1]
        k = 0
        for ln in lens:
            out.append((si, t0 + times[k] * sc))
            k += ln
    return out


def r12():
    T = FileTrack('king')
    mk = T.meta['marks']
    d = T.meta['total'] - .4
    R = Reel('12_mountain_king_every_note', d)
    notes = king_notes(mk)
    P = pads()
    stages = [(1, X, 1, 940), (2, B, 1, 760), (4, A, 2, 470), (8, V, 2, 380), (16, Y, 4, 228)]
    end = mk[-1][1]

    def fn(t):
        si = max(i for i, (_, s) in enumerate(mk[:5]) if t >= s)
        n, col, cols, long = stages[si]
        ns = [x for x in notes if x[1] <= t]
        hit = len(ns)
        age = t - ns[-1][1] if ns else 9
        rows = math.ceil(n / cols)
        pitch, xp = long * .52, long + 30
        fr = solid(col)
        for i in range(n):
            q = t - mk[si][1] - (i / n) * .25
            if q < 0:
                continue
            cx = W / 2 + (i % cols - (cols - 1) / 2) * xp
            cy = 960 + ((i // cols) - (rows - 1) / 2) * pitch
            src = P[(hit * 7 + i * 5) % len(P)] if t < end else P[(i * 5 + 3) % len(P)]
            pop = .93 + .07 * out_e(age / .09) if t < end else 1
            blit(fr, phone(src, long), cx, cy, (.86 + .14 * out_e(q / .12)) * pop)
        return fr
    R.seg(0, d, fn)

    def cnt(f, t):
        si = max(i for i, (_, s) in enumerate(mk[:5]) if t >= s)
        fg = (18, 18, 20) if stages[si][1] in (Y, A) else WHITE
        blit(f, kit.text(f'{stages[si][0]} phone' + ('s' if si else ''), 92, fg), W / 2, 470)
    R.o(0, end, cnt)
    R.cap(0, end, 'Mountain King, but every note\nis a new controller', y=320, px=52, pop=False)
    R.tag(end, d, fg=(18, 18, 20))
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 13 Blue Danube, steering to a waltz
def r13():
    T = FileTrack('waltz')
    m = T.meta
    ph, pairs = m['phrases'], m['pairs']
    d = m['total'] - .5
    R = Reel('13_blue_danube_steering', d)
    shots = [('lap3', 200, 1215), ('lap', 150, 1230), ('lap2', 280, 1230), ('cold', 60, 1230)]
    for i, (c, f0, cx) in enumerate(shots):
        a, b = ph[i], ph[i + 1]
        R.seg(a, b, slow(clip(c), f0, .75, cx=cx, dur=b - a, bumps=[p[1] - a for p in pairs if a <= p[1] < b], bump=.045))
    R.seg(ph[4], d, rpgv(clip('rpg'), 360, w=900, cx=1075))
    R.cap(0, ph[2], 'Racing, but make it a waltz', y=330, pop=False)
    R.cap(ph[2], ph[4], 'the phone is the steering wheel', y=330, px=48, fg=WHITE, bg=DARK)
    R.tag(ph[4] + .2, d)
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 14 controller died mid race
def r14():
    T = track('14')
    d = T.b(32)
    R = Reel('14_controller_died_mid_race', d)
    die, drop = T.b(6), T.b(12)
    R.seg(0, die, race(clip('lap'), 120, dur=die))
    R.seg(die, T.b(8), freeze(clip('lap'), 120 + die * 60))

    def connect(t):
        fr = desk().copy()
        src = 'connect/wifi_idle.png' if t < .25 else f'connect/search_{min(89, int((t - .25) * 60 * 1.1)):03d}.png'
        if t > T.b(3.2):
            src = 'pad/ps_full__skin_classic__toast.png'
        land = src.startswith('pad')
        blit(fr, phone(src, 980 if land else 1030, land), W / 2, 1000)
        return fr
    R.seg(T.b(8), drop, connect)
    R.seg(drop, T.b(22), race(clip('lap2'), 284, dur=5))
    R.cap(0, T.b(8), 'When your controller\ndies mid race', y=330, pop=False)
    R.cap(die + .05, T.b(8), 'controller: 0%', y=560, px=64, fg=WHITE, bg=(213, 54, 51))
    R.cap(T.b(8), drop, 'my phone:', y=330)
    R.cap(drop, T.b(22), 'say less', y=330)
    rpg_end(R, T, 22, 27, 32, 'It is a full gamepad too')
    return R, T.write(R.name, d, drop=drop)


# ------------------------------------------------------------------ 15 three reasons NOT to
def r15():
    T = track('15')
    u = T.b(6)
    d = 4 * u + T.b(6)
    R = Reel('15_reasons_not_to_download', d)
    P4 = [('ps_full', 'classic'), ('racing', 'red'), ('mario_dpad', 'golden'), ('xbox_full', 'aurora')]

    def four(t):
        fr = desk().copy()
        for i, (p, s) in enumerate(P4):
            q = t - i * T.b(.5)
            if q >= 0:
                blit(fr, phone(f'pad/{p}__skin_{s}.png', 480), W / 2 + 30, 640 + i * 236, .9 + .1 * out_e(q / .12))
                blit(fr, kit.text(f'P{i + 1}', 60), 210, 640 + i * 236, 1, out_e(q / .12))
        return fr
    lay = ['ps_full__skin_classic', 'xbox_full__skin_classic', 'racing__skin_red', 'mario_dpad__skin_golden', 'ps_full__skin_neon', 'xbox_full__skin_ocean']

    def layouts(t):
        fr = desk().copy()
        i = min(len(lay) - 1, int(t / T.b(1)))
        blit(fr, phone(f'pad/{lay[i]}.png', 980), W / 2, 980, .95 + .05 * out_e((t - i * T.b(1)) / .1))
        return fr
    R.seg(0, u, race(clip('lap3'), 100, cx=1215))
    R.seg(u, 2 * u, four)
    R.seg(2 * u, 3 * u, layouts)
    R.seg(3 * u, 4 * u, race(clip('lap'), 150, dur=u))
    R.seg(4 * u, d, rpgv(clip('rpg'), 340, w=900, cx=1075))
    R.cap(0, u, '3 reasons NOT to\ndownload PocketPad', y=330, pop=False)
    R.cap(u, 2 * u, '1. Your friends will never go home', y=330, px=50)
    R.cap(2 * u, 3 * u, '2. You will never pick just one layout', y=330, px=50)
    R.cap(3 * u, 4 * u, '3. You will steer with your phone', y=330, px=50)
    R.tag(4 * u, d)
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 16 noob, pro, hacker, grandma
def r16():
    T = track('16')
    u = T.b(6)
    d = 4 * u + T.b(6)
    R = Reel('16_noob_pro_hacker_grandma', d)

    def editor(t):
        fr = desk().copy()
        k = min(63, int(t * 30))
        blit(fr, phone(f'editor/f_{k:03d}.png', 1000), W / 2, 1000)
        return fr

    def sixteen(t):
        fr = desk().copy()
        for i in range(16):
            q = t - i * T.b(.25)
            if q >= 0:
                blit(fr, phone(g_src(i), 228), W / 2 + (i % 4 - 1.5) * 258, 1000 + (i // 4 - 1.5) * 128, .85 + .15 * out_e(q / .1))
        return fr
    R.seg(0, u, on_desk(phone('pad/ps_full__default.png', 980), 1000))
    R.seg(u, 2 * u, editor)
    R.seg(2 * u, 3 * u, sixteen)
    R.seg(3 * u, 4 * u, on_desk(phone('remote/tv_remote_full__skin_classic.png', 1100, False), 1050))
    R.seg(4 * u, d, race(clip('lap2'), 284))
    R.cap(0, 4 * u, 'How people use PocketPad', y=300, px=52, pop=False)
    for i, (a, b) in enumerate([('Noob', 'the default layout'), ('Pro', 'builds their own layout'), ('Hacker', '16 phones on one PC'), ('Grandma', 'TV remote')]):
        R.cap(i * u, (i + 1) * u, f'{a}: {b}', y=404, px=52, fg=WHITE, bg=DARK, pop=i > 0)
    R.cap(4 * u, d - T.b(3), 'Me: steering wheel', y=404, px=52, fg=WHITE, bg=DARK)
    R.tag(d - T.b(3), d)
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 17 rate these skins
def r17():
    T = track('17')
    u = T.b(4)
    SKI = [('ps_full', 'aurora', V), ('xbox_full', 'golden', (18, 18, 20)), ('racing', 'red', B), ('ps_full', 'neon', (14, 16, 30)),
           ('mario_dpad', 'ocean', X), ('xbox_full', 'metal', (90, 94, 102)), ('ps_full', 'neon_grid', (20, 10, 36)), ('mario_dpad', 'classic', A)]
    d = len(SKI) * u + T.b(6)
    R = Reel('17_rate_these_skins', d)
    for i, (p, s, c) in enumerate(SKI):
        def fn(t, p=p, s=s, c=c, i=i):
            fr = solid(c)
            blit(fr, phone(f'pad/{p}__skin_{s}.png', 980), W / 2, 980, .93 + .07 * out_e(t / .12))
            blit(fr, kit.text('ABCDEFGH'[i], 150), W / 2, 1420)
            return fr
        R.seg(i * u, (i + 1) * u, fn)
    R.seg(len(SKI) * u, d, race(clip('lap3'), 200, cx=1215))
    R.cap(0, len(SKI) * u, 'Rate these controller skins 1 to 10', y=330, px=52, pop=False)
    R.tag(len(SKI) * u, d)
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 18 calmest race
def r18():
    T = track('18')
    u = T.b(8)
    d = 3 * u + T.b(10)
    R = Reel('18_calmest_race', d)
    R.seg(0, u, race(clip('cold'), 60, dur=u))
    R.seg(u, 2 * u, race(clip('lap2'), 284, dur=u))
    R.seg(2 * u, 3 * u, race(clip('lap'), 150, dur=u))
    R.seg(3 * u, d, rpgv(clip('rpg'), 360, w=900, cx=1075))
    R.cap(0, u, 'The most relaxing race\nyou will ever see', y=330, pop=False)
    R.cap(u, 2 * u, 'breathe in... boost', y=330, px=50, fg=WHITE, bg=DARK)
    R.cap(2 * u, 3 * u, 'breathe out... hard left', y=330, px=50, fg=WHITE, bg=DARK)
    R.cap(3 * u, 3 * u + T.b(4), 'steered with a phone', y=330, px=50, fg=WHITE, bg=DARK)
    R.tag(3 * u + T.b(4), d)
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 19 phone to controller, one tap
def r19():
    T = track('19')
    d = T.b(28)
    R = Reel('19_phone_to_controller_one_tap', d)
    tap, conn, go = .7, .7 + 1.5, .7 + 1.5 + 1.0

    def app(t):
        fr = desk().copy()
        if t < tap:
            src, land = 'connect/wifi_idle.png', False
        elif t < conn:
            src, land = f'connect/search_{min(89, int((t - tap) * 60)):03d}.png', False
        else:
            src, land = 'pad/ps_full__skin_classic__toast.png', True
        blit(fr, phone(src, 1030 if not land else 980, land), W / 2, 1000)
        k = out_e((t - tap + .3) / .25) * (1 - out_e((t - tap - .1) / .2))
        if k > .01 and t < conn:
            o = fr.copy()
            cv2.circle(o, (W // 2, int(1000 - 515 + .871 * 1030)), 40, (255, 255, 255), -1, cv2.LINE_AA)
            cv2.addWeighted(o, k * .9, fr, 1 - k * .9, 0, fr)
        return fr
    R.seg(0, go, app)
    R.seg(go, T.b(18), race(clip('lap'), 150, dur=5))

    def taps(f, t):
        n = 1 if t >= tap else 0
        k = out_e((t - tap) / .12) if n else 1
        blit(f, kit.text(f'{n} tap' + ('' if n == 1 else 's'), 120, (51, 201, 235) if n else WHITE), W / 2, 1640 if t < go else 520, .85 + .15 * k)
    R.o(0, go + T.b(3), taps)
    R.cap(0, go, 'Phone to controller.\nCount the taps.', y=330, pop=False)
    R.cap(go, T.b(18), 'PC app already open, same Wi-Fi', y=330, px=46, fg=WHITE, bg=DARK)
    rpg_end(R, T, 18, 23, 28, 'Steering wheel or gamepad')
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 20 wait for the last one
def r20():
    T = track('20')
    h = T.b(1)
    items = [('pad/ps_full__skin_classic.png', True, 'PlayStation style'), ('pad/xbox_full__skin_classic.png', True, 'Xbox style'),
             ('pad/racing__skin_red.png', True, 'Racing'), ('pad/mario_dpad__skin_golden.png', True, 'Classic'),
             ('remote/universal_full__skin_classic.png', False, 'Mouse and keyboard'), ('remote/tv_remote_full__skin_classic.png', False, 'TV remote'),
             ('remote/slide_controller__skin_classic.png', False, 'Slide clicker'), ('remote/media_remote_full__skin_classic.png', False, 'Media remote')]
    n = len(items)
    last = n * h
    d = last + T.b(14)
    R = Reel('20_wait_for_the_last_one', d)
    for i, (src, land, name) in enumerate(items):
        R.seg(i * h, (i + 1) * h, on_desk(phone(src, 980 if land else 1060, land), 1000 if land else 1050))
        R.cap(i * h, (i + 1) * h, name, y=1560 if not land else 1420, px=56, fg=WHITE, bg=DARK, pop=i > 0)
    R.seg(last, d, race(clip('lap'), 150, dur=6))
    R.cap(0, last + T.b(1), 'Wait for the last one', y=330, pop=False)
    R.cap(last, last + T.b(10), 'Steering wheel', y=420, px=56, fg=WHITE, bg=DARK)
    R.tag(last + T.b(10), d)
    return R, T.write(R.name, d, loop=True)


# ------------------------------------------------------------------ 21 Moonlight Sonata, the notes sweep across the pad
def r21():
    T = FileTrack('moon_short')
    m = T.meta
    d = m['end'] + 2.5
    R = Reel('21_moonlight_sonata_on_a_controller', d)
    L, cy = 1040, 900
    looks = [('ps_full', 'classic'), ('ps_full', 'aurora'), ('xbox_full', 'neon'), ('ps_full', 'golden'), ('xbox_full', 'ocean'), ('ps_full', 'metal'), ('xbox_full', 'red')]
    # a new look on every pair of crashing chords, the weave and the coda chords
    changes = sorted([a for a, b in m['tans']] + m['weave'][::4] + m['coda'][:4])
    SP = {}
    for p in ('ps_full', 'xbox_full'):
        S = spots_of(f'pad/{p}__skin_classic.png')
        SP[p] = sorted(S.values(), key=lambda v: v[0])
    notes = m['notes']
    hit = [a for a, b in m['tans']] + [b for a, b in m['tans']]

    def fn(t):
        i = sum(1 for c in changes if c <= t) % len(looks)
        p, sk = looks[i]
        last = max([c for c in changes if c <= t], default=-9)
        fr = desk('lap', 60, .3).copy()
        h = max([x for x in hit if x <= t], default=-9)
        punch = 1 + .05 * (1 - out_e((t - h) / .25)) if t - h < .25 else 1
        blit(fr, phone(f'pad/{p}__skin_{sk}.png', L), W / 2, cy, (.95 + .05 * out_e((t - last) / .12)) * punch)
        sp = SP[p]
        for (s, mi, hd) in notes:
            if s > t:
                break
            if t - s > .4:
                continue
            j = round((min(88, max(32, mi)) - 32) / 56 * (len(sp) - 1))
            x, y, r = sp[j]
            X0, Y0, sc = pt(L, W / 2, cy, x, y)
            press(fr, X0, Y0, r * sc, (235, 201, 51) if hd == 1 else (255, 255, 255), t - s)
        return fr
    R.seg(0, d, fn)
    R.cap(0, m['rises'][2][0], 'Moonlight Sonata,\nbut every note is a button', y=330, pop=False)
    R.cap(m['weave'][0], m['fermata'][0], 'low notes left, high notes right', y=330, px=48, fg=WHITE, bg=DARK)
    R.tag(m['end'] - .3, d)
    return R, T.write(R.name, d)


ALL = {'11': r11, '12': r12, '13': r13, '14': r14, '15': r15, '16': r16, '17': r17, '18': r18, '19': r19, '20': r20, '21': r21}

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    for k in (ALL if not a or a == ['all'] else a):
        R, wav = ALL[k]()
        if '--sheet' in sys.argv:
            ims = []
            for i in range(0, R.n, 30):
                ims.append(cv2.resize(R.frame(i), (180, 320), interpolation=cv2.INTER_AREA))
            while len(ims) % 11:
                ims.append(ims[0] * 0)
            cv2.imwrite(str(OUT / f'sheet_{k}.jpg'), np.vstack([np.hstack(ims[j:j + 11]) for j in range(0, len(ims), 11)]))
            print(k, f'{R.n / 60:.2f}s')
        else:
            R.render(wav)
