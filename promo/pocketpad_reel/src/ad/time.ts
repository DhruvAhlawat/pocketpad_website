// The ad's clock: 120 BPM at 60 fps, so a beat is 30 f and a bar 120 f. Scenes know only their own
// frames; a cut is a list of scenes. Node-safe (the soundtrack reads it).
export const FPS = 60;
export const BEAT = 30;
export const BAR = 120;

export type SceneId = 'app' | 'ctrl' | 'play' | 'layouts' | 'skins' | 'edit' | 'mouse' | 'remotes' | 'links' | 'grid' | 'end';
export const DUR: Record<SceneId, number> = { app: 120, ctrl: 120, play: 360, layouts: 240, skins: 120, edit: 120, mouse: 240, remotes: 120, links: 120, grid: 120, end: 210 };
export type CutId = 'ad' | 'short';
export const CUTS: Record<CutId, SceneId[]> = {
  ad: ['app', 'ctrl', 'play', 'layouts', 'skins', 'edit', 'mouse', 'remotes', 'links', 'grid', 'end'],
  short: ['app', 'ctrl', 'play', 'layouts', 'skins', 'grid', 'end'],
};
export const startOf = (cut: CutId, id: SceneId) => CUTS[cut].slice(0, CUTS[cut].indexOf(id)).reduce((s, x) => s + DUR[x], 0);
export const total = (cut: CutId) => CUTS[cut].reduce((s, x) => s + DUR[x], 0);

// Named frames inside scenes (picture and sound share them).
export const AT = {
  // app
  tap: 22, // thumb on Connect
  search: 26,
  pings: [30, 52, 74],
  turn: 82,
  hole: 105, // black and silent until the drop
  // play
  cuts: [0, 240],
  rpg: 240, // the diagonal line carries the race into the RPG
  // layouts
  pops: [0, 60, 120, 180], // one layout per second (two beats)
  // skins
  wipes: [30, 60, 90], // one skin per beat: the diagonal line passes the centre
  // edit
  grab: 26,
  drop: 92,
  // mouse
  glide: [20, 80] as [number, number],
  click: 96,
  type: 120,
  keys: [142, 206] as [number, number],
  // remotes
  arrive: [8, 22],
  // links
  wifi: 60,
  // end
  icon: 38,
  word: 50,
  cta: 66,
};
/** The 16 phones of the grid: one per 16th. */
export const GRID_AT = Array.from({ length: 16 }, (_, i) => Math.round(i * 7.5));
