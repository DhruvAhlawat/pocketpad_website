// ACT 2 - connect. The phone at rest shows the real Connect screen (Wi-Fi chosen). A thumb taps
// Connect, the app's own "Searching..." runs for a second, then the phone turns sideways and its
// screen goes dark for the music hole: the drop act slams the gamepad on.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from '../brand/tokens';
import { Phone, Shot, Touch, phoneDims, tapState, useStage } from '../components/kit';
import { CONNECT_BUTTON, SEARCH_FRAMES } from '../data';
import { breath } from '../lib/camera';
import { E, prog } from '../lib/anim';
import { ACT, CUE, f60 } from '../timeline';
import { Backdrop, capToStage, poses, turnPose } from './common';

const L = (abs: number) => abs - ACT.connect.from;

/** Scan rings: the phone looks for the PC on the Wi-Fi while "Searching..." runs. */
export const PINGS = [CUE.ping1, CUE.ping2, CUE.ping3];

/** The turn into the drop: starts on CUE.turn, ends 8 f before the downbeat (the hole). */
export const TURN = { from: CUE.turn, to: CUE.hole + f60(0), ease: E.inOut };

export const Connect: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const P = poses(st);
  const abs = f + ACT.connect.from;

  // A slow push while the screen is read, then in on "Searching..." once Connect is tapped,
  // anchored on the screen's middle so the search row grows in place.
  const push = breath(prog(f, 0, L(CUE.tapConnect), E.dolly), 0.04) * (1 + (st.tall ? 0.12 : 0.3) * prog(abs, CUE.tapConnect, CUE.turn, E.cam));
  const rest = { ...P.portrait, long: P.portrait.long * push, y: P.portrait.y + (st.tall ? 40 : 90) * st.u * (push - 1) };
  const turn = turnPose(abs, TURN.from, TURN.to, rest, P.hero, -90);

  const searching = abs >= CUE.searchOn;
  const idx = Math.max(0, Math.min(SEARCH_FRAMES - 1, abs - CUE.searchOn));
  const src = searching ? `connect/search_${String(idx).padStart(3, '0')}.png` : 'connect/wifi_idle.png';

  // The thumb on Connect.
  const btn = capToStage(rest, CONNECT_BUTTON.x + CONNECT_BUTTON.w / 2, CONNECT_BUTTON.y + CONNECT_BUTTON.h / 2);
  const t = tapState(abs, CUE.tapConnect, f60(10));
  const size = 96 * st.u;

  const d = phoneDims(rest);
  return (
    <Backdrop>
      {!turn.done &&
        turn.t === 0 &&
        PINGS.map((p) => {
          const t = prog(abs, p, p + f60(34), (x) => x);
          if (t <= 0 || t >= 1) return null;
          const k = 1 + 0.1 * E.out(t);
          return (
            <div
              key={p}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: d.bw,
                height: d.bh,
                borderRadius: d.r + d.bez,
                border: `${Math.max(2, 3 * st.u)}px solid ${C.white}`,
                opacity: 0.32 * (1 - E.smooth(t)),
                transform: `translate(${rest.x - d.bw / 2}px, ${rest.y - d.bh / 2}px) scale(${k})`,
                transformOrigin: '50% 50%',
              }}
            />
          );
        })}
      <Phone pose={turn.pose}>{turn.done ? null : <Shot src={src} />}</Phone>
      <Touch x={btn.x} y={btn.y + size * t.lift} size={size} down={t.down} opacity={t.opacity} tap={t.tap} />
    </Backdrop>
  );
};
