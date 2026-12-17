"""Checks the delivered reels: format, loudness, silent copies, cover, cut points against beats, contact sheets."""
import json, re, subprocess
from pathlib import Path
import cv2
import numpy as np

R = Path(__file__).resolve().parents[2]
D = R / 'deliver' / 'reels'
O = R / 'out' / 'reels'


def probe(f):
    return subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout.split()


def lufs(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(f), '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1], re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1]


beats = json.loads((O / 'beats.json').read_text())
cfg = json.loads((R / 'tools/reels/music.json').read_text())
log = (O / 'r1.log').read_text() + (O / 'r2.log').read_text()
sheets = []
for f in sorted(D.glob('*.mp4')):
    k = f.name[:2]
    bt = beats[cfg[k][0]]['beat']
    m = re.search(re.escape(f.stem) + r' [\d.]+s cuts \[(.*?)\]', log)
    cuts = [float(x) for x in m.group(1).split(',') if x.strip()] if m else []
    err = max([abs(c / bt - round(c / bt)) * bt * 1000 for c in cuts] or [0])
    nm = probe(D / 'no_music' / f.name)
    print(f.stem, probe(f), 'LUFS/peak', lufs(f), 'cuts', len(cuts), 'max off beat ms %.1f' % err, 'silent copy streams', len(nm), 'cover', (D / 'covers' / (f.stem + '.jpg')).exists())
    c = cv2.VideoCapture(str(f))
    n = int(c.get(7))
    ims = []
    for i in list(range(0, n, 60)) + [n - 1]:
        c.set(1, i)
        ok, im = c.read()
        ims.append(cv2.resize(im, (126, 224), interpolation=cv2.INTER_AREA))
    while len(ims) < 18:
        ims.append(ims[0] * 0)
    sheets.append(np.hstack(ims[:18]))
cv2.imwrite(str(O / 'final.jpg'), np.vstack(sheets))
