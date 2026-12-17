// ACT 4 - floating sticks. Two thumbs land off-centre on the gamepad; the app's sticks appear
// right under them (the frames are the app itself, captured with two real touches), then both
// sticks circle in opposite directions.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Phone, Shot, Statement, Touch, useStage } from '../components/kit';
import { STICKS } from '../data';
import { breath } from '../lib/camera';
import { E, prog } from '../lib/anim';
import { ACT, copy, CUE, f60 } from '../timeline';
import { Backdrop, capToStage, pad, poses } from './common';

const L = (abs: number) => abs - ACT.sticks.from;
const LAND = STICKS.filter((s) => s.phase === 'land');
const TURN = STICKS.filter((s) => s.phase === 'turn');
const UP = STICKS.find((s) => s.phase === 'up')!;

/** Which captured frame shows at an absolute frame (null: the plain pad). */
export const stickFrame = (abs: number) => {
  if (abs < CUE.thumbs) return null;
  if (abs < CUE.spin) return LAND[Math.min(LAND.length - 1, abs - CUE.thumbs)];
  if (abs < CUE.release) return TURN[Math.min(TURN.length - 1, Math.round(((abs - CUE.spin) / (CUE.release - CUE.spin)) * (TURN.length - 1)))];
  return UP;
};

export const Sticks: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const P = poses(st);
  const abs = f + ACT.sticks.from;
  const u = st.u;

  const k = breath(prog(abs, ACT.sticks.from, ACT.sticks.from + ACT.sticks.dur, E.dolly), 0.06);
  const pose = { ...P.hero, long: P.hero.long * k };
  const fr = stickFrame(abs);
  const ref = fr ?? LAND[0];
  const prevFr = stickFrame(abs - 1) ?? ref;

  const inP = prog(abs, CUE.thumbs - f60(14), CUE.thumbs, E.out);
  const down = prog(abs, CUE.thumbs - 1, CUE.thumbs + f60(3), E.ui) * (1 - prog(abs, CUE.release, CUE.release + f60(6), E.smooth));
  const out = prog(abs, CUE.release + f60(4), CUE.release + f60(16), E.smooth);
  const size = (st.tall ? 116 : 128) * u;
  const l = capToStage(pose, ref.lx, ref.ly);
  const r = capToStage(pose, ref.rx, ref.ry);
  const lp = capToStage(pose, prevFr.lx, prevFr.ly);
  const rp = capToStage(pose, prevFr.rx, prevFr.ry);

  const c1 = copy('sticks1');
  const c2 = copy('sticks2');
  const sz = (st.tall ? 100 : 84) * u;
  const y1 = st.tall ? 360 : 70;
  const y2 = st.tall ? 476 : 168;
  return (
    <Backdrop>
      <Phone pose={pose}>
        <Shot src={fr ? fr.file : pad('ps_full', 'skin_classic')} />
      </Phone>
      <Touch x={l.x} y={l.y + size * 0.4 * (1 - inP)} size={size} down={down} opacity={inP * (1 - out)} vx={l.x - lp.x} vy={l.y - lp.y} />
      <Touch x={r.x} y={r.y + size * 0.4 * (1 - inP)} size={size} down={down} opacity={inP * (1 - out)} vx={r.x - rp.x} vy={r.y - rp.y} />
      <Statement line={{ text: c1.text, at: L(c1.resolved), from: 'left', out: L(c1.out) }} f={f} x={st.cx} y={y1} size={sz} />
      <Statement line={{ text: c2.text, at: L(c2.resolved), from: 'right', out: L(c2.out) }} f={f} x={st.cx} y={y2} size={sz} />
    </Backdrop>
  );
};
