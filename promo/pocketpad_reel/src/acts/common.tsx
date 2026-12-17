// Poses, layout tables and small helpers shared by the acts. One table per aspect, same timing.
import React from 'react';
import { C } from '../brand/tokens';
import { CAP, Pose, Spot, Stage, phoneDims } from '../components/kit';
import { E, prog } from '../lib/anim';

/** The phone's two rest poses: upright (connect, remotes) and sideways hero (gamepads). */
export const poses = (st: Stage) =>
  st.tall
    ? {
        portrait: { x: 540, y: 930, long: 1180, land: false } as Pose,
        hero: { x: 540, y: 1004, long: 1050, land: true } as Pose, // bleeds a few px past both sides
      }
    : {
        portrait: { x: 960, y: 548, long: 880, land: false } as Pose,
        hero: { x: 960, y: 612, long: 1240, land: true } as Pose,
      };

/** Statement placement: one row on 16:9 (y of its top), two stacked lines on 9:16. */
export const statementBox = (st: Stage) =>
  st.tall ? { size: 116, y1: 360, y2: 486, x: 540 } : { size: 104, y1: 132, y2: 132, x: 960 };

/** Screen-local px of a capture spot's centre, for a screen of `sw` px wide. */
export const spotCentre = (s: Spot, sw: number, cap = CAP.land) => ({
  x: ((s.x + s.w / 2) / cap.w) * sw,
  y: ((s.y + s.h / 2) / cap.h) * sw * (cap.h / cap.w),
});

/** Stage px of a capture point inside an unrotated phone. */
export const capToStage = (pose: Pose, px: number, py: number, cap = pose.land ? CAP.land : CAP.port) => {
  const d = phoneDims(pose);
  return { x: pose.x - d.sw / 2 + (px / cap.w) * d.sw, y: pose.y - d.sh / 2 + (py / cap.h) * d.sh };
};

export const findSpot = (spots: Spot[], label: string, kind?: string): Spot => {
  const s = spots.find((x) => x.label === label && (!kind || x.kind === kind));
  if (!s) throw new Error(`spot "${label}" not found`);
  return s;
};

/**
 * A turn of the phone by `deg` (portrait <-> landscape) over [a, b] on E.inOut, while it moves
 * from pose A (orientation `A.land`) to pose B. Returns the pose to draw: before the end the body
 * keeps A's orientation and rotates; on `b` it becomes B. The screen keeps A's content until the
 * caller swaps it on `b` (a real phone re-lays out once the turn completes).
 */
export const turnPose = (f: number, a: number, b: number, A: Pose, B: Pose, deg: number): { pose: Pose; done: boolean; t: number } => {
  const t = prog(f, a, b, E.inOut);
  if (f >= b) return { pose: B, done: true, t: 1 };
  // Drawn in A's orientation, rotated: the body's long side is A.long scaled toward B.long.
  const long = Math.exp(Math.log(A.long) + (Math.log(B.long) - Math.log(A.long)) * t);
  return {
    pose: { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t, long, land: A.land, rot: deg * t },
    done: false,
    t,
  };
};

/** Full-stage background. */
export const Backdrop: React.FC<{ color?: string; children?: React.ReactNode }> = ({ color = C.stage, children }) => (
  <div style={{ position: 'absolute', inset: 0, background: color, overflow: 'hidden' }}>{children}</div>
);

/** The skins shown, with their names in the app. */
export const SKIN_NAME: Record<string, string> = {
  skin_classic: 'Classic Colors',
  skin_metal: 'Chrome Steel',
  skin_golden: 'Golden Trim',
  skin_red: 'Red',
  skin_ocean: 'Ocean Deep',
  default: 'Pocket Green',
  skin_neon: 'Cyan',
};

export const pad = (profile: string, skin: string, held = false) => `pad/${profile}__${skin}${held ? '__held' : ''}.png`;
