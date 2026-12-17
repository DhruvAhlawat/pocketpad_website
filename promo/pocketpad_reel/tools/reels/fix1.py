"""One-off edit pass over reels.py and kit.py (kept for the record)."""
import re
from pathlib import Path
D = Path(__file__).resolve().parent


def sub(name, pairs):
    p = D / name
    s = p.read_text(encoding='utf8')
    for a, b in pairs:
        assert a in s, (name, a[:80])
        s = s.replace(a, b)
    p.write_text(s, encoding='utf8', newline='\n')


sub('kit.py', [
    ("            if t0 - 1e-6 <= t < t1 - 1e-6:\n", "            if round(t0 * FPS) <= i < round(t1 * FPS):\n"),
    ("def tag(self, t0, t1, line='Free on Google Play', y=330):", "def tag(self, t0, t1, line='Free on Google Play', y=330, fg=(255, 255, 255)):"),
    ("nm, ln = text('PocketPad', 92, stroke=0), text(line, 48)", "nm, ln = text('PocketPad', 92, fg), text(line, 46, fg)"),
])
sub('reels.py', [
    ("R.seg(0, a, race(clip('lap'), 100, dur=a))          #", "R.seg(0, a, race(clip('lap'), 150, dur=a))          #"),
    ("    R.seg(0, a, race(clip('lap'), 100 - 0, dur=a, push=.05) if a < 3 else race(clip('lap3'), 140, cx=1215, dur=a, push=.05))\n    R.seg(a, d, race(clip('cold'), 278 - 0, dur=3))", "    R.seg(0, a, race(clip('lap3'), 140, cx=1215, dur=a, push=.05))\n    R.seg(a, d, race(clip('lap'), 158, dur=3))"),
    ("R.seg(2 * u, 3 * u, on_desk(phone('remote/universal_full__skin_classic.png', 980, False), 960))", "R.seg(2 * u, 3 * u, typing)"),
    ("def r05():\n", "def typing(t):\n    \"\"\"The mouse and keyboard layout, then the app's own typing sheet.\"\"\"\n    fr = desk().copy()\n    k = int((t - .75) / .09)\n    src = 'remote/universal_full__skin_classic.png' if t < .75 else f'type/text_{max(1, min(11, k + 1)):03d}.png'\n    blit(fr, phone(src, 1060, False), W / 2, 1000)\n    return fr\n\n\ndef r05():\n"),
    ("tv_remote_full__skin_classic.png', 980, False), 960", "tv_remote_full__skin_classic.png', 1060, False), 1000"),
    ("slide_controller__skin_classic.png', 980, False), 960", "slide_controller__skin_classic.png', 1060, False), 1000"),
    ("phone(f'pad/{p}__skin_classic.png', 990), 800", "phone(f'pad/{p}__skin_classic.png', 920), 790"),
    ("f'{i + 1}  {n}', y=1110", "f'{i + 1}. {n}', y=1090"),
    ("phone(f'pad/{p}__skin_{s}.png', 560), W / 2, 500 + i * 285 - 60 + 60,", "phone(f'pad/{p}__skin_{s}.png', 480), W / 2 + 30, 510 + i * 236,"),
    ("f'P{i + 1}', 60), 150, 500 + i * 285, 1,", "f'P{i + 1}', 60), 210, 510 + i * 236, 1,"),
    ("[(1, X, 1, 940), (2, B, 1, 900), (4, A, 2, 480), (8, V, 2, 470), (16, Y, 2, 340)]", "[(1, X, 1, 920), (2, B, 1, 740), (4, A, 2, 450), (8, V, 2, 400), (16, Y, 4, 222)]"),
    ("        pitch = min(440, 1010 / rows)\n        ln = min(long, int(pitch * 2.02))\n", "        pitch, xp = long * .52, long + 30\n"),
    ("                cx = W / 2 if cols == 1 else 300 + 480 * (i % 2)\n                cy = 960 +", "                cx = W / 2 + (i % cols - (cols - 1) / 2) * xp\n                cy = 850 +"),
    ("phone(g_src(i), ln)", "phone(g_src(i), long)"),
    ("phone(f'pad/ps_full__skin_{s}.png', 990), 610, [490, 810, 1130][i]", "phone(f'pad/ps_full__skin_{s}.png', 920), 620, [560, 860, 1160][i]"),
    ("[(0, 640), (640, 980), (980, 1920)]", "[(0, 710), (710, 1010), (1010, 1920)]"),
    ("str(i + 1), 110), 130, [490, 810, 1130][i])", "str(i + 1), 110), 150, [560, 860, 1160][i])"),
    ("phone(f'pad/ps_full__skin_{s}.png', 990), W / 2, 790", "phone(f'pad/ps_full__skin_{s}.png', 920), W / 2, 790"),
    ("f'{i + 1}  {n}', 88", "f'{i + 1}. {n}', 88"),
    ("R.tag(4 * u + T.b(3), d, y=315)", "R.tag(4 * u + T.b(3), d, y=330)"),
])
p = D / 'reels.py'
s = p.read_text(encoding='utf8')
s = re.sub(r"'(\d)  ", r"'\1. ", s)
# 06 rebuilt: result first, then the steps
a, b = s.index('def r06():'), s.index('# ------------------------------------------------------------------ 07')
s = s[:a] + '''def r06():
    T = track('06')
    u = T.b(4)
    drop, d = 4 * u, 6 * u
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
    R.seg(drop, d, race(clip('lap'), 100, dur=6))
    R.cap(0, u, 'Turn your phone into this.\\nStart to finish:', y=340)
    for i, n in enumerate(['1. Free Companion app on the PC', '2. Same Wi-Fi, tap Connect', '3. Connected']):
        R.cap((i + 1) * u, (i + 2) * u, n, y=340, px=54)
    R.cap(drop, drop + T.b(4), 'Play')
    R.tag(drop + T.b(4), d)
    return R, T.write(R.name, d, drop=drop)


''' + s[b:]
# 09 end tag through the shared one
a, b = s.index('    def endtag(f, t):'), s.index('    R.o(5 * u + T.b(2), d, endtag)')
s = s[:a] + "    R.tag(5 * u + T.b(2), d, 'Free on Google Play', fg=(18, 18, 20))" + s[b + len('    R.o(5 * u + T.b(2), d, endtag)'):]
p.write_text(s, encoding='utf8', newline='\n')
