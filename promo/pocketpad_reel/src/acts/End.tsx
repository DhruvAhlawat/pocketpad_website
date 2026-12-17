// ACT 9 - the bookend and the lockup. The opening's four player slots return as four live phones
// (P1-P4 light up one per 8th), then the four gather into the middle and become the launcher icon
// (the pad that was missing at the start). The wordmark slides out from behind the icon's live
// edge, "Free on Google Play" rises under it, and the card keeps building with a slow push.
import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { C, typeStyle } from '../brand/tokens';
import { Phone, Pose, Shot, phoneDims, useStage } from '../components/kit';
import { arrive, clamp, E, lmix, mix, prog, spr, SPR } from '../lib/anim';
import { delayTo } from '../lib/sync';
import { measureTracked } from '../lib/measure';
import { ACT, copy, CUE, f60 } from '../timeline';
import { Shock } from './Drop';
import { Backdrop, pad } from './common';

/** The four phones' lights, one per 8th from the downbeat. */
export const LIGHTS = [0, 1, 2, 3].map((i) => CUE.bookend + i * 15);
/** The icon's spring starts early so it lands (contact) on CUE.iconLand. */
export const ICON_SPRING = { start: CUE.iconLand - delayTo(SPR.snap, 1), cfg: SPR.snap };
export const SLIDE = { from: CUE.iconLand + f60(4), to: CUE.wordmark + f60(6), ease: E.inOut };

const GRID: { profile: string; skin: string }[] = [
  { profile: 'ps_full', skin: 'skin_classic' },
  { profile: 'racing', skin: 'skin_red' },
  { profile: 'mario_dpad', skin: 'skin_golden' },
  { profile: 'xbox_full', skin: 'skin_ocean' },
];

export const End: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const abs = f + ACT.end.from;
  const u = st.u;

  const gridC = { x: st.cx, y: st.tall ? 900 : 540 };
  const cell = (i: number): Pose =>
    st.tall
      ? { x: gridC.x + (i % 2 ? 1 : -1) * 262, y: gridC.y + (i < 2 ? -142 : 142), long: 470, land: true }
      : { x: gridC.x + (i % 2 ? 1 : -1) * 360, y: gridC.y + (i < 2 ? -184 : 184), long: 620, land: true };

  // The gather: accelerate into the centre (an implosion), shrinking to the icon's size.
  const g = prog(abs, CUE.collapse, CUE.iconLand, E.in);
  const tile = (st.tall ? 300 : 220) * u;

  // The icon lands on its contact frame (spring, overshoot clamped below the size it can't pass).
  const s = abs >= ICON_SPRING.start ? spr(abs, ICON_SPRING.start, ICON_SPRING.cfg) : 0;
  const iconK = Math.max(0, Math.min(1.06, s));

  // The lockup: the icon slides aside, the wordmark comes out from behind its edge.
  const wm = copy('wordmark');
  const cta = copy('cta');
  const wmSize = (st.tall ? 150 : 132) * u;
  const wmW = measureTracked(wm.text, wmSize, 800, -0.04);
  const gapW = 44 * u;
  const sl = prog(abs, SLIDE.from, SLIDE.to, SLIDE.ease);
  // Final positions.
  const iconFinal = st.tall ? { x: st.cx, y: 700 } : { x: st.cx - (tile + gapW + wmW) / 2 + tile / 2, y: 488 };
  const iconPos = { x: mix(gridC.x, iconFinal.x, sl), y: mix(gridC.y, iconFinal.y, sl) };
  const wmX = st.tall ? st.cx - wmW / 2 : iconPos.x + tile / 2 + gapW;
  const wmY = st.tall ? iconPos.y + tile / 2 + 48 * u : iconPos.y - wmSize * 0.52;
  // The wordmark's clip follows the icon's moving edge, so it is revealed by the icon, not wiped.
  const revealed = st.tall ? clamp(sl) : clamp(sl);

  // The card keeps building: a slow push from the lockup to the end (<= 6%).
  const push = lmix(1, 1.05, prog(abs, CUE.wordmark, ACT.end.from + ACT.end.dur, E.dolly));
  const ctaP = prog(abs, cta.in, cta.resolved, E.out);
  const ctaSize = (st.tall ? 54 : 46) * u;
  const ctaY = st.tall ? wmY + wmSize * 1.18 : iconFinal.y + tile / 2 + 52 * u;

  return (
    <Backdrop>
      {g < 1 &&
        GRID.map((gr, i) => {
          const c = cell(i);
          const lit = prog(abs, LIGHTS[i] - 1, LIGHTS[i] + f60(4), E.ui);
          const appear = prog(abs, CUE.bookend - 2 + i * 3, CUE.bookend + f60(14) + i * 3, E.out);
          const pose: Pose = {
            ...c,
            x: mix(c.x, gridC.x, g),
            y: mix(c.y, gridC.y, g),
            long: lmix(c.long * mix(0.94, 1, appear), tile * 1.1, g),
            opacity: appear * (1 - prog(abs, CUE.iconLand - f60(5), CUE.iconLand, E.smooth)),
          };
          const ring = abs >= LIGHTS[i] ? Math.exp(-(abs - LIGHTS[i]) / 18) * (1 - g) : 0;
          const dd = phoneDims(pose);
          return (
            <React.Fragment key={i}>
              <Phone pose={pose} ring={ring}>
                <Shot src={pad(gr.profile, gr.skin)} />
              </Phone>
              <div
                style={{
                  ...typeStyle('label', (st.tall ? 32 : 30) * u),
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  fontWeight: 800,
                  color: C.accent,
                  opacity: lit * (1 - prog(abs, CUE.collapse, CUE.collapse + f60(8), E.smooth)),
                  transform: `translate(${pose.x - dd.bw / 2 + 6 * u}px, ${pose.y - dd.bh / 2 - 40 * u}px)`,
                }}
              >
                {`P${i + 1}`}
              </div>
            </React.Fragment>
          );
        })}
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${st.cx}px ${st.tall ? 820 : 540}px`, transform: `scale(${push})` }}>
        <Shock x={gridC.x} y={gridC.y} t={prog(abs, CUE.iconLand, CUE.iconLand + f60(40), (x) => x)} r0={tile * 0.55} r1={Math.hypot(st.w, st.h) * 0.55} u={u} />
        {/* The wordmark, revealed from behind the icon. */}
        {revealed > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: st.w,
              height: st.h,
              clipPath: st.tall ? `inset(${iconPos.y + tile / 2}px 0px 0px 0px)` : `inset(0px 0px 0px ${iconPos.x + tile / 2}px)`,
            }}
          >
            <div
              data-text={wm.text}
              style={{
                ...typeStyle('wordmark', wmSize),
                position: 'absolute',
                left: 0,
                top: 0,
                color: C.text,
                transform: st.tall
                  ? `translate(${wmX}px, ${mix(iconPos.y + tile / 2 - wmSize * 1.05, wmY, sl)}px)`
                  : `translate(${mix(iconPos.x + tile / 2 - wmW, wmX, sl)}px, ${wmY}px)`,
              }}
            >
              {wm.text}
            </div>
          </div>
        )}
        {iconK > 0.001 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: tile,
              height: tile,
              borderRadius: tile * 0.23,
              overflow: 'hidden',
              boxShadow: `0 ${tile * 0.08}px ${tile * 0.3}px rgba(0,0,0,0.45)`,
              transform: `translate(${iconPos.x - tile / 2}px, ${iconPos.y - tile / 2}px) scale(${iconK})`,
              transformOrigin: '50% 50%',
            }}
          >
            {/* The Play Store launcher icon, masked like a launcher shows it. */}
            <Img src={staticFile('brand/icon.png')} style={{ width: '100%', height: '100%', transform: 'scale(1.08)' }} />
          </div>
        )}
        {ctaP > 0.001 && (
          <div
            data-text={cta.text}
            style={{
              ...typeStyle('secondary', ctaSize),
              position: 'absolute',
              left: 0,
              top: 0,
              color: C.mute,
              opacity: ctaP,
              transform: `translate(${st.cx}px, ${ctaY + 16 * u * (1 - arrive(ctaP))}px) translate(-50%, 0)`,
            }}
          >
            {cta.text}
          </div>
        )}
      </div>
    </Backdrop>
  );
};

