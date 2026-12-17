// The sound events of the film, computed from the picture code. scripts/export-cues.ts calls the
// default export and writes out/cues.json; scripts/audio/score.py turns each event into a tuned
// sound on its exact frame. One soundtrack serves every hook variant and both aspects: the hook's
// events (beat ticks, two statement locks, the push) exist in all three variants, and the 9:16
// layouts keep the 16:9 timing.
//
// No clicks and no snaps (the owner asked for none). Sounded classes: a phone or stick appearing
// (pop), a layout slide or skin wipe (whoosh), a connection (drop / bell). Taps, drags, typing and
// steering are left to the music.
import { PUSH } from './acts/Hook';
import { PINGS, TURN } from './acts/Connect';
import { SLIDES, WIPE_DUR, WIPES } from './acts/Pads';
import { LANDS } from './acts/Remotes';
import { JOINS } from './acts/Links';
import { ICON_SPRING, LIGHTS } from './acts/End';
import { hit, peak } from './lib/sync';
import { CUTS, CutId, FOOTAGE_HOOKS } from './cuts';
import { MontageId, tiltsOf, wipesOf } from './footage';
import { E } from './lib/anim';
import { ACT, b, copy, CUE, FPS, HookId, TOTAL } from './timeline';

export type Kind =
  | 'tick' | 'tock' | 'hit' | 'land' | 'pop' | 'whoosh' | 'riser'
  | 'drop' | 'key' | 'click' | 'snap' | 'swell' | 'bell' | 'suck';

export type SoundEvent = {
  f: number;
  kind: Kind;
  weight?: number;
  pan?: number;
  pitch?: number | string;
  apexFrac?: number;
  dur?: number;
  variant?: string;
  id?: string;
};

const sec = (s: number) => Math.round(s * FPS);
const actOf = (f: number) => Object.entries(ACT).find(([, a]) => f >= a.from && f < a.from + a.dur)?.[0] ?? 'tail';

/** A move from a to b on `ease`: a whoosh as long as the move, apex on its velocity peak. */
const move = (m: { from: number; to: number; ease: (t: number) => number }, weight: number, pan: number, id: string): SoundEvent => {
  const apex = peak(m.from, m.to, m.ease);
  const dur = Math.max(sec(0.3), m.to - m.from);
  return { f: apex, kind: 'whoosh', weight, pan, dur, apexFrac: (apex - m.from) / dur, id };
};

/** Gameplay: a soft air move where the phone turns fastest (panned the way it turns), and the wipes. */
const montage = (id: MontageId, at: number): SoundEvent[] => [
  ...tiltsOf(id).map(([f, pan], i): SoundEvent => ({ f: at + f, kind: 'whoosh', weight: 0.85, pan, dur: sec(0.45), apexFrac: 0.5, id: `tilt${i + 1}` })),
  ...wipesOf(id).map((w, i) => move({ from: at + w - WIPE_DUR / 2, to: at + w + WIPE_DUR / 2, ease: E.inOut }, 0.85, 0.6, `wipe${i + 1}`)),
];

/** The full demo's events, on src/timeline.ts. */
export default function cues(hook: HookId = 'friends'): SoundEvent[] {
  const ev: SoundEvent[] = [];

  // Hook: drawn variants keep time (every beat of bars 1-2 has a visible pulse). The gameplay
  // openings are sounded like gameplay.
  if (FOOTAGE_HOOKS.includes(hook)) ev.push(...montage(hook as MontageId, ACT.hook.from).filter((e) => e.f < CUE.hookOut - 10));
  else [0, 1, 2, 3, 4, 5].forEach((i) => ev.push({ f: b(1, i), kind: i % 2 ? 'tock' : 'tick', weight: 0.6, id: `wait${i + 1}` }));
  ev.push(move(PUSH, 0.8, 0, 'push-into-gap'));

  // Connect: scan rings, then "Searching..." builds into the hole. Drop: connected (the payoff).
  PINGS.forEach((f, i) => ev.push({ f, kind: 'tick', variant: 'crisp', weight: 0.6, id: `scan${i + 1}` }));
  ev.push({ f: TURN.to - 1, kind: 'riser', weight: 0.9, dur: TURN.to - 1 - CUE.searchOn, id: 'searching' });
  ev.push({ f: CUE.drop, kind: 'drop', weight: 1.2, id: 'connected' });

  // Sticks: the two thumbs land and the sticks appear under them.
  ev.push({ f: CUE.thumbs, kind: 'pop', weight: 0.9, id: 'sticks-appear' });

  // Pads: two rail slides (leftward), two wipes (the line travels left to right).
  SLIDES.forEach((m, i) => ev.push(move(m, 1.0, -0.6, `slide${i + 1}`)));
  WIPES.forEach((w, i) => ev.push(move({ from: w - WIPE_DUR / 2, to: w + WIPE_DUR / 2, ease: E.inOut }, 0.85, 0.6, `wipe${i + 1}`)));

  // TV remote and Slides arrive.
  LANDS.forEach((f, i) => ev.push({ f, kind: 'pop', weight: 0.8, id: `arrive${i + 1}` }));

  // Links: Bluetooth connected chime; Wi-Fi joins climb the scale (progress motif).
  ev.push({ f: CUE.btLive, kind: 'bell', weight: 0.9, id: 'bt-connected' });
  JOINS.forEach((f, i) => ev.push({ f, kind: 'pop', weight: 0.9, id: `join${i + 1}` }));

  // Play: the re-entry blooms into the first clip.
  ev.push({ f: CUE.clip1, kind: 'swell', weight: 0.8, dur: sec(0.75), id: 're-entry' });
  ev.push(...montage('play', ACT.play.from));

  // End: P1-P4 light up, the phones implode into the icon, which lands; the motif on the name.
  LIGHTS.forEach((f, i) => ev.push({ f, kind: 'pop', weight: 1.1, id: `light${i + 1}` }));
  ev.push({ f: CUE.iconLand, kind: 'suck', weight: 0.7, dur: CUE.iconLand - CUE.collapse, id: 'gather' });
  ev.push({ f: hit(ICON_SPRING.start, ICON_SPRING.cfg, 1), kind: 'land', weight: 1, id: 'icon' });
  ev.push({ f: copy('wordmark').resolved, kind: 'bell', variant: 'motif', weight: 0.9, id: 'wordmark' });

  for (const e of ev) {
    if (!(e.f >= 0 && e.f < TOTAL)) throw new Error(`sync: ${e.id} at f=${e.f} is outside the film (0..${TOTAL - 1})`);
    e.id = `${actOf(e.f)}:${e.id}`;
  }
  return ev.sort((a, c) => a.f - c.f);
}

/** A cut's events: the acts it uses, moved to their place, plus its montages. */
export function cutCues(id: CutId, hook: HookId): SoundEvent[] {
  if (id === 'full') return cues(hook);
  const all = cues(hook);
  const ev: SoundEvent[] = [];
  for (const p of CUTS[id].parts) {
    if ('act' in p) ev.push(...all.filter((e) => e.id!.startsWith(`${p.act}:`)).map((e) => ({ ...e, f: e.f - ACT[p.act].from + p.at })));
    else ev.push(...montage(p.montage, p.at).map((e) => ({ ...e, id: `${p.montage}:${e.id}` })));
  }
  if (id === 'drop') ev.push({ f: b(4), kind: 'drop', weight: 1.2, id: 'drop:connected' });
  if (id === 'quick') ev.push({ f: b(2) - 16, kind: 'riser', weight: 0.8, dur: 100, id: 'quick:build' }, { f: b(2), kind: 'drop', weight: 1.2, id: 'quick:reveal' });
  return ev.sort((a, c) => a.f - c.f);
}
