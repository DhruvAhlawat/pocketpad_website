// Writes out/cues_<audio>.json for one soundtrack of src/cuts.ts (score.py's contract):
// npx tsx scripts/export-cut.ts full_race
import { mkdirSync, writeFileSync } from 'node:fs';
import { CUTS, VERSIONS } from '../src/cuts';
import { cutCues } from '../src/sync';
import { ACT, b, BPM, CUE, FPS } from '../src/timeline';

const id = process.argv[2];
const v = VERSIONS.find((x) => x.audio === id);
if (!v) throw new Error(`no version uses soundtrack "${id}"`);
const cut = CUTS[v.cut];
const acts: Record<string, { from: number; dur: number }> = {};
for (const p of cut.parts) if ('act' in p) acts[p.act] = { from: p.at, dur: ACT[p.act].dur };
// Cues the score refers to (@hole, @drop), in this cut's time.
const cue: Record<string, number> = v.cut === 'full' ? { ...CUE } : v.cut === 'drop' ? { hole: CUE.hole, drop: b(4) } : { hole: b(2) - 12, drop: b(2) };
const events = cutCues(v.cut, v.hook).map((e) => ({ weight: 1, pan: 0, ...e, ...(e.kind === 'whoosh' || e.kind === 'suck' ? { apexFrac: e.apexFrac ?? (e.kind === 'suck' ? 0.85 : 0.5) } : {}) }));
for (const e of events) if (!(e.f >= 0 && e.f < cut.total)) throw new Error(`${e.id} at ${e.f} is outside the cut`);
mkdirSync('out', { recursive: true });
writeFileSync(`out/cues_${id}.json`, JSON.stringify({ fps: FPS, bpm: BPM, total: cut.total, acts, cue, events }, null, 1));
console.log(id, cut.total, 'frames,', events.length, 'events');
