#!/usr/bin/env bash
# Renders versions from src/cuts.ts into deliver/. Usage: tools/render_all.sh [version ...]
# Run from the project root. Soundtracks first (one per audio id), then picture, then mux.
set -e
export PATH="$PWD/bin:$PATH" PYTHONIOENCODING=utf8
for a in full full_race full_rpg drop quick; do
  npx tsx scripts/export-cut.ts $a
  python scripts/audio/score.py --cues out/cues_$a.json --score audio/score_$a.json --out public/audio/$a.wav --stems out/stems_$a --json out/score_$a.json --quiet | grep -E "PASS|FAIL" || true
done
npx remotion bundle --out-dir out/bundle_final > /dev/null 2>&1
declare -A AUDIO=([friends]=full [need]=full [battery]=full [race]=full_race [rpg]=full_rpg [drop]=drop [quick]=quick)
for v in ${@:-friends need battery race rpg drop quick}; do
  for r in 16x9 9x16; do
    npx remotion render out/bundle_final Reel-$r-$v out/v_${r}_$v.mp4 --muted --crf=16 --log=error
    ffmpeg -v error -y -i out/v_${r}_$v.mp4 -i public/audio/${AUDIO[$v]}.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart deliver/pocketpad_${r}_$v.mp4
    echo "done $r $v"
  done
done
