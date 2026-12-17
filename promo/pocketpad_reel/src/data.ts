// Element rectangles measured by the capture tests (image px of each capture), and the editor's
// drag path. Data only: acts place touches and presses from these, never from typed numbers.
import type { Spot } from './components/kit';
import psClassic from '../public/app/pad/ps_full__skin_classic.json';
import classicGolden from '../public/app/pad/mario_dpad__skin_golden.json';
import wifiIdle from '../public/app/connect/wifi_idle.json';
import btPairing from '../public/app/connect/bt_pairing.json';
import editorFrames from '../public/app/editor/frames.json';
import menuOpen from '../public/app/menu/open_023.json';
import universal from '../public/app/remote/universal_full__skin_classic.json';
import tvRemote from '../public/app/remote/tv_remote_full__skin_classic.json';
import slides from '../public/app/remote/slide_controller__skin_classic.json';
import companion from '../public/app/companion/dashboard_4.json';
import sticksClassic from '../public/app/sticks/skin_classic_frames.json';
import sticksMetal from '../public/app/sticks/skin_metal_frames.json';
import typeDone from '../public/app/type/text_011.json';

const spots = (j: { spots: unknown }) => j.spots as Spot[];

export const SPOTS = {
  psClassic: spots(psClassic),
  classic: spots(classicGolden),
  wifiIdle: spots(wifiIdle),
  btPairing: spots(btPairing),
  menuOpen: spots(menuOpen),
  universal: spots(universal),
  tvRemote: spots(tvRemote),
  slides: spots(slides),
  companion: spots(companion),
  typeDone: spots(typeDone),
};

export type EditorFrame = { file: string; phase: string; x: number; y: number };
export const EDITOR = editorFrames as EditorFrame[];

/** The Connect button on the Wi-Fi connect screen (found from its fill in the capture). */
export const CONNECT_BUTTON = { x: 48, y: 2310, w: 1140, h: 166 };
/** Number of "Searching..." frames captured (one per 60 fps frame after the tap). */
export const SEARCH_FRAMES = 90;
/** Number of Menu/Layouts sheet frames captured while it opens. */
export const MENU_FRAMES = 24;

export type StickFrame = { file: string; phase: string; lx: number; ly: number; rx: number; ry: number };
/** Two real touches on the PlayStation layout: landing off-centre, then both sticks circling. */
export const STICKS = sticksClassic as StickFrame[];
export const STICKS_METAL = sticksMetal as StickFrame[];
/** Sheet-opening frames after "Type on PC", then one frame per typed character. */
export const TYPE_OPEN_FRAMES = 24;
export const TYPED = 'movie night';
