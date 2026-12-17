"""Building blocks for the PocketPad reels: 1080x1920, 60 fps, real footage and app captures, native captions."""
import json, math, subprocess, sys
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'out' / 'reels'
APP = ROOT / 'public' / 'app'
FOOT = ROOT / 'public' / 'footage'
DELIVER = ROOT / 'deliver' / 'reels'
sys.path.insert(0, str(ROOT / 'scripts' / 'audio'))
import master as M  # noqa: E402

W, H, FPS, SR = 1080, 1920, 60, 48000
INK = (18, 18, 20)  # RGB
Y, X, B, A = (235, 201, 51), (39, 113, 237), (213, 54, 51), (63, 169, 69)
V = (111, 69, 221)
TILT = json.loads((OUT / 'tilt.json').read_text()) if (OUT / 'tilt.json').exists() else {}


def font_file():
    f = OUT / 'archivo_800.ttf'
    if not f.exists():
        from fontTools.ttLib import TTFont
        from fontTools.varLib.instancer import instantiateVariableFont
        t = TTFont(ROOT / 'src/brand/fonts/archivo_flex/archivo-latin-wdth-normal.woff2')
        t.flavor = None
        instantiateVariableFont(t, {'wdth': 100, 'wght': 800}).save(f)
    return str(f)


@lru_cache(None)
def font(px):
    return ImageFont.truetype(font_file(), px)


def rgba(im):
    """PIL RGBA -> premultiplied BGR float + alpha."""
    a = np.asarray(im).astype(np.float32)
    al = a[..., 3:] / 255
    return a[..., 2::-1] * al, al


def blit(f, spr, cx, cy, s=1.0, o=1.0):
    """Blend a sprite (bgr premultiplied, alpha) centred at (cx, cy)."""
    c, al = spr
    if s != 1.0:
        c = cv2.resize(c, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR)
        al = cv2.resize(al, (c.shape[1], c.shape[0]))[..., None]
    h, w = c.shape[:2]
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    a, b, cc, d = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if a >= cc or b >= d:
        return
    sl = (slice(b - y0, d - y0), slice(a - x0, cc - x0))
    reg = f[b:d, a:cc].astype(np.float32)
    f[b:d, a:cc] = np.clip(reg * (1 - al[sl] * o) + c[sl] * o, 0, 255).astype(np.uint8)


@lru_cache(None)
def pill(text, px=58, fg=(0, 0, 0), bg=(255, 255, 255), maxw=940):
    """Native caption: bold lines, each on its own rounded box (fused when they touch)."""
    fnt = font(px)
    lines = []
    for para in text.split('\n'):
        cur = ''
        for w in para.split():
            t = (cur + ' ' + w).strip()
            if fnt.getlength(t) > maxw - px and cur:
                lines.append(cur)
                cur = w
            else:
                cur = t
        lines.append(cur)
    lh, padx, pady = int(px * 1.36), int(px * .46), int(px * .2)
    ws = [int(fnt.getlength(l)) + 2 * padx for l in lines]
    im = Image.new('RGBA', (max(ws) + 4, lh * len(lines) + 2 * pady), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        x0 = (im.width - ws[i]) // 2
        d.rounded_rectangle([x0, i * lh, x0 + ws[i], (i + 1) * lh + pady], int(px * .26), fill=bg + (255,))
    for i, l in enumerate(lines):
        d.text((im.width / 2, i * lh + lh / 2 + pady / 2), l, font=fnt, fill=fg + (255,), anchor='mm')
    return rgba(im)


@lru_cache(None)
def text(t, px, fg=(255, 255, 255), stroke=0):
    fnt = font(px)
    w = int(fnt.getlength(t)) + 24 + 2 * stroke
    im = Image.new('RGBA', (w, int(px * 1.3) + 2 * stroke), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((w / 2, im.height / 2), t, font=fnt, fill=fg + (255,), anchor='mm', stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
    return rgba(im)


@lru_cache(None)
def phone(src, long, land=True):
    """A phone with the app's real capture on it."""
    im = Image.open(APP / src).convert('RGB')
    sw, sh = (long, round(long * 1236 / 2745)) if land else (round(long * 1236 / 2745), long)
    im = im.resize((sw, sh), Image.LANCZOS)
    short = min(sw, sh)
    bz, r = max(4, round(short * .035)), round(short * .12)
    out = Image.new('RGBA', (sw + 2 * bz + 4, sh + 2 * bz + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    d.rounded_rectangle([0, 0, out.width - 1, out.height - 1], r + bz, fill=(92, 97, 106, 255))
    d.rounded_rectangle([2, 2, out.width - 3, out.height - 3], r + bz - 1, fill=(6, 6, 8, 255))
    m = Image.new('L', (sw * 2, sh * 2), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, sw * 2 - 1, sh * 2 - 1], r * 2, fill=255)
    out.paste(im, (bz + 2, bz + 2), m.resize((sw, sh), Image.LANCZOS))
    return rgba(out)


@lru_cache(None)
def picture(path, w, r=0):
    im = Image.open(path).convert('RGB')
    im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).convert('RGBA')
    if r:
        m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
        im.putalpha(m)
    return rgba(im)


@lru_cache(None)
def badges(w):
    """The two store badges side by side (public/brand/store_badges.png, made by the StoreBadges still)."""
    im = Image.open(ROOT / 'public/brand/store_badges.png').convert('RGBA')
    return rgba(im.resize((w, round(w * im.height / im.width)), Image.LANCZOS))


def solid(rgb):
    f = np.empty((H, W, 3), np.uint8)
    f[:] = rgb[::-1]
    return f


class Clip:
    def __init__(self, path):
        self.c = cv2.VideoCapture(str(path))
        self.n = int(self.c.get(7))
        self.i, self.last = -1, None

    def at(self, k):
        k = max(0, min(self.n - 1, int(k)))
        if k < self.i or k > self.i + 40:
            self.c.set(cv2.CAP_PROP_POS_FRAMES, k)
            self.i = k - 1
        while self.i < k:
            ok, im = self.c.read()
            if not ok:
                break
            self.last, self.i = im, self.i + 1
        return self.last


def clip(name):
    p = OUT / 'clips' / (name + '.mp4')
    return Clip(p if p.exists() else FOOT / (name + '.mp4'))


FEATHER = np.ones((1080, 1920, 1), np.float32)
FEATHER[:40] = np.linspace(0, 1, 40)[:, None, None]
FEATHER[-70:] = np.linspace(1, 0, 70)[:, None, None]


def view(im, cx, w, ys, yt):
    """Vertical framing of a recording: `w` source px across the frame, centred on cx; source row ys sits on frame row yt."""
    k = W / w
    m = np.float32([[k, 0, W / 2 - cx * k], [0, k, yt - ys * k]])
    src = (im * FEATHER).astype(np.uint8)
    return cv2.warpAffine(src, m, (W, H), flags=cv2.INTER_CUBIC, borderValue=(0, 0, 0))


def out_e(t):
    return 1 - (1 - min(1, max(0, t))) ** 4


def inout(t):
    t = min(1, max(0, t))
    return t * t * t * (t * (6 * t - 15) + 10)


class Reel:
    def __init__(self, name, dur):
        self.name, self.n = name, round(dur * FPS)
        self.segs, self.over, self.cuts = [], [], []

    def seg(self, t0, t1, fn):
        """fn(t since t0) -> frame"""
        a, b = round(t0 * FPS), round(t1 * FPS)
        self.segs.append((a, b, fn))
        if a:
            self.cuts.append(a / FPS)

    def cap(self, t0, t1, txt, y=330, px=58, fg=(0, 0, 0), bg=(255, 255, 255), x=W / 2, pop=True):
        """Caption; y is its centre. Snaps in with a tiny settle (none on frame 0)."""
        spr = pill(txt, px, fg, bg)
        y = max(y, 272 + spr[0].shape[0] / 2)  # inside Instagram's top safe zone

        def fn(f, t):
            s = 1 + (.06 * (1 - out_e((t - t0) / .12)) if pop and t0 > 0 else 0)
            blit(f, spr, x, y, s)
        self.over.append((t0, t1, fn))

    def tag(self, t0, t1, line=None, y=330, fg=(255, 255, 255)):
        """End tag: the icon and the name, then the Google Play and App Store badges, over the running picture."""
        ic = picture(ROOT / 'public/brand/icon.png', 168, 38)
        nm = text('PocketPad', 92, fg)
        bd = badges(720)

        def fn(f, t):
            k = out_e((t - t0) / .2)
            kb = out_e((t - t0 - .12) / .2)
            w = ic[0].shape[1] + 24 + nm[0].shape[1]
            yy = y + (1 - k) * 18
            blit(f, ic, W / 2 - w / 2 + 84, yy, 1, k)
            blit(f, nm, W / 2 + w / 2 - nm[0].shape[1] / 2, yy, 1, k)
            blit(f, bd, W / 2, y + 84 + 40 + bd[0].shape[0] / 2 + (1 - kb) * 18, 1, kb)
        self.over.append((t0, t1, fn))

    def o(self, t0, t1, fn):
        self.over.append((t0, t1, fn))

    def frame(self, i):
        t = i / FPS
        for a, b, fn in self.segs:
            if a <= i < b:
                f = fn((i - a) / FPS)
                break
        else:
            f = solid((0, 0, 0))
        f = np.ascontiguousarray(f)
        if not f.flags.writeable:
            f = f.copy()
        for t0, t1, fn in self.over:
            if round(t0 * FPS) <= i < round(t1 * FPS):
                fn(f, t)
        return f

    def render(self, wav):
        out = OUT / 'video'
        out.mkdir(parents=True, exist_ok=True)
        sil = out / (self.name + '.mp4')
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                              '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-threads', '6', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', str(sil)], stdin=subprocess.PIPE)
        for i in range(self.n):
            f = self.frame(i)
            if i == 0:
                (DELIVER / 'covers').mkdir(parents=True, exist_ok=True)
                cv2.imwrite(str(DELIVER / 'covers' / (self.name + '.jpg')), f, [1, 92])
            p.stdin.write(f.tobytes())
        p.stdin.close()
        p.wait()
        (DELIVER / 'no_music').mkdir(parents=True, exist_ok=True)
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(sil), '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-t', f'{self.n / FPS:.4f}', '-movflags', '+faststart', str(DELIVER / (self.name + '.mp4'))])
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(sil), '-c', 'copy', '-movflags', '+faststart', str(DELIVER / 'no_music' / (self.name + '.mp4'))])
        print(self.name, f'{self.n / FPS:.2f}s', 'cuts', [round(c, 3) for c in self.cuts], flush=True)


class Track:
    """A music take on its measured beat grid. Reel time 0 is the downbeat of `bar`."""

    def __init__(self, key, bar=0):
        a = json.loads((OUT / 'beats.json').read_text())[key]
        self.beat, self.file = a['beat'], a['file']
        self.t0 = a['bars'][bar][0]

    def b(self, n):
        return n * self.beat

    def write(self, name, dur, loop=False, drop=None, tease=None):
        """Cuts the music. drop: reel time the full music lands; before it the track is filtered (from `tease`), with a half-beat hole."""
        sr, x = wavfile.read(self.file)
        x = x.astype(np.float64) / (32768 if x.dtype == np.int16 else 2147483648 if x.dtype == np.int32 else 1)
        if x.ndim == 1:
            x = np.stack([x, x], 1)
        if sr != SR:
            x = signal.resample_poly(x, SR, sr)
        a = int(self.t0 * SR)
        y = x[a:a + int(dur * SR)].copy()
        if len(y) < int(dur * SR):
            raise SystemExit(f'{name}: track too short')
        if drop:
            d = int(drop * SR)
            lo = signal.sosfilt(signal.butter(4, 420, 'low', fs=SR, output='sos'), y[:d], axis=0) * 1.1
            y[:d] = lo
            h = int(self.beat * .5 * SR)
            y[d - h:d] *= np.linspace(1, 0, h)[:, None] ** 3
        m, _ = M.finish(y, -14.0, 0.77, drive=0, air=0, comp=False, end_fade=.02 if loop else .7, tail_zero=0)
        wav = OUT / 'video' / (name + '.wav')
        wav.parent.mkdir(parents=True, exist_ok=True)
        wavfile.write(wav, SR, (np.clip(m, -1, 1) * 32767).astype(np.int16))
        print(name, 'LUFS', M.measure(m)['lufs'], flush=True)
        return wav
