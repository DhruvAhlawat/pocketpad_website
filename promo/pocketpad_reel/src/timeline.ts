// The single source of truth for time. Picture (src/acts), sound (src/sync.ts -> out/cues.json)
// and QA (scripts/grid-check.ts) all import this file, so a change here moves everything together.
// Think in bars and beats, never in seconds. Keep this file free of React and CSS imports:
// Node scripts load it directly.

export const FPS = 60;
export const BPM = 120;
export const W = 1920;
export const H = 1080;

/** Frames per beat. Must be a whole number (grid-check fails otherwise). */
export const BEAT = (60 / BPM) * FPS;
export const BAR = BEAT * 4;
/**
 * Absolute frame of a grid position: bar is 1-based, beat 0-3, sub = 16ths within the beat.
 * b(3) is the downbeat of bar 3; b(2, 1, 2) is the "and" of beat 2 in bar 2.
 */
export const b = (bar: number, beat = 0, sub = 0) => Math.round(((bar - 1) * 4 + beat) * BEAT + sub * (BEAT / 4));

/** A choreography length written in 60 fps frames, converted to this film's fps. */
export const f60 = (frames: number) => Math.round((frames * FPS) / 60);

/** After the last bar the picture holds while the audio decays to digital silence. */
export const TAIL = FPS;

// Acts: contiguous, bar-aligned, [from, from + dur). Each act is its own composition in Root.tsx.
export const ACT = {
  hook: { from: b(1), dur: b(3) - b(1) }, // the problem (3 variants), the phone rises in
  connect: { from: b(3), dur: b(4) - b(3) }, // Wi-Fi connect screen, "Searching...", music hole
  drop: { from: b(4), dur: b(5) - b(4) }, // connected: the gamepad slams on, the statement
  sticks: { from: b(5), dur: b(6) - b(5) }, // two thumbs land off-centre: the floating sticks follow
  pads: { from: b(6), dur: b(9) - b(6) }, // layouts slide, racing tilts to steer, diagonal skin wipes
  edit: { from: b(9), dur: b(10) - b(9) }, // the real layout editor
  mouse: { from: b(10), dur: b(12) - b(10) }, // Universal moves the cursor on a TV, then types on it
  remotes: { from: b(12), dur: b(13) - b(12) }, // TV remote and Slide controller together
  links: { from: b(13), dur: b(15) - b(13) }, // Bluetooth pairing, then Wi-Fi with Companion
  play: { from: b(15), dur: b(19) - b(15) }, // the owner's gameplay (src/footage.ts)
  end: { from: b(19), dur: b(20, 2) + TAIL - b(19) }, // the 2x2 bookend collapses into the icon
};

export const TOTAL = b(20, 2) + TAIL;

// Named sync points (absolute frames), all on the 16th grid unless marked offgrid.
export const CUE = {
  // hook
  hookLine1: b(1, 0, 2), // first statement readable
  hookLine2: b(1, 3), // second statement readable
  wait1: b(1, 0), // the room keeps time: a pulse on every beat of bars 1-2 in every variant
  wait2: b(1, 1),
  wait3: b(1, 2),
  wait4: b(1, 3),
  wait5: b(2, 0),
  wait6: b(2, 1),
  hookOut: b(2, 2), // statements leave, the slots clear
  phoneRise: b(2, 2), // the phone starts rising into frame
  pushPeak: b(2, 3), // the push into the gap at its fastest
  // connect
  connectRest: b(3), // the phone at rest, the Connect screen on
  tapConnect: b(3, 1), // the thumb presses Connect
  searchOn: b(3, 1, 1), // "Searching..." appears (the app's own next frame)
  ping1: b(3, 1, 2), // scan rings leave the phone while it searches
  ping2: b(3, 2),
  ping3: b(3, 2, 2),
  turn: b(3, 3), // the phone starts turning sideways
  hole: b(3, 3, 2), // music hole: silence until the drop
  // drop
  drop: b(4), // CONNECTED: the screen slams on, the payoff
  word1: b(4, 0, 2), // "Your phone is" locks
  word2: b(4, 1), // "the controller." locks
  dropMid: b(4, 2),
  dropOut: b(4, 3), // the statement leaves
  // sticks
  thumbs: b(5, 0, 2), // two thumbs land off-centre; the sticks appear under them
  spin: b(5, 1), // both sticks start circling
  spinMid: b(5, 2),
  release: b(5, 3, 2), // thumbs lift
  // pads
  toRacing: b(6), // velocity handoff: PlayStation out, Racing in
  steerStart: b(6, 1), // the racing phone starts to tilt
  steerL: b(6, 3), // tilt to steer: left, then right
  steerR: b(7),
  toClassic: b(7, 1, 2), // Racing out, Classic in
  wipe1: b(7, 3), // diagonal line passes the centre: Golden Trim -> Aurora
  aurora: b(8), // Aurora at rest for a beat
  wipe2: b(8, 1), // -> Classic Colors
  padsBeat: b(8, 2), // the Classic phone breathes on the beat
  padsHold: b(8, 3),
  // edit
  editOn: b(9), // cut to the editor
  grab: b(9, 1), // the thumb lands on the D-pad
  drag: b(9, 1, 2), // the drag begins
  dropPad: b(9, 3), // released in its new place
  // mouse + keyboard
  mouseOn: b(10),
  glide: b(10, 1), // the thumb drags on the mousepad: the cursor glides on the TV
  glideMid: b(10, 2),
  glideEnd: b(10, 3),
  clickField: b(10, 3, 2), // a tap on the mousepad clicks the search field
  tapType: b(11), // "Type on PC"
  typeStart: b(11, 1), // typing: the TV fills in with the phone
  typeMid: b(11, 2),
  typeEnd: b(11, 3),
  // remotes
  remotesOn: b(12),
  remotesMid: b(12, 2),
  remotesLate: b(12, 3),
  // links
  btIn: b(13),
  tapHost: b(13, 1, 2), // thumb taps DESKTOP-GAMING
  btLive: b(13, 2, 2), // the gamepad is on: connected over Bluetooth (the turn ends here)
  wifiIn: b(14), // background swaps to the Wi-Fi world (anchored phone)
  join1: b(14, 1, 2), // the anchored phone seats in slot P1
  join2: b(14, 2),
  join3: b(14, 2, 2),
  join4: b(14, 3),
  // play
  clip1: b(15), // light turn (the tilt peaks on beat 3)
  lightPeak: b(15, 2),
  clip2: b(16), // hard left, peaking on beat 2
  hardLeft: b(16, 1),
  clip3: b(16, 2), // hard right
  clip4: b(17), // the diagonal line carries the race into the RPG
  clip5: b(18),
  // end
  bookend: b(19), // the 2x2 grid returns: P1-P4 light on 8ths
  collapse: b(19, 1, 2), // the four phones gather into the icon
  iconLand: b(19, 2, 2), // the icon tile seats
  wordmark: b(19, 3), // "PocketPad" readable
  cta: b(19, 3, 2), // "Free on Google Play" readable
  end: b(20, 2),
};

/** The designed near-still hold: the end card while "Free on Google Play" is read. */
export const HOLD = { from: CUE.cta, to: CUE.end };

export type Copy = {
  id: string;
  text: string; // exactly what is on screen (\n separates lines)
  in: number; // first frame any of it is visible
  resolved: number; // first frame it is fully readable
  out: number; // first frame it starts to leave (TOTAL if it stays)
  kind?: 'copy' | 'ui';
};

// Every on-screen word. The hook lines are the default variant's ("friends"); the other two
// variants' lines are in HOOK_COPY and replace them one for one.
export const COPY: Copy[] = [
  { id: 'hook1', text: '4 friends.', in: f60(4), resolved: CUE.hookLine1, out: CUE.hookOut },
  { id: 'hook2', text: '1 controller.', in: CUE.hookLine2 - f60(14), resolved: CUE.hookLine2, out: CUE.hookOut },
  { id: 'drop1', text: 'Your phone is', in: CUE.word1 - f60(10), resolved: CUE.word1, out: CUE.dropOut },
  { id: 'drop2', text: 'the controller.', in: CUE.word2 - f60(10), resolved: CUE.word2, out: CUE.dropOut },
  { id: 'sticks1', text: 'Floating sticks.', in: CUE.thumbs - f60(10), resolved: CUE.thumbs, out: b(6) - f60(16) },
  { id: 'sticks2', text: 'Under your thumbs.', in: CUE.spin - f60(10), resolved: CUE.spin, out: b(6) - f60(16) },
  { id: 'pads1', text: 'Any layout.', in: CUE.toRacing - f60(2), resolved: CUE.toRacing + f60(16), out: CUE.steerL - f60(18) },
  { id: 'tilt', text: 'Tilt to steer.', in: CUE.steerL - f60(10), resolved: CUE.steerL, out: CUE.toClassic - f60(6) },
  { id: 'pads2', text: 'Any skin.', in: CUE.wipe1 - f60(10), resolved: CUE.wipe1 + f60(6), out: b(9) - f60(14) },
  { id: 'edit', text: 'Make your own layout.', in: CUE.editOn + f60(2), resolved: CUE.editOn + f60(14), out: b(10) - f60(12) },
  { id: 'mouse', text: 'Not just games.', in: CUE.mouseOn + f60(2), resolved: CUE.mouseOn + f60(14), out: CUE.tapType - f60(12) },
  { id: 'mouse2', text: 'Mouse and keyboard too.', in: CUE.mouseOn + f60(16), resolved: CUE.mouseOn + f60(28), out: CUE.tapType - f60(12) },
  { id: 'type', text: 'Control your PC or TV', in: CUE.tapType - f60(4), resolved: CUE.tapType + f60(8), out: b(12) - f60(12) },
  { id: 'type2', text: 'with your phone.', in: CUE.tapType + f60(4), resolved: CUE.tapType + f60(16), out: b(12) - f60(12) },
  { id: 'bt1', text: 'Bluetooth.', in: CUE.btIn, resolved: CUE.btIn + f60(10), out: CUE.wifiIn - f60(8) },
  { id: 'bt2', text: 'Nothing to install.', in: CUE.btIn + f60(10), resolved: CUE.btIn + f60(22), out: CUE.wifiIn - f60(8) },
  { id: 'wifi1', text: 'Wi‑Fi.', in: CUE.wifiIn, resolved: CUE.wifiIn + f60(8), out: b(15) - f60(10) },
  { id: 'wifi2', text: 'Up to 16 phones.', in: CUE.wifiIn + f60(8), resolved: CUE.wifiIn + f60(20), out: b(15) - f60(10) },
  // The play act's captions are laid out in src/footage.ts (montage "play"); listed here for the word budget.
  { id: 'm-light', text: 'Light turns.', in: CUE.clip1 + 2, resolved: CUE.clip1 + 14, out: CUE.clip2 - 10 },
  { id: 'm-hard', text: 'Hard turns.', in: CUE.clip2 - 4, resolved: CUE.clip2 + 8, out: CUE.clip4 - 18 },
  { id: 'play', text: 'Games see a real controller.', in: CUE.clip4 + 10, resolved: CUE.clip4 + 34, out: CUE.bookend - 14 },
  { id: 'wordmark', text: 'PocketPad', in: CUE.iconLand, resolved: CUE.wordmark, out: TOTAL },
  { id: 'cta', text: 'Free on Google Play', in: CUE.cta - f60(12), resolved: CUE.cta, out: TOTAL },
  // App UI names shown under the phones (names of real layouts).
  { id: 'lab-ps', text: 'PlayStation', in: b(4, 2), resolved: b(4, 2, 2), out: CUE.toRacing - f60(10), kind: 'ui' },
  { id: 'lab-racing', text: 'Racing', in: CUE.toRacing, resolved: CUE.toRacing + f60(12), out: CUE.toClassic - f60(10), kind: 'ui' },
  { id: 'lab-classic', text: 'Classic', in: CUE.toClassic, resolved: CUE.toClassic + f60(12), out: b(9) - f60(10), kind: 'ui' },
  { id: 'lab-uni', text: 'Mouse + keyboard', in: CUE.mouseOn + f60(10), resolved: CUE.mouseOn + f60(24), out: b(12) - f60(10), kind: 'ui' },
  { id: 'lab-tv', text: 'TV remote', in: CUE.remotesOn + f60(6), resolved: CUE.remotesOn + f60(20), out: b(13) - f60(10), kind: 'ui' },
  { id: 'lab-slides', text: 'Slide controller', in: CUE.remotesOn + f60(14), resolved: CUE.remotesOn + f60(28), out: b(13) - f60(10), kind: 'ui' },
];

/** The other hook variants' lines (same timing as hook1/hook2). */
export const HOOK_COPY = {
  friends: ['4 friends.', '1 controller.'],
  need: ['Need a', 'controller?'],
  battery: ['Controller', 'dead?'],
  // Gameplay openings: their lines live with their montage in src/footage.ts.
  race: ['', ''],
  rpg: ['', ''],
} as const;

export type HookId = keyof typeof HOOK_COPY;

/** One COPY entry by id; acts read their text and timing from here so the budget stays true. */
export const copy = (id: string): Copy => {
  const c = COPY.find((x) => x.id === id);
  if (!c) throw new Error(`timeline: no COPY entry "${id}"`);
  return c;
};
