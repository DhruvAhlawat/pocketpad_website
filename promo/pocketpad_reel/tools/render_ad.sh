#!/usr/bin/env bash
# Renders the "face buttons" ad (src/ad) into deliver/. Usage: tools/render_ad.sh [ad short]
# Soundtracks first (the picture's own frames drive them), then picture, then mux.
set -e
export PATH="$PWD/bin:$PATH" PYTHONIOENCODING=utf8
npx tsx scripts/export-ad.ts
for c in ad short; do python audio/ad_track.py $c; done
npx remotion bundle --out-dir out/bundle_ad > /dev/null 2>&1
for c in ${@:-ad short}; do
  for r in 9x16 16x9; do
    npx remotion render out/bundle_ad Ad-$r-$c out/ad_${r}_$c.mp4 --muted --crf=15 --concurrency=3 --log=error
    ffmpeg -v error -y -i out/ad_${r}_$c.mp4 -i public/audio/ad_$c.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart out/final_${c}_$r.mp4
    cp -f out/final_${c}_$r.mp4 deliver/pocketpad_${c}_$r.mp4 || cp out/final_${c}_$r.mp4 deliver/pocketpad_${c}_${r}_new.mp4
    echo "done $r $c"
  done
done
