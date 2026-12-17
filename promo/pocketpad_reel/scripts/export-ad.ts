// Writes out/ad_<cut>.json: the ad's frames for audio/ad_track.py. npx tsx scripts/export-ad.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import tilt from '../src/ad/tilt.json';
import { AT, CutId, CUTS, GRID_AT, startOf, total } from '../src/ad/time';

// Where the phone turns fastest in the race (the same shots as scenes1.tsx SHOTS).
const shots = [
  { a: tilt.race_boost, src: 2, at: 0, dur: 240 },
];
const tilts: [number, number][] = [];
for (const s of shots) {
  for (let f = 8; f < s.dur - 8; f++) {
    const v = (i: number) => (s.a[s.src + i + 2] ?? 0) - (s.a[s.src + i - 2] ?? 0);
    const c = Math.abs(v(f));
    if (c > 3.6 && c >= Math.abs(v(f - 1)) && c > Math.abs(v(f + 1)) && (!tilts.length || s.at + f - tilts[tilts.length - 1][0] > 24)) tilts.push([s.at + f, Math.sign(v(f))]);
  }
}
const keys = Array.from({ length: 11 }, (_, i) => Math.round(AT.keys[0] + ((AT.keys[1] - AT.keys[0]) * i) / 10));
mkdirSync('out', { recursive: true });
for (const cut of Object.keys(CUTS) as CutId[]) {
  const start = Object.fromEntries(CUTS[cut].map((s) => [s, startOf(cut, s)]));
  writeFileSync(`out/ad_${cut}.json`, JSON.stringify({ total: total(cut), start, at: AT, grid: GRID_AT, tilts, keys }));
  console.log(cut, total(cut), 'frames; tilts', JSON.stringify(tilts));
}
