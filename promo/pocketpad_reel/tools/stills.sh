#!/usr/bin/env bash
# Stills of the ad: tools/stills.sh <out folder> <frame> [frame ...]   (composition Ad-*-ad, both aspects)
# Builds a contact sheet per aspect in the folder.
set -e
export TEMP='D:\pocketpad_reel_render\tmp' TMP='D:\pocketpad_reel_render\tmp'
out=$1; shift
mkdir -p "$out"
npx remotion bundle --out-dir "$out/bundle" > /dev/null 2>&1
for f in "$@"; do
  n=$(printf %04d "$f")
  npx remotion still "$out/bundle" Ad-16x9-ad "$out/w$n.jpg" --frame="$f" --image-format=jpeg --scale=0.5 --log=error &
  npx remotion still "$out/bundle" Ad-9x16-ad "$out/t$n.jpg" --frame="$f" --image-format=jpeg --scale=0.5 --log=error &
  wait
done
python - "$out" "$@" <<'PY'
import sys, math
from PIL import Image
out, fr = sys.argv[1], [int(x) for x in sys.argv[2:]]
for k, (w, h, c) in {'w': (480, 270, 4), 't': (250, 444, 7)}.items():
    S = Image.new('RGB', (c * w, math.ceil(len(fr) / c) * h), (60, 60, 60))
    for i, f in enumerate(fr):
        S.paste(Image.open(f'{out}/{k}{f:04d}.jpg').resize((w, h)), (i % c * w, i // c * h))
    S.save(f'{out}/sheet_{k}.jpg', quality=88)
PY
