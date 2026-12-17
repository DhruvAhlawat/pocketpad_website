// ACT 3 - the drop. On the downbeat the dark sideways phone slams on as the real gamepad
// (PlayStation style, Classic Colors) with the app's own "Connected!" toast. A green ring leaves
// the phone (the one moment the accent spreads), the camera pulls back from a close detail, and
// the statement slams together from both sides.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from '../brand/tokens';
import { Label, Phone, Shot, Statement, phoneDims, useStage } from '../components/kit';
import { E, lmix, mix, prog } from '../lib/anim';
import { measureTracked } from '../lib/measure';
import { ACT, copy, CUE, f60 } from '../timeline';
import { Backdrop, pad, poses, statementBox } from './common';
import { railPose } from './Pads';

const L = (abs: number) => abs - ACT.drop.from;

/** The pull-back after the slam: from 1.32x the hero size to the hero over one beat and a half. */
export const PULL = { from: CUE.drop, to: CUE.drop + f60(54), ease: E.cam };

/** The ring that leaves the phone on the drop: radius grows fast and thins out. */
export const Shock: React.FC<{ x: number; y: number; t: number; r0: number; r1: number; u: number }> = ({ x, y, t, r0, r1, u }) => {
  if (t <= 0 || t >= 1) return null;
  const r = mix(r0, r1, E.out(t));
  const w = Math.max(1.5, 10 * u * (1 - t));
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        border: `${w}px solid ${C.accent}`,
        opacity: 1 - E.smooth(t),
        transform: `translate(${x - r}px, ${y - r}px)`,
      }}
    />
  );
};

export const Drop: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const P = poses(st);
  const abs = f + ACT.drop.from;
  const u = st.u;

  const pull = prog(abs, PULL.from, PULL.to, PULL.ease);
  const base = { ...P.hero, long: lmix(P.hero.long * 1.32, P.hero.long, pull) };
  // The rail (pads act) may already be carrying the phone away at the end of this act.
  const pose = railPose(abs, st, 0, base);
  const d = phoneDims(pose);

  const toast = 1 - prog(abs, CUE.drop + f60(66), CUE.drop + f60(80), E.smooth);
  const ring = abs >= CUE.drop ? Math.exp(-(abs - CUE.drop) / 16) : 0;

  // The statement: "Your phone is" from the left, "the controller." from the right.
  const sb = statementBox(st);
  const c1 = copy('drop1');
  const c2 = copy('drop2');
  const size = sb.size * u;
  const w1 = measureTracked(c1.text, size, 800, -0.035);
  const w2 = measureTracked(c2.text, size, 800, -0.035);
  const gapW = size * 0.28;
  const rowX = st.cx - (w1 + gapW + w2) / 2;
  const l1 = { text: c1.text, at: L(c1.resolved), from: 'left' as const, out: L(c1.out) };
  const l2 = { text: c2.text, at: L(c2.resolved), from: 'right' as const, out: L(c2.out) };


  return (
    <Backdrop>
      <Shock x={pose.x} y={pose.y} t={prog(abs, CUE.drop, CUE.drop + f60(40), (x) => x)} r0={d.bw * 0.42} r1={Math.hypot(st.w, st.h) * 0.62} u={u} />
      <Phone pose={pose} ring={ring}>
        <Shot src={pad('ps_full', 'skin_classic')} />
        {toast > 0.001 && <Shot src="pad/ps_full__skin_classic__toast.png" style={{ opacity: toast }} />}
      </Phone>
      {st.tall ? (
        <>
          <Statement line={l1} f={f} x={sb.x} y={sb.y1} size={size} />
          <Statement line={l2} f={f} x={sb.x} y={sb.y2} size={size} />
        </>
      ) : (
        <>
          <Statement line={l1} f={f} x={rowX} y={sb.y1} size={size} align="left" />
          <Statement line={l2} f={f} x={rowX + w1 + gapW} y={sb.y1} size={size} align="left" />
        </>
      )}
      <Label text={copy('lab-ps').text} f={abs} at={copy('lab-ps').in} out={copy('lab-ps').out} x={pose.x} y={pose.y + d.bh / 2 + 22 * u} size={(st.tall ? 40 : 44) * u} color={C.text} />
    </Backdrop>
  );
};
