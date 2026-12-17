"""The PocketPad reels. python tools/reels/reels.py <name ...|all>   (stills: add --sheet)"""
import sys
from kit import *
import kit

CFG = json.loads((ROOT / 'tools' / 'reels' / 'music.json').read_text())  # reel -> [take, first bar]


def track(name):
    k, bar = CFG[name]
    return Track(k, bar)


def race(c, f0, w=880, cx=1230, ys=200, yt=452, push=.03, dur=4.0):
    """A recording running from frame f0, framed for vertical, with a very slow push."""
    def fn(t):
        return view(c.at(f0 + t * 60), cx, w / (1 + push * min(1, t / dur)), ys, yt)
    return fn


def rpgv(c, f0, w=1010, cx=1085, ys=0, yt=452):
    return race(c, f0, w, cx, ys, yt)


def rpg_end(R, T, a, cap, b, line='Or a normal gamepad'):
    """The RPG (a camera turn, a jump, a roll) from beat a, captioned until beat `cap`, then the tag until beat b."""
    R.seg(T.b(a), T.b(b), rpgv(clip('rpg'), 340, w=900, cx=1075))
    R.cap(T.b(a), T.b(cap), line)
    R.tag(T.b(cap), T.b(b))


_bg = {}


def desk(name='lap', f=60, dim=.34):
    """A blurred, darkened frame of the real desk, behind app screens."""
    if (name, f) not in _bg:
        im = view(clip(name).at(f), 1180, 620, 260, 300)
        im = cv2.resize(cv2.GaussianBlur(cv2.resize(im, (270, 480)), (0, 0), 14), (W, H), interpolation=cv2.INTER_CUBIC)
        _bg[name, f] = (im * dim + 14).clip(0, 255).astype(np.uint8)
    return _bg[name, f]


def on_desk(spr, y=850, name='lap', f=60):
    def fn(t):
        fr = desk(name, f).copy()
        k = out_e(t / .16)
        blit(fr, spr, W / 2, y, (.94 + .06 * k) * (1 + .012 * min(1, t / 3)))
        return fr
    return fn


# ------------------------------------------------------------------ 01 POV (and two other hooks)
def r01(hook='POV: your phone is the steering wheel', name='01_pov_steering_wheel'):
    T = track('01')
    d = T.b(32)
    R = Reel(name, d)
    a, b, c = T.b(12), T.b(16), T.b(22)
    R.seg(0, a, race(clip('lap'), 150, dur=a))          # into the gate, hard left
    R.seg(a, b, race(clip('lap3'), 224, cx=1215, dur=3))  # a long light right
    R.seg(b, c, race(clip('lap2'), 284, dur=4))         # boost: left, right, left
    R.cap(0, T.b(8), hook)
    R.cap(a, b, 'tilt a little')
    R.cap(b, c, 'tilt a lot')
    rpg_end(R, T, 22, 27, 32, 'or use it as a gamepad')
    return R, T.write(R.name, d)


def r01a():
    return r01('No steering wheel?\nUse your phone', '01_hook_no_wheel')


def r01b():
    return r01('Racing games\nwithout a controller', '01_hook_without_controller')


# ------------------------------------------------------------------ 02 guess the controller
def r02():
    T = track('02')
    drop, d = T.b(16), T.b(32)
    R = Reel('02_guess_the_controller', d)
    c = clip('rpg')

    def fn(t):
        im = c.at(20 + t * 60)
        k = inout((t - drop + .05) / .6)
        w, yt = 1190 + (1000 - 1190) * k, 690 + (452 - 690) * k
        if k < .02:
            im = im.copy()
            im[696:] = 0
            return view(im, 1075, w, 0, yt)
        fr = view(im, 1075 + 20 * k, w, 0, yt)
        return fr
    end = T.b(24)
    R.seg(0, end, fn)
    R.seg(end, d, race(clip('lap'), 110, dur=4))
    R.cap(0, drop, 'What am I playing this with?', y=320)
    for i, o in enumerate(['1. a gamepad', '2. mouse and keyboard', '3. something else']):
        R.cap(0 if i == 0 else T.b(2 * i), drop, o, y=440 + i * 92, px=50, fg=(255, 255, 255), bg=(28, 28, 32))
    R.cap(drop + .25, end, 'My phone')
    R.cap(end, T.b(28), 'It steers too')
    R.tag(T.b(28), d)
    return R, T.write(R.name, d, drop=drop)


# ------------------------------------------------------------------ 03 tilt meter
def r03():
    T = track('03')
    d = T.b(30)
    R = Reel('03_how_far_do_you_tilt', d)
    c, deg = clip('lap'), TILT['lap']['deg']
    f0 = 60
    R.seg(0, T.b(20), race(c, f0, yt=560, push=0))

    def gauge(f, t):
        v = deg[min(len(deg) - 1, int(f0 + t * 60))]
        cx, cy, r = W // 2, 640, 190
        cv2.ellipse(f, (cx, cy), (r, r), 0, 180 + 20, 360 - 20, (70, 70, 74), 14, cv2.LINE_AA)
        a = 270 + max(-70, min(70, v * 1.75))
        cv2.ellipse(f, (cx, cy), (r, r), 0, min(270, a), max(270, a), (255, 255, 255), 14, cv2.LINE_AA)
        p = np.radians(a)
        cv2.circle(f, (int(cx + r * np.cos(p)), int(cy + r * np.sin(p))), 17, (51, 201, 235), -1, cv2.LINE_AA)
        n = abs(round(v))
        blit(f, kit.text(f'{n}°', 112), cx + 8, cy - 78)
    R.o(0, T.b(20), gauge)
    R.cap(0, T.b(20), 'How far do I have to tilt?', y=316)
    rpg_end(R, T, 20, 25, 30, 'Or use it as a normal gamepad')
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 04 loop
def r04():
    T = track('04')
    d = T.b(32)
    R = Reel('04_wait_for_the_hard_turn', d)
    a = T.b(16)
    R.seg(0, a, race(clip('lap3'), 140, cx=1215, dur=a, push=.05))
    R.seg(a, T.b(22), race(clip('lap'), 158, dur=3))
    R.cap(0, a + T.b(5), 'Wait for the hard turn', pop=False)
    rpg_end(R, T, 22, 27, 32, 'It is a normal gamepad too')
    return R, T.write(R.name, d, loop=True)


# ------------------------------------------------------------------ 05 five things
def typing(t):
    """The mouse and keyboard layout, then the app's own typing sheet."""
    fr = desk().copy()
    k = int((t - .75) / .09)
    src = 'remote/universal_full__skin_classic.png' if t < .75 else f'type/text_{max(1, min(11, k + 1)):03d}.png'
    blit(fr, phone(src, 1060, False), W / 2, 1000)
    return fr


def r05():
    T = track('05')
    u = T.b(4)
    d = 5 * u + T.b(4)
    R = Reel('05_five_things_your_phone_can_be', d)
    R.seg(0, u, rpgv(clip('rpg'), 330))
    R.seg(u, 2 * u, race(clip('lap2'), 284))
    R.seg(2 * u, 3 * u, typing)
    R.seg(3 * u, 4 * u, on_desk(phone('remote/tv_remote_full__skin_classic.png', 1060, False), 1000))
    R.seg(4 * u, 5 * u, on_desk(phone('remote/slide_controller__skin_classic.png', 1060, False), 1000))
    R.seg(5 * u, d, race(clip('lap'), 530))
    R.cap(0, 5 * u, '5 things your phone can be', y=312, px=52, pop=False)
    for i, n in enumerate(['1. A gamepad', '2. A steering wheel', '3. A mouse and keyboard', '4. A TV remote', '5. A slide clicker']):
        R.cap(i * u, (i + 1) * u, n, y=404, px=52, fg=(255, 255, 255), bg=(28, 28, 32), pop=i > 0)
    R.tag(5 * u, d)
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 06 setup
def r06():
    T = track('06')
    u = T.b(4)
    drop, d = 4 * u, 6 * u + T.b(3)
    R = Reel('06_setup_start_to_finish', d)
    idle = phone('connect/wifi_idle.png', 1030, False)
    comp = cv2.imread(str(APP / 'companion/dashboard_4.png'))[0:524, 30:1262]
    comp = cv2.resize(comp, (940, round(940 * comp.shape[0] / comp.shape[1])), interpolation=cv2.INTER_AREA)

    def companion(t):
        fr = desk().copy()
        y0 = 620
        fr[y0:y0 + comp.shape[0], 70:70 + 940] = comp
        cv2.rectangle(fr, (68, y0 - 2), (70 + 941, y0 + comp.shape[0] + 1), (96, 100, 92), 3)
        return fr

    def connect(t):
        fr = desk().copy()
        tap = u * .5
        if t < tap:
            blit(fr, idle, W / 2, 1000)
        else:
            blit(fr, phone(f'connect/search_{min(89, int((t - tap) * 60)):03d}.png', 1030, False), W / 2, 1000)
        k = out_e((t - tap + .35) / .3) * (1 - out_e((t - tap - .12) / .2))
        if k > .01:
            o = fr.copy()
            cv2.circle(o, (W // 2, int(1000 - 515 + .871 * 1030)), int(40 - 6 * (t > tap - .05)), (255, 255, 255), -1, cv2.LINE_AA)
            cv2.addWeighted(o, k * .9, fr, 1 - k * .9, 0, fr)
        return fr
    R.seg(0, u, race(clip('lap3'), 190, cx=1215))
    R.seg(u, 2 * u, companion)
    R.seg(2 * u, 3 * u, connect)
    R.seg(3 * u, drop, on_desk(phone('pad/ps_full__skin_classic__toast.png', 920), 800))
    R.seg(drop, drop + T.b(4), race(clip('lap'), 100, dur=6))
    R.cap(0, u, 'Turn your phone into this.\nStart to finish:', y=340)
    for i, n in enumerate(['1. Free Companion app on the PC', '2. Same Wi-Fi, tap Connect', '3. Connected']):
        R.cap((i + 1) * u, (i + 2) * u, n, y=340, px=54)
    R.cap(drop, drop + T.b(4), 'Tilt to steer')
    rpg_end(R, T, 20, 24, 27, 'Or a normal gamepad')
    return R, T.write(R.name, d, drop=drop)


# ------------------------------------------------------------------ 07 pick a layout
def r07():
    T = track('07')
    u = T.b(6)
    d = 4 * u + T.b(8)
    R = Reel('07_pick_your_layout', d)
    L = [('racing', 'Racing'), ('mario_dpad', 'Classic'), ('ps_full', 'PlayStation style'), ('xbox_full', 'Xbox style')]
    for i, (p, n) in enumerate(L):
        R.seg(i * u, (i + 1) * u, on_desk(phone(f'pad/{p}__skin_classic.png', 920), 790, 'lap', 60 + 60 * i))
        R.cap(i * u, (i + 1) * u, f'{i + 1}. {n}', y=1090, px=60, fg=(255, 255, 255), bg=(28, 28, 32), pop=i > 0)

    def all4(t):
        fr = desk().copy()
        for i, (p, n) in enumerate(L):
            blit(fr, phone(f'pad/{p}__skin_classic.png', 470), 285 + 510 * (i % 2), 730 + 330 * (i // 2), out_e(t / .15) * .06 + .94)
            blit(fr, kit.text(str(i + 1), 64), 285 + 510 * (i % 2), 885 + 330 * (i // 2))
        return fr
    R.seg(4 * u, d, all4)
    R.cap(0, 4 * u, 'Which layout are you picking?', y=330, pop=False)
    R.cap(4 * u, 4 * u + T.b(4), 'Comment your number')
    R.tag(4 * u + T.b(4), d)
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 08 four friends
def r08():
    T = track('08')
    drop = T.b(12)
    d = T.b(34)
    R = Reel('08_four_friends_one_controller', d)
    R.seg(0, drop, race(clip('lap3'), 60, cx=1215, dur=6))
    P4 = [('ps_full', 'classic'), ('racing', 'red'), ('mario_dpad', 'golden'), ('xbox_full', 'aurora')]
    end = T.b(22)

    def four(t):
        fr = desk().copy()
        for i, (p, s) in enumerate(P4):
            q = t - i * T.b(1)
            if q >= 0:
                blit(fr, phone(f'pad/{p}__skin_{s}.png', 480), W / 2 + 30, 510 + i * 236, .9 + .1 * out_e(q / .14))
                blit(fr, kit.text(f'P{i + 1}', 60), 210, 510 + i * 236, 1, out_e(q / .14))
        return fr
    R.seg(drop, end, four)
    R.seg(end, T.b(26), race(clip('lap2'), 284, dur=4))
    R.cap(end, T.b(26), 'Tilt to steer')
    R.cap(0, drop, 'When 4 friends come over\nand you own 1 controller', y=340)
    R.cap(drop, end, 'Everyone has a phone', y=290)
    rpg_end(R, T, 26, 30, 34, 'Or a normal gamepad')
    return R, T.write(R.name, d, drop=drop)


# ------------------------------------------------------------------ 09 sixteen (flashy)
PROF = ['ps_full', 'racing', 'mario_dpad', 'xbox_full']
SK = ['classic', 'golden', 'aurora', 'red', 'metal', 'ocean', 'neon_grid', 'classic']


def g_src(i):
    return f'pad/{PROF[(i + i // 4) % 4]}__skin_{SK[(i * 3 + i // 4) % 8]}.png'


def r09():
    T = track('09')
    u = T.b(4)
    stages = [(1, X, 1, 920), (2, B, 1, 740), (4, A, 2, 450), (8, V, 2, 366), (16, Y, 4, 222)]
    d = 5 * u + T.b(8)
    R = Reel('09_how_many_phones', d)

    def stage(n, col, cols, long):
        rows = math.ceil(n / cols)
        pitch, xp = long * .52, long + 30

        def fn(t):
            fr = solid(col)
            for i in range(n):
                q = t - (i / n) * T.b(2)
                if q < 0:
                    continue
                cx = W / 2 + (i % cols - (cols - 1) / 2) * xp
                cy = 850 + ((i // cols) - (rows - 1) / 2) * pitch
                blit(fr, phone(g_src(i), long), cx, cy, .86 + .14 * out_e(q / .12))
            return fr
        return fn
    for i, (n, col, cols, long) in enumerate(stages):
        t1 = (i + 1) * u if i < 4 else d
        R.seg(i * u, t1, stage(n, col, cols, long))
        fg = (18, 18, 20) if col in (Y, A) else (255, 255, 255)

        def cnt(f, t, n=n, fg=fg):
            blit(f, kit.text(str(n), 130, fg), W / 2, 408)
        R.o(i * u, t1 if i < 4 else 5 * u + T.b(2), cnt)
    R.cap(0, 5 * u + T.b(2), 'How many phones fit on one PC?', y=306, px=52, pop=False)

    R.tag(5 * u + T.b(2), d, fg=(18, 18, 20))
    return R, T.write(R.name, d)


# ------------------------------------------------------------------ 10 which skin (flashy)
def r10():
    T = track('10')
    u = T.b(6)
    d = 5 * u
    R = Reel('10_which_skin_wins', d)
    S = [('aurora', 'Aurora', V), ('golden', 'Golden Trim', (18, 18, 20)), ('classic', 'Classic', X)]

    def three(hi, dy=0):
        def fn(t):
            fr = np.empty((H, W, 3), np.uint8)
            for i, (s, n, c) in enumerate(S):
                y0, y1 = [(0, 710 + dy), (710 + dy, 1010 + dy), (1010 + dy, 1920)][i]
                fr[y0:y1] = c[::-1]
            for i, (s, n, c) in enumerate(S):
                big = i == hi
                k = .62 * (1 + (.12 * out_e(t / .15) if big else 0))
                blit(fr, phone(f'pad/ps_full__skin_{s}.png', 920), 620, [560, 860, 1160][i] + dy, k * (1 if hi is None or big else .96))
                blit(fr, kit.text(str(i + 1), 110), 150, [560, 860, 1160][i] + dy)
            return fr
        return fn

    def one(i):
        s, n, c = S[i]

        def fn(t):
            fr = solid(c)
            blit(fr, phone(f'pad/ps_full__skin_{s}.png', 920), W / 2, 790, .92 + .08 * out_e(t / .16))
            blit(fr, kit.text(f'{i + 1}. {n}', 88, (235, 201, 51) if i == 1 else (255, 255, 255)), W / 2, 1120)
            return fr
        return fn
    R.seg(0, u, three(None))
    for i in range(3):
        R.seg((i + 1) * u, (i + 2) * u, one(i))
    R.seg(4 * u, d, three(None, 170))
    R.cap(0, 4 * u, 'Which skin wins?', y=300, pop=False)
    R.cap(4 * u, 4 * u + T.b(3), 'Comment 1, 2 or 3', y=300)
    R.tag(4 * u + T.b(3), d, y=330)
    return R, T.write(R.name, d)


ALL = {'01': r01, '01a': r01a, '01b': r01b, '02': r02, '03': r03, '04': r04, '05': r05, '06': r06, '07': r07, '08': r08, '09': r09, '10': r10}

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    for k in (ALL if not a or a == ['all'] else a):
        R, wav = ALL[k]()
        if '--sheet' in sys.argv:
            ims = []
            for i in range(0, R.n, 30):
                f = cv2.resize(R.frame(i), (180, 320), interpolation=cv2.INTER_AREA)
                cv2.line(f, (0, round(320 * .14)), (8, round(320 * .14)), (0, 255, 255), 1)
                cv2.line(f, (0, 208), (8, 208), (0, 255, 255), 1)
                ims.append(f)
            while len(ims) % 11:
                ims.append(ims[0] * 0)
            cv2.imwrite(str(OUT / f'sheet_{k}.jpg'), np.vstack([np.hstack(ims[j:j + 11]) for j in range(0, len(ims), 11)]))
            print(k, f'{R.n / 60:.2f}s')
        else:
            R.render(wav)
