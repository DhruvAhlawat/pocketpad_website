// ACT 1 - the hook. Two variants (race, rpg) open on gameplay; three are drawn. Each drawn one shows the problem around one empty place for a
// controller (an empty player slot, a missing pad, a pad that dies), states it in two short lines,
// then the camera pushes into that empty place while the phone rises into it: the phone fills the
// gap. All three end on the same pose, so the connect act opens identically after any of them.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, typeStyle } from '../brand/tokens';
import { Phone, Shot, Statement, useStage } from '../components/kit';
import { arrive, E, hitPulse, lmix, mix, prog } from '../lib/anim';
import { mixColor } from '../lib/color';
import { measureTracked } from '../lib/measure';
import { ACT, CUE, copy, f60, HOOK_COPY, HookId } from '../timeline';
import { Backdrop, poses, statementBox } from './common';
import { MontageView } from './Montage';

const L = (abs: number) => abs - ACT.hook.from;

/** The phone's rise into the gap: from below the frame to the portrait rest pose on b(3). */
export const RISE = { from: CUE.phoneRise, to: ACT.connect.from, ease: E.outSoft };
/** The camera push into the gap (log-space zoom). */
export const PUSH = { from: CUE.hookOut - f60(6), to: ACT.connect.from - f60(4), ease: E.cam };

// ---------------------------------------------------------------- the controller drawing

/** A plain controller silhouette in a 200 x 124 box: the thing that is missing. */
const PadShape: React.FC<{ w: number; mode: 'solid' | 'dashed' | 'dead'; light?: string; lightOn?: number; stroke?: number }> = ({
  w,
  mode,
  light = C.accent,
  lightOn = 0,
  stroke = 3,
}) => {
  const h = (w * 124) / 200;
  const body =
    'M44 22 H156 C182 22 196 42 199 72 L200 96 C200 113 190 122 178 122 C166 122 159 114 151 102 L141 88 H59 L49 102 C41 114 34 122 22 122 C10 122 0 113 0 96 L1 72 C4 42 18 22 44 22 Z';
  const sw = (stroke * 200) / w;
  const solid = mode === 'solid';
  const line = mode === 'dead' ? C.faint : solid ? C.mute : C.faint;
  return (
    <svg width={w} height={h} viewBox="-4 -4 208 132" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <path
        d={body}
        fill={solid ? C.panel : 'none'}
        stroke={line}
        strokeWidth={sw}
        strokeDasharray={solid ? undefined : `${12} ${9}`}
        strokeLinejoin="round"
      />
      {/* d-pad and face buttons: outlines only, so the silhouette stays a drawing, not an icon */}
      <path d="M44 46 h10 v12 h12 v10 h-12 v12 h-10 v-12 h-12 v-10 h12 Z" fill="none" stroke={line} strokeWidth={sw * 0.8} strokeDasharray={solid ? undefined : '6 5'} />
      {[
        [150, 48],
        [164, 62],
        [136, 62],
        [150, 76],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={7} fill="none" stroke={line} strokeWidth={sw * 0.8} strokeDasharray={solid ? undefined : '5 4'} />
      ))}
      {solid && <circle cx={100} cy={40} r={5.5} fill={mixColor(C.line, light, lightOn)} />}
    </svg>
  );
};

/** One player slot: a panel with its tag, the pad (or its empty outline) and "Press START". */
const Slot: React.FC<{ n: number; w: number; h: number; filled: boolean; blink: number; u: number }> = ({ n, w, h, filled, blink, u }) => {
  const padW = w * 0.62;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: 26 * u, border: `${2 * u}px solid ${C.line}` }}>
      <div style={{ ...typeStyle('label', 30 * u), position: 'absolute', left: 0, top: 0, transform: `translate(${24 * u}px, ${20 * u}px)`, color: filled ? C.accent : C.faint, fontWeight: 700 }}>
        {`P${n}`}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${(w - padW) / 2}px, ${h * 0.3}px)` }}>
        <PadShape w={padW} mode={filled ? 'solid' : 'dashed'} lightOn={filled ? 1 : 0} stroke={2.5 * u} />
      </div>
      {!filled && (
        <div
          style={{
            ...typeStyle('label', 24 * u),
            position: 'absolute',
            left: 0,
            top: 0,
            width: w,
            textAlign: 'center',
            color: C.faint,
            opacity: blink,
            transform: `translate(0px, ${h * 0.79}px)`,
            letterSpacing: '0.08em',
          }}
        >
          PRESS START
        </div>
      )}
      {filled && (
        <div
          style={{ ...typeStyle('label', 24 * u), position: 'absolute', left: 0, top: 0, width: w, textAlign: 'center', color: C.mute, transform: `translate(0px, ${h * 0.79}px)`, letterSpacing: '0.08em' }}
        >
          READY
        </div>
      )}
    </div>
  );
};

/** "Press START" blinks on every beat (on 18 f, off 12 f): the room keeps waiting. */
const blinkAt = (f: number) => {
  const beat = 30;
  const ph = ((f % beat) + beat) % beat;
  return ph < 18 ? 1 : 0.18;
};

// ---------------------------------------------------------------- the act

/**
 * The gameplay openings: the footage plays, then the camera pushes into the phone in hand while the
 * app's Connect screen rises over it, ending on the same pose as the drawn hooks.
 */
const FootageHook: React.FC<{ id: 'race' | 'rpg' }> = ({ id }) => {
  const f = useCurrentFrame();
  const st = useStage();
  const rest = poses(st).portrait;
  const t = prog(f, L(PUSH.from), L(PUSH.to), PUSH.ease);
  const hand = st.tall ? { x: 580, y: 1290 } : { x: 1060, y: 900 };
  const fade = 1 - prog(f, L(PUSH.from) + f60(4), L(PUSH.to) - f60(22), E.smooth);
  const r = prog(f, L(RISE.from), L(RISE.to), RISE.ease);
  return (
    <Backdrop>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: fade,
          transformOrigin: '0 0',
          transform: `translate(${mix(hand.x, rest.x, t)}px, ${mix(hand.y, rest.y, t)}px) scale(${lmix(1, 2.4, t)}) translate(${-hand.x}px, ${-hand.y}px)`,
        }}
      >
        <MontageView id={id} />
      </div>
      {r > 0 && (
        <Phone pose={{ ...rest, y: mix(st.h + rest.long * 0.6, rest.y, r) }}>
          <Shot src="connect/wifi_idle.png" />
        </Phone>
      )}
    </Backdrop>
  );
};

export const Hook: React.FC<{ variant?: HookId }> = ({ variant = 'friends' }) =>
  variant === 'race' || variant === 'rpg' ? <FootageHook id={variant} /> : <DrawnHook variant={variant} />;

const DrawnHook: React.FC<{ variant: HookId }> = ({ variant }) => {
  const f = useCurrentFrame();
  const st = useStage();
  const P = poses(st);
  const sb = statementBox(st);
  const u = st.u;
  const lines = HOOK_COPY[variant];
  const c1 = copy('hook1');
  const c2 = copy('hook2');

  // Where the gap is, before the push (stage px), and the zoom that makes it frame the phone.
  let gap = { x: st.cx, y: st.tall ? 1080 : 640, w: 0, h: 0 };
  let content: React.ReactNode = null;

  const tw = st.tall ? 448 * u : 404 * u;
  const th = st.tall ? 420 * u : 440 * u;

  if (variant === 'friends') {
    // Four slots: a row on 16:9, a 2x2 grid on 9:16. P1 has a pad; P2-P4 wait.
    const cells = st.tall
      ? [0, 1, 2, 3].map((i) => ({ x: st.cx + (i % 2 ? 1 : -1) * (tw / 2 + 20 * u), y: 1080 + (i < 2 ? -1 : 1) * (th / 2 + 20 * u) }))
      : [0, 1, 2, 3].map((i) => ({ x: st.cx + (i - 1.5) * (tw + 32 * u), y: 680 }));
    gap = { ...cells[1], w: tw, h: th };
    content = cells.map((c, i) => {
      // Cells arrive from frame 2 on their own curves (a live grid), each a little later.
      const a = prog(f, 2 + i * 4, 2 + i * 4 + f60(20), E.out);
      return (
        <div key={i} style={{ position: 'absolute', left: 0, top: 0, opacity: a, transform: `translate(${c.x - tw / 2}px, ${c.y - th / 2 + 30 * u * (1 - arrive(a))}px)` }}>
          <Slot n={i + 1} w={tw} h={th} filled={i === 0} blink={i === 0 ? 1 : blinkAt(f)} u={u} />
        </div>
      );
    });
  } else {
    // One big pad drawing in the middle of the frame.
    const pw = st.tall ? 760 * u : 720 * u;
    const ph = (pw * 124) / 200;
    gap = { x: st.cx, y: st.tall ? 1080 : 650, w: pw, h: ph };
    const a = prog(f, 2, 2 + f60(22), E.out);
    if (variant === 'need') {
      // The outline of a pad that isn't there, breathing on the beat.
      const breath = 1 + 0.02 * Math.max(...[0, 30, 60, 90, 120, 150].map((b) => hitPulse(f - b, 2, 8)));
      content = (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: a, transform: `translate(${gap.x - pw / 2}px, ${gap.y - ph / 2}px) scale(${breath})`, transformOrigin: '50% 50%', width: pw, height: ph }}>
          <PadShape w={pw} mode="dashed" stroke={3 * u} />
        </div>
      );
    } else {
      // The pad is there, but its battery drains on the beat and it dies.
      const level = [4, 3, 2, 1, 1, 0][Math.min(5, Math.max(0, Math.floor((f - 10) / 30)))];
      const dead = f >= CUE.hookLine2 - f60(4);
      const flick = dead ? 0 : level <= 1 ? blinkAt(f) : 1;
      const lightOn = dead ? 0 : 1;
      const lightCol = level <= 1 ? C.warn : C.accent;
      const bw = 120 * u;
      const bh = 54 * u;
      content = (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: a, transform: `translate(${gap.x - pw / 2}px, ${gap.y - ph / 2}px)`, width: pw, height: ph }}>
          <PadShape w={pw} mode={dead ? 'dead' : 'solid'} light={lightCol} lightOn={lightOn * flick} stroke={3 * u} />
          {/* the battery: four cells that empty one per beat */}
          <div style={{ position: 'absolute', left: 0, top: 0, width: bw, height: bh, borderRadius: 10 * u, border: `${3 * u}px solid ${dead ? C.faint : C.mute}`, transform: `translate(${pw / 2 - bw / 2}px, ${-bh - 46 * u}px)` }}>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: (bw - 30 * u) / 4,
                  height: bh - 18 * u,
                  borderRadius: 3 * u,
                  background: level <= 1 ? C.warn : C.mute,
                  opacity: i < level ? flick : 0,
                  transform: `translate(${6 * u + i * ((bw - 30 * u) / 4 + 4 * u)}px, ${6 * u}px)`,
                }}
              />
            ))}
            <div style={{ position: 'absolute', left: 0, top: 0, width: 8 * u, height: bh * 0.4, borderRadius: 2 * u, background: dead ? C.faint : C.mute, transform: `translate(${bw}px, ${bh * 0.25}px)` }} />
          </div>
        </div>
      );
    }
  }

  // The push: the camera zooms into the gap (log space) and carries it to the phone's rest spot.
  const pt = prog(f, L(PUSH.from), L(PUSH.to), PUSH.ease);
  const k = lmix(1, st.tall ? 3.2 : 3.4, pt);
  const sx = mix(gap.x, st.cx, pt);
  const sy = mix(gap.y, P.portrait.y, pt);
  const worldFade = 1 - prog(f, L(PUSH.from) + f60(6), L(PUSH.to) - f60(16), E.smooth);

  // The statement: one row on 16:9, two lines on 9:16.
  const size = sb.size * u;
  const w1 = measureTracked(lines[0], size, 800, -0.035);
  const w2 = measureTracked(lines[1], size, 800, -0.035);
  const gapW = size * 0.3;
  const rowX = st.cx - (w1 + gapW + w2) / 2;
  const l1 = { text: lines[0], at: L(c1.resolved), from: 'left' as const, out: L(c1.out) };
  const l2 = { text: lines[1], at: L(c2.resolved), from: 'right' as const, out: L(c2.out) };

  // The phone rises into the gap while the camera arrives.
  const r = prog(f, L(RISE.from), L(RISE.to), RISE.ease);
  const rest = P.portrait;
  // It rises under the gap wherever the camera has carried the gap to (sx), so it fills it.
  const phone = { ...rest, x: sx, y: mix(st.h + rest.long * 0.6, rest.y, r) };

  return (
    <Backdrop>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: st.w,
          height: st.h,
          opacity: worldFade,
          transformOrigin: '0 0',
          transform: `translate(${sx}px, ${sy}px) scale(${k}) translate(${-gap.x}px, ${-gap.y}px)`,
        }}
      >
        {content}
      </div>
      {st.tall ? (
        <>
          <Statement line={l1} f={f} x={sb.x} y={sb.y1} size={size} />
          <Statement line={l2} f={f} x={sb.x} y={sb.y2} size={size} />
        </>
      ) : (
        <>
          {/* Line 1 sits centred alone, then makes room as line 2 slams in beside it. */}
          <Statement line={l1} f={f} x={mix(st.cx - w1 / 2, rowX, prog(f, l2.at - f60(12), l2.at, E.contact))} y={sb.y1} size={size} align="left" />
          <Statement line={l2} f={f} x={rowX + w1 + gapW} y={sb.y1} size={size} align="left" />
        </>
      )}
      {r > 0 && (
        <Phone pose={phone}>
          <Shot src="connect/wifi_idle.png" />
        </Phone>
      )}
    </Backdrop>
  );
};
