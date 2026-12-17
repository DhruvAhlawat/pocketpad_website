// ACT 8 - TV remote and Slide controller on one page. 16:9: side by side. 9:16: the frame splits
// on a diagonal, the TV remote in the upper half and the Slide controller in the lower one.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from '../brand/tokens';
import { Label, Phone, Pose, Shot, useStage } from '../components/kit';
import { breath } from '../lib/camera';
import { E, mix, prog } from '../lib/anim';
import { ACT, copy, CUE, f60 } from '../timeline';
import { Backdrop } from './common';

/** The two arrivals, landing on these frames (for the sound). */
export const LANDS = [CUE.remotesOn + f60(16), CUE.remotesOn + f60(30)];

const SCREENS = ['remote/tv_remote_full__skin_classic.png', 'remote/slide_controller__skin_classic.png'];

export const Remotes: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const abs = f + ACT.remotes.from;
  const u = st.u;
  const k = breath(prog(abs, ACT.remotes.from, ACT.remotes.from + ACT.remotes.dur, E.dolly), 0.04);
  const arr = LANDS.map((l) => prog(abs, l - f60(22), l, E.out));
  const labs = [copy('lab-tv'), copy('lab-slides')];

  if (!st.tall) {
    const rest: Pose[] = [-1, 1].map((s) => ({ x: 960 + s * 300, y: 520, long: 800 * k, land: false }));
    return (
      <Backdrop>
        {rest.map((p, i) => (
          <Phone key={i} pose={{ ...p, y: mix(p.y + 1100, p.y, arr[i]) }}>
            <Shot src={SCREENS[i]} />
          </Phone>
        ))}
        {rest.map((p, i) => (
          <Label key={`l${i}`} text={labs[i].text} f={abs} at={labs[i].in} out={labs[i].out} x={p.x} y={962} size={34 * u} color={C.text} />
        ))}
      </Backdrop>
    );
  }

  // 9:16: a diagonal from lower-left to upper-right splits the frame.
  const a = { x: 0, y: 1260 };
  const b = { x: st.w, y: 720 };
  const grow = prog(abs, ACT.remotes.from, ACT.remotes.from + f60(20), E.out);
  const half = (upper: boolean) => {
    const far = upper ? -4000 : 4000;
    return `polygon(${a.x - 4000}px ${a.y + (a.y - b.y) * (4000 / st.w)}px, ${b.x + 4000}px ${b.y - (a.y - b.y) * (4000 / st.w)}px, ${b.x + 4000}px ${far}px, ${a.x - 4000}px ${far}px)`;
  };
  const poses: Pose[] = [
    { x: 370, y: 820, long: 1120 * k, land: false },
    { x: 712, y: 1170, long: 1120 * k, land: false },
  ];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return (
    <Backdrop>
      <div style={{ position: 'absolute', inset: 0, clipPath: half(true) }}>
        <Phone pose={{ ...poses[0], x: mix(poses[0].x - 900, poses[0].x, arr[0]) }}>
          <Shot src={SCREENS[0]} />
        </Phone>
      </div>
      <div style={{ position: 'absolute', inset: 0, clipPath: half(false) }}>
        <Phone pose={{ ...poses[1], x: mix(poses[1].x + 900, poses[1].x, arr[1]) }}>
          <Shot src={SCREENS[1]} />
        </Phone>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: len * grow,
          height: 4 * u,
          background: C.white,
          transformOrigin: '0 50%',
          transform: `translate(${a.x}px, ${a.y - 2 * u}px) rotate(${ang}deg)`,
        }}
      />
      <Label text={labs[0].text} f={abs} at={labs[0].in} out={labs[0].out} x={850} y={420} size={44 * u} color={C.text} />
      <Label text={labs[1].text} f={abs} at={labs[1].in} out={labs[1].out} x={240} y={1440} size={44 * u} color={C.text} />
    </Backdrop>
  );
};
