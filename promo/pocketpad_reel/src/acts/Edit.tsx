// ACT 5 - the real layout editor. A thumb lands on the D-pad and drags it to a new place; the
// frames are the editor itself, captured mid-drag, and the touch follows the captured finger path.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Phone, Shot, Statement, Touch, useStage } from '../components/kit';
import { EDITOR } from '../data';
import { E, lmix, prog } from '../lib/anim';
import { ACT, copy, CUE, f60 } from '../timeline';
import { Backdrop, capToStage, poses } from './common';

const L = (abs: number) => abs - ACT.edit.from;
const MOVES = EDITOR.filter((e) => e.phase === 'move');
const DOWN = EDITOR.find((e) => e.phase === 'move-down')!;
const UP = EDITOR.find((e) => e.phase === 'move-up')!;

/** The drag in the film: the captured move frames spread over [drag, dropPad]. */
export const DRAG = { from: CUE.drag, to: CUE.dropPad };

export const Edit: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const P = poses(st);
  const abs = f + ACT.edit.from;
  const u = st.u;

  // Push in, anchored on the D-pad, so the drag reads on a phone screen.
  const k = lmix(1, 1.22, prog(abs, CUE.editOn, CUE.drag + f60(20), E.cam));
  const a0 = capToStage(P.hero, DOWN.x, DOWN.y);
  const pose = { ...P.hero, long: P.hero.long * k, x: a0.x + (P.hero.x - a0.x) * k, y: a0.y + (P.hero.y - a0.y) * k };

  let frame = DOWN;
  let src = 'editor/selected.png';
  if (abs >= CUE.grab) src = DOWN.file;
  if (abs >= DRAG.from) {
    const i = Math.max(0, Math.min(MOVES.length - 1, Math.round(((abs - DRAG.from) / (DRAG.to - DRAG.from)) * (MOVES.length - 1))));
    frame = MOVES[i];
    src = frame.file;
  }
  if (abs > DRAG.to) {
    frame = UP;
    src = UP.file;
  }

  // The thumb: lands on the grab cue, follows the captured path, lifts after the release.
  const pt = capToStage(pose, frame.x, frame.y);
  const prev = (() => {
    if (abs - 1 < DRAG.from || abs - 1 > DRAG.to) return pt;
    const i = Math.max(0, Math.min(MOVES.length - 1, Math.round(((abs - 1 - DRAG.from) / (DRAG.to - DRAG.from)) * (MOVES.length - 1))));
    return capToStage(pose, MOVES[i].x, MOVES[i].y);
  })();
  const inP = prog(abs, CUE.grab - f60(14), CUE.grab, E.out);
  const down = prog(abs, CUE.grab - 1, CUE.grab + f60(3), E.ui) * (1 - prog(abs, DRAG.to + f60(4), DRAG.to + f60(12), E.smooth));
  const out = prog(abs, DRAG.to + f60(10), DRAG.to + f60(24), E.smooth);
  const size = 104 * u;

  const c = copy('edit');
  return (
    <Backdrop>
      <Phone pose={pose}>
        <Shot src={src} />
      </Phone>
      <Touch x={pt.x} y={pt.y + size * 0.35 * (1 - inP)} size={size} down={down} opacity={inP * (1 - out)} tap={abs >= CUE.grab ? abs - CUE.grab : -1} vx={pt.x - prev.x} vy={pt.y - prev.y} />
      <Statement line={{ text: c.text, at: L(c.resolved), from: 'up', out: L(c.out) }} f={f} x={st.cx} y={st.tall ? 300 : 118} size={(st.tall ? 86 : 96) * u} />
    </Backdrop>
  );
};
