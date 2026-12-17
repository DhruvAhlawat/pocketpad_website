"""Advance widths (em) and cap height of Archivo at the two cuts the ad uses -> src/ad/metrics.json."""
import json, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
HERE = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(HERE, '..', 'src', 'brand', 'fonts', 'archivo_flex', 'archivo-latin-wdth-normal.woff2')
out = {}
for name, w, g in [('poster', 62, 900), ('text', 100, 700), ('black', 100, 900)]:
    f = TTFont(src); f.flavor = None
    ax = {a.axisTag: (a.minValue, a.maxValue) for a in f['fvar'].axes}
    i = instantiateVariableFont(f, {'wdth': w, 'wght': g}); u = i['head'].unitsPerEm; c = i.getBestCmap(); h = i['hmtx']
    out[name] = {'cap': i['OS/2'].sCapHeight / u, 'asc': i['hhea'].ascent / u, 'desc': -i['hhea'].descent / u, 'adv': {chr(k): round(h[v][0] / u, 4) for k, v in c.items() if 32 <= k < 127}}
print(ax, {k: (v['cap'], v['asc'], v['desc'], v['adv']['O']) for k, v in out.items()})
json.dump(out, open(os.path.join(HERE, '..', 'src', 'ad', 'metrics.json'), 'w'))
