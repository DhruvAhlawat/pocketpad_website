// The owner's gameplay, recorded on a headset (tools/make_selects.py cuts the selects into
// public/footage). The phone running PocketPad is already in every shot, so nothing is drawn over
// it. Clips play muted; the film's soundtrack carries the sound. Node-safe (no React).
import { BAR, BEAT } from './timeline';

/** A view of a clip: source point (x, y) sits on the stage anchor; `w` source px span the frame. */
export type View = { x: number; y: number; w: number };
export type Clip = { file: string; wide: View; tall: View; tilts?: [frame: number, pan: number][] };

const RACE: { wide: View; tall: View } = { wide: { x: 1200, y: 655, w: 1780 }, tall: { x: 1190, y: 655, w: 1020 } };
const RPG_NEAR: { wide: View; tall: View } = { wide: { x: 1080, y: 515, w: 2000 }, tall: { x: 1100, y: 450, w: 1080 } };

// tilts: source frames where the phone turns fastest (measured from its buttons), and which way.
const clips = {
  hardleft: { file: 'race_hardleft', ...RACE, tilts: [[56, -0.6]] },
  sweepright: { file: 'race_sweepright', ...RACE, tilts: [[160, 0.6]] },
  boost: { file: 'race_boost', ...RACE, tilts: [[30, -0.6], [84, 0.5], [132, -0.6], [165, 0.7]] },
  light: { file: 'race_light', ...RACE, tilts: [[112, 0.4]] },
  arch: { file: 'race_arch', ...RACE, tilts: [[20, -0.6], [80, 0.4]] },
  jump: { file: 'rpg_jump', wide: { x: 1160, y: 500, w: 1670 }, tall: { x: 1160, y: 500, w: 1010 } },
  tree: { file: 'rpg_tree', wide: { x: 1150, y: 600, w: 1780 }, tall: { x: 1150, y: 610, w: 1010 } },
  village: { file: 'rpg_village', ...RPG_NEAR },
  roll: { file: 'rpg_roll', ...RPG_NEAR },
  forest: { file: 'rpg_forest', ...RPG_NEAR },
} as const;
export type ClipId = keyof typeof clips;
export const CLIPS = clips as unknown as Record<ClipId, Clip>;

/** `at`/`dur`: frames from the montage's start. `src`: first source frame. `enter`: how it arrives. */
export type Shot = { clip: ClipId; src: number; at: number; dur: number; enter?: 'cut' | 'wipe' };
/** One caption: a single row on 16:9, the listed rows on 9:16. */
export type Caption = { id: string; rows: string[]; at: number; out: number; step?: number };
export type Montage = { dur: number; shots: Shot[]; captions: Caption[] };

const cap = (id: string, rows: string[], at: number, out: number, step = 0): Caption => ({ id, rows, at, out, step });

// Steering peaks land on beats: hardleft peaks at source 84, light at 123, boost at 62 and 180.
const light = (at: number): Shot => ({ clip: 'light', src: 63, at, dur: BAR });
const hard = (at: number): Shot[] => [
  { clip: 'hardleft', src: 54, at, dur: 2 * BEAT },
  { clip: 'sweepright', src: 140, at: at + 2 * BEAT, dur: 2 * BEAT },
];
const rpg = (at: number): Shot[] => [
  { clip: 'jump', src: 95, at, dur: BAR, enter: 'wipe' },
  { clip: 'roll', src: 34, at: at + BAR, dur: BAR },
];

export type MontageId = 'play' | 'race' | 'rpg' | 'drop' | 'quick';

export const MONTAGES: Record<MontageId, Montage> = {
  // The play act of the full demo: a light turn, hard turns, then the RPG.
  play: {
    dur: 4 * BAR,
    shots: [light(0), ...hard(BAR), ...rpg(2 * BAR)],
    captions: [
      cap('m-light', ['Light turns.'], 14, BAR - 10),
      cap('m-hard', ['Hard turns.'], BAR + 8, 2 * BAR - 18),
      cap('m-real', ['Games see a', 'real controller.'], 2 * BAR + 22, 4 * BAR - 14, 12),
    ],
  },
  // Opening hooks made of gameplay (bars 1-2; the phone rises over the end of them).
  race: {
    dur: 2 * BAR,
    shots: [{ clip: 'boost', src: 2, at: 0, dur: 2 * BAR }],
    captions: [cap('m-not', ['That’s not', 'a gamepad.'], 8, 3 * BEAT - 12, 6), cap('m-phone', ['It’s my phone.'], 3 * BEAT + 4, 6 * BEAT - 4)],
  },
  rpg: {
    dur: 2 * BAR,
    shots: [{ clip: 'tree', src: 0, at: 0, dur: 2 * BAR }],
    captions: [cap('m-no', ['No gamepad?'], 8, 3 * BEAT - 12), cap('m-use', ['Use your phone.'], 3 * BEAT + 4, 6 * BEAT - 4)],
  },
  // The drop cut: the tone drop lands on the gameplay (6 bars).
  drop: {
    dur: 6 * BAR,
    shots: [{ clip: 'boost', src: 2, at: 0, dur: 2 * BAR }, light(2 * BAR), ...hard(3 * BAR), ...rpg(4 * BAR)],
    captions: [
      cap('m-your', ['Your phone is', 'the controller.'], 8, BAR + 2 * BEAT, 22),
      cap('m-light', ['Light turns.'], 2 * BAR + 14, 3 * BAR - 10),
      cap('m-hard', ['Hard turns.'], 3 * BAR + 8, 4 * BAR - 18),
      cap('m-real', ['Games see a', 'real controller.'], 4 * BAR + 22, 6 * BAR - 14, 12),
    ],
  },
  // The short: gameplay from the first frame (6 bars), the tone drop on bar 2.
  quick: {
    dur: 6 * BAR,
    shots: [
      { clip: 'arch', src: 6, at: 0, dur: BAR },
      { clip: 'boost', src: 2, at: BAR, dur: BAR + 2 * BEAT },
      { clip: 'hardleft', src: 54, at: 2 * BAR + 2 * BEAT, dur: 2 * BEAT },
      { clip: 'jump', src: 95, at: 3 * BAR, dur: BAR, enter: 'wipe' },
      { clip: 'tree', src: 40, at: 4 * BAR, dur: BAR },
      { clip: 'roll', src: 34, at: 5 * BAR, dur: BAR },
    ],
    captions: [
      cap('m-not', ['That’s not', 'a gamepad.'], 8, BAR - 14, 6),
      cap('m-phone', ['It’s my phone.'], BAR + 2, 2 * BAR - 12),
      cap('m-tilt', ['Tilt to steer.'], 2 * BAR + 4, 3 * BAR - 18),
      cap('m-sticks', ['Floating sticks.'], 3 * BAR + 22, 4 * BAR + 2 * BEAT),
      cap('m-real', ['Games see a', 'real controller.'], 5 * BAR - 30, 6 * BAR - 14, 10),
    ],
  },
};

/** The tilt moments of a montage: [frame in the montage, pan], where the phone turns fastest. */
export const tiltsOf = (id: MontageId): [number, number][] =>
  MONTAGES[id].shots.flatMap((s) =>
    (CLIPS[s.clip].tilts ?? [])
      .filter(([f]) => f >= s.src + 4 && f < s.src + s.dur - 4)
      .map(([f, pan]): [number, number] => [s.at + f - s.src, pan]),
  );

/** The diagonal wipes of a montage. */
export const wipesOf = (id: MontageId): number[] => MONTAGES[id].shots.filter((s) => s.enter === 'wipe').map((s) => s.at);
