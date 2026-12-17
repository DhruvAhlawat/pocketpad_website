// Brand tokens: the only place a colour, face or type size is written down. Acts import these;
// scripts/lint-film.mjs fails any hex colour that is not declared here.
//
// PocketPad's own brand: the charcoal of the app and pocketpad.datronapps.com, the app's green
// (its Material seed colour, #1CD760) and the website's face, Archivo.
import type React from 'react';
import { safeInsets } from '../lib/safe';
import { H, W } from '../timeline';

export const C = {
  ink: '#0C0D0F', // the deepest stage, behind footage
  stage: '#111215', // the website's --bg: the film's stage
  band: '#16181C', // raised bands on the stage (site --band)
  panel: '#1C1E23', // panels (site --panel)
  line: '#2B2E35', // hairlines (site --line)
  text: '#ECEEF3', // statements (site --text)
  mute: '#A0A6B2', // labels (site --muted)
  faint: '#737A87', // secondary labels (site --faint)
  body: '#08090B', // the phone's body
  bezelEdge: '#30333A', // the phone's edge highlight
  white: '#FFFFFF',
  black: '#000000',
  // The one accent: PocketPad green, the app's seed colour. Meaning: CONNECTED / LIVE. It marks
  // the moment a phone connects, a lit player slot, a statement's first frames (ink resolve), and
  // nothing decorative.
  accent: '#1CD760',
  accentDeep: '#0E6B30', // the accent on dark fills (lit slot backgrounds)
  warn: '#E5484D', // only the dying controller's battery in the battery hook
  // Companion UI colours, sampled from its capture, for the count redrawn over it.
  compBg: '#101510', // Companion's app bar and chip fill
  compInk: '#C1C9BE', // its chip label
};

export const FONT = {
  text: '"Archivo Variable", system-ui, sans-serif', // the film's one sans, for every role
  app: '"Roboto Reel", Roboto, sans-serif', // only for patches of the app's own UI text
};

/** Faces the FontGate waits for before anything renders or measures (one entry per weight in use). */
export const FACES = [
  '500 16px "Archivo Variable"',
  '700 16px "Archivo Variable"',
  '800 16px "Archivo Variable"',
  '500 16px "Roboto Reel"',
  '700 16px "Roboto Reel"',
];

/** Layout unit: 1 at 1080p, scales every size with the short side of the frame (16:9, 9:16, 1:1). */
export const U = Math.min(W, H) / 1080;

// One token per role, reused everywhere, so nothing is "almost matched" (size in px at 1080p).
export const TYPE = {
  display: { size: 104, weight: 800, track: -0.035, lead: 1.0 }, // statements
  wordmark: { size: 132, weight: 800, track: -0.04, lead: 1.0 }, // "PocketPad" on the end card
  secondary: { size: 46, weight: 500, track: -0.01, lead: 1.15 }, // the end-card line
  label: { size: 30, weight: 500, track: 0, lead: 1.2 }, // layout and skin names under a phone
  ui: { size: 24, weight: 500, track: -0.01, lead: 1.3 }, // smallest readable size on screen
};

/** CSS for a type role at a size (px). Tabular figures always, so numbers never jitter in width. */
export const typeStyle = (role: keyof typeof TYPE, size = TYPE[role].size * U): React.CSSProperties => ({
  fontFamily: FONT.text,
  fontSize: size,
  fontWeight: TYPE[role].weight,
  letterSpacing: `${TYPE[role].track}em`,
  lineHeight: TYPE[role].lead,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'pre',
});

/**
 * Safe margins for a w x h frame as a symmetric envelope: the larger inset of each pair from the
 * frame's safe-zone preset (src/lib/safe.ts).
 */
export const safeArea = (w: number, h: number) => {
  const i = safeInsets(undefined, w, h);
  return { x: Math.max(i.left, i.right), y: Math.max(i.top, i.bottom) };
};
/** The film's safe margins at 16:9. */
export const SAFE = safeArea(W, H);
