// The versions of the film. `full` is the whole demo on src/timeline.ts. The other two reuse its
// acts (each act keeps its own clock, only its place in the cut moves) around gameplay montages.
// Node-safe: scripts/export-cut.ts builds each cut's sound cues from this file.
import { MontageId } from './footage';
import { ACT, b, HookId, TOTAL } from './timeline';

export type ActKey = keyof typeof ACT;
export type Part = { act: ActKey; at: number } | { montage: MontageId; at: number };
export type CutId = 'full' | 'drop' | 'quick';

export const CUTS: Record<CutId, { total: number; parts: Part[] }> = {
  full: { total: TOTAL, parts: (Object.keys(ACT) as ActKey[]).map((act) => ({ act, at: ACT[act].from })) },
  // Need a controller? -> searching -> the tone drop lands on gameplay -> logo. 22 s.
  drop: {
    total: b(10) + ACT.end.dur,
    parts: [
      { act: 'hook', at: b(1) },
      { act: 'connect', at: b(3) },
      { montage: 'drop', at: b(4) },
      { act: 'end', at: b(10) },
    ],
  },
  // Gameplay from the first frame, then the logo. 16 s.
  quick: {
    total: b(7) + ACT.end.dur,
    parts: [
      { montage: 'quick', at: b(1) },
      { act: 'end', at: b(7) },
    ],
  },
};

/** Hooks made of gameplay footage (they bring their own music for bars 1-2). */
export const FOOTAGE_HOOKS: readonly HookId[] = ['race', 'rpg'];

/** Every deliverable: its cut, hook and soundtrack file. */
export const VERSIONS: { id: string; cut: CutId; hook: HookId; audio: string }[] = [
  { id: 'friends', cut: 'full', hook: 'friends', audio: 'full' },
  { id: 'need', cut: 'full', hook: 'need', audio: 'full' },
  { id: 'battery', cut: 'full', hook: 'battery', audio: 'full' },
  { id: 'race', cut: 'full', hook: 'race', audio: 'full_race' },
  { id: 'rpg', cut: 'full', hook: 'rpg', audio: 'full_rpg' },
  { id: 'drop', cut: 'drop', hook: 'need', audio: 'drop' },
  { id: 'quick', cut: 'quick', hook: 'need', audio: 'quick' },
];
