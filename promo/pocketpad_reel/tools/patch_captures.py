"""Patch the two strings the Flutter widget test cannot draw in the portrait session top bar.

The session menu button's label style has no font family, so flutter_test draws it in its box
font (a solid bar); on a phone it falls back to Roboto. The host chip is a marquee captured
mid-scroll. This redraws both exactly as the phone shows them: "Menu/Layouts" in Roboto Bold
14 sp beside the button's own icon, and the host name at rest. Run after the capture test:

    python tools/patch_captures.py public/app/remote/*.png
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FONT = Path(__file__).resolve().parent.parent / 'src/brand/fonts/roboto/roboto-bold.ttf'
HOST = 'GAMING-PC'

def patch(path: Path):
    im = Image.open(path).convert('RGB')
    px = im.load()
    bar = px[10, 63]          # top bar background
    pill = px[60, 63]         # menu button fill
    ink = px[300, 63]         # label colour (the box font paints it solid)
    chip = px[1100, 63]       # host chip fill
    host_ink = (214, 216, 222)
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(str(FONT), 42)
    # 1. the menu button: clear the old pill, draw it at its intrinsic width
    icon = im.crop((60, 34, 132, 92))
    d.rectangle((20, 8, 706, 118), fill=bar)
    label = 'Menu/Layouts'
    tw = d.textlength(label, font=f)
    x0, y0, y1 = 30, 14, 110
    x1 = int(x0 + 40 + 72 + 16 + tw + 44)
    d.rounded_rectangle((x0, y0, x1, y1), radius=24, fill=pill)
    im.paste(icon, (x0 + 30, 34))
    d.text((x0 + 40 + 72 + 16, 62), label, font=f, fill=ink, anchor='lm')
    # 2. the host chip: the name at rest, after the Wi-Fi glyph
    d.rectangle((815, 28, 1192, 98), fill=chip)
    d.text((822, 63), HOST, font=ImageFont.truetype(str(FONT), 40), fill=host_ink, anchor='lm')
    im.save(path)

for a in sys.argv[1:]:
    patch(Path(a))
    print('patched', a)
