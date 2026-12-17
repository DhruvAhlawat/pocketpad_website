// Shared pieces: the phone (the film's device), real app captures, presses, touches, the
// diagonal skin wipe, statements and labels. Every size scales with the frame's short side, and
// every position is a transform (no fractional left/top).
import React from 'react';
import { Img, staticFile, useVideoConfig } from 'remotion';
import { C, FONT, TYPE, typeStyle } from '../brand/tokens';
import { arrive, blurIn, clamp, depart, E, hitPulse, mix, prog } from '../lib/anim';
import { mixColor } from '../lib/color';
import { f60 } from '../timeline';

// ---------------------------------------------------------------- stage

export type Stage = { w: number; h: number; tall: boolean; u: number; cx: number; cy: number };
/** The frame: 16:9 or 9:16. `u` is 1 at a 1080 px short side. */
export const useStage = (): Stage => {
  const { width: w, height: h } = useVideoConfig();
  return { w, h, tall: h > w, u: Math.min(w, h) / 1080, cx: w / 2, cy: h / 2 };
};

// ---------------------------------------------------------------- the phone

/** The phone's screen is the app's 915 x 412 dp surface. */
export const SCREEN_AR = 915 / 412;

export type Pose = {
  x: number; // centre on stage
  y: number;
  long: number; // the screen's long side, px
  land: boolean; // body orientation
  rot?: number; // extra z rotation, deg
  rx?: number; // 3D tilt, deg
  ry?: number;
  opacity?: number;
};

export const phoneDims = (p: Pose) => {
  const sl = p.long;
  const ss = sl / SCREEN_AR;
  const bez = ss * 0.045;
  const sw = p.land ? sl : ss;
  const sh = p.land ? ss : sl;
  return { sw, sh, bw: sw + 2 * bez, bh: sh + 2 * bez, bez, r: ss * 0.13 };
};

/** Screen box (stage px) of an unrotated phone, for wipes and touches. */
export const screenBox = (p: Pose) => {
  const d = phoneDims(p);
  return { left: p.x - d.sw / 2, top: p.y - d.sh / 2, w: d.sw, h: d.sh };
};

/** Mix two poses (same orientation). Scale-like values mix in log space. */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  long: Math.exp(mix(Math.log(a.long), Math.log(b.long), t)),
  land: t < 0.5 ? a.land : b.land,
  rot: mix(a.rot ?? 0, b.rot ?? 0, t),
  rx: mix(a.rx ?? 0, b.rx ?? 0, t),
  ry: mix(a.ry ?? 0, b.ry ?? 0, t),
  opacity: mix(a.opacity ?? 1, b.opacity ?? 1, t),
});

export const Phone: React.FC<{ pose: Pose; children?: React.ReactNode; ring?: number; shadow?: number }> = ({
  pose,
  children,
  ring = 0,
  shadow = 1,
}) => {
  const d = phoneDims(pose);
  const rot = pose.rot ?? 0;
  const rx = pose.rx ?? 0;
  const ry = pose.ry ?? 0;
  const three = Math.abs(rx) + Math.abs(ry) > 0.01;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: d.bw,
        height: d.bh,
        transformOrigin: '50% 50%',
        transform: `translate(${pose.x - d.bw / 2}px, ${pose.y - d.bh / 2}px)${three ? ` perspective(${d.bw * 2.4}px) rotateX(${rx}deg) rotateY(${ry}deg)` : ''} rotate(${rot}deg)`,
        opacity: pose.opacity ?? 1,
        borderRadius: d.r + d.bez,
        background: C.body,
        boxShadow: `0 ${d.bh * 0.06 * shadow}px ${d.bh * 0.16 * shadow}px rgba(0,0,0,${0.5 * shadow}), inset 0 0 0 ${Math.max(1.5, d.bez * 0.12)}px ${C.bezelEdge}`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: d.bez,
          top: d.bez,
          width: d.sw,
          height: d.sh,
          borderRadius: d.r,
          overflow: 'hidden',
          background: C.black,
        }}
      >
        {children}
      </div>
      {ring > 0.001 && (
        // The accent ring: the phone has just connected. Drawn outside the body, never a glow.
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: d.bw,
            height: d.bh,
            borderRadius: d.r + d.bez,
            boxShadow: `0 0 0 ${Math.max(2, d.bez * 0.5) * ring}px ${C.accent}`,
            opacity: clamp(ring),
          }}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------- app captures

/** A capture from public/app, filling its container (the phone's screen). */
export const Shot: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => (
  <Img src={staticFile(`app/${src}`)} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', ...style }} />
);

export type Spot = { kind?: string; label: string; x: number; y: number; w: number; h: number };
/** Capture pixel size of a landscape (pad, editor, menu) or portrait (remote, connect) screen. */
export const CAP = { land: { w: 2745, h: 1236 }, port: { w: 1236, h: 2745 } };

/**
 * The "every button held" capture, shown only inside a circle around one button: the app's own
 * pressed look for that button. `amt` 0..1 (attack/release from press()).
 */
export const Held: React.FC<{ src: string; spot: Spot; amt: number; cap?: { w: number; h: number } }> = ({ src, spot, amt, cap = CAP.land }) => {
  if (amt <= 0.001) return null;
  const cx = ((spot.x + spot.w / 2) / cap.w) * 100;
  const cy = ((spot.y + spot.h / 2) / cap.h) * 100;
  const r = (Math.max(spot.w, spot.h) * 0.56) / cap.w;
  return <Shot src={src} style={{ opacity: amt, clipPath: `circle(${(r * 100).toFixed(3)}% at ${cx.toFixed(3)}% ${cy.toFixed(3)}%)` }} />;
};

/** Press envelope: 0 before `at`, full 3 f after, held `hold` frames, released over 8 f. */
export const press = (f: number, at: number, hold = f60(8)) =>
  prog(f, at - 1, at + f60(3), E.ui) * (1 - prog(f, at + hold, at + hold + f60(8), E.smooth));

// ---------------------------------------------------------------- touches

/**
 * A fingertip on glass: a soft disc with a rim, pressed smaller on contact, with a ring that
 * spreads out once per tap. Stretches along its velocity (px/f) while it travels.
 */
export const Touch: React.FC<{ x: number; y: number; size: number; down: number; opacity: number; tap?: number; vx?: number; vy?: number }> = ({
  x,
  y,
  size,
  down,
  opacity,
  tap = -1,
  vx = 0,
  vy = 0,
}) => {
  if (opacity <= 0.001) return null;
  const speed = Math.hypot(vx, vy);
  const stretch = 1 + Math.min(0.55, speed / (size * 0.9));
  const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
  const s = size * (1 - 0.14 * down);
  const ringT = tap >= 0 ? clamp(tap / f60(18)) : 0;
  const ringO = tap >= 0 ? (1 - ringT) * 0.7 : 0;
  return (
    <>
      {ringO > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: size,
            height: size,
            borderRadius: '50%',
            border: `${Math.max(2, size * 0.04)}px solid ${C.white}`,
            opacity: ringO * opacity,
            transform: `translate(${x - size / 2}px, ${y - size / 2}px) scale(${1 + 0.9 * E.out(ringT)})`,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: s,
          height: s,
          borderRadius: '50%',
          background: `rgba(255,255,255,${0.22 + 0.14 * down})`,
          boxShadow: `inset 0 0 0 ${Math.max(2, size * 0.035)}px rgba(255,255,255,0.75), 0 ${size * 0.08}px ${size * 0.3}px rgba(0,0,0,0.35)`,
          opacity,
          transform: `translate(${x - s / 2}px, ${y - s / 2}px) rotate(${ang}deg) scale(${stretch}, ${1 / Math.sqrt(stretch)})`,
        }}
      />
    </>
  );
};

/** A tap at `at`: approach over 14 f, contact, lift and fade after `hold`. */
export const tapState = (f: number, at: number, hold = f60(8)) => {
  const inP = prog(f, at - f60(14), at, E.out);
  const down = press(f, at, hold);
  const out = prog(f, at + hold + f60(4), at + hold + f60(16), E.smooth);
  return { opacity: inP * (1 - out), down, tap: f >= at ? f - at : -1, lift: (1 - inP) * 0.35 };
};

// ---------------------------------------------------------------- diagonal skin wipe

/**
 * A line across the whole frame at `angle` (deg from horizontal), its offset `s` (px) along the
 * normal from the stage centre. Returns the clip polygon (local to a box) for the side ahead of
 * the line: where the new skin already shows.
 */
export const wipeClip = (box: { left: number; top: number }, st: Stage, angle: number, s: number) => {
  const a = (angle * Math.PI) / 180;
  const d = { x: Math.cos(a), y: Math.sin(a) };
  const n = { x: -d.y, y: d.x };
  const L = 6000;
  const c = { x: st.cx + n.x * s, y: st.cy + n.y * s };
  const pts = [
    { x: c.x - d.x * L, y: c.y - d.y * L },
    { x: c.x + d.x * L, y: c.y + d.y * L },
    { x: c.x + d.x * L - n.x * L, y: c.y + d.y * L - n.y * L },
    { x: c.x - d.x * L - n.x * L, y: c.y - d.y * L - n.y * L },
  ];
  return `polygon(${pts.map((p) => `${(p.x - box.left).toFixed(2)}px ${(p.y - box.top).toFixed(2)}px`).join(', ')})`;
};

/** The wipe's visible edge: a thin bright line across the whole frame. */
export const WipeLine: React.FC<{ st: Stage; angle: number; s: number; opacity: number }> = ({ st, angle, s, opacity }) => {
  if (opacity <= 0.001) return null;
  const a = (angle * Math.PI) / 180;
  const n = { x: -Math.sin(a), y: Math.cos(a) };
  const len = Math.hypot(st.w, st.h) * 1.2;
  const th = Math.max(3, 4 * st.u);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: len,
        height: th,
        background: C.white,
        opacity,
        transformOrigin: '50% 50%',
        transform: `translate(${st.cx + n.x * s - len / 2}px, ${st.cy + n.y * s - th / 2}px) rotate(${angle}deg)`,
      }}
    />
  );
};

/**
 * Wipe progress for a line that crosses the frame in `dur` frames with its midpoint (s = 0) on
 * `at`: offset s in px. Before the move the line waits off-frame on the start side.
 */
export const wipeOffset = (f: number, at: number, st: Stage, dur = f60(26)) => {
  const reach = Math.hypot(st.w, st.h) / 2 + 40;
  const t = prog(f, at - dur / 2, at + dur / 2, E.inOut);
  return mix(-reach, reach, t);
};

// ---------------------------------------------------------------- type

export type LineSpec = { text: string; at: number; from: 'left' | 'right' | 'up' | 'down'; out: number };

/**
 * A statement line: slams in from a side and stops dead on `at` (it arrives with speed on
 * E.contact), arrives in the accent and relaxes to white, leaves accelerating at `out`.
 */
export const Statement: React.FC<{ line: LineSpec; f: number; x: number; y: number; size: number; align?: 'left' | 'center'; dist?: number }> = ({
  line,
  f,
  x,
  y,
  size,
  align = 'center',
  dist,
}) => {
  const d = dist ?? size * 1.4;
  const inDur = f60(12);
  const p = prog(f, line.at - inDur, line.at, E.contact);
  const q = prog(f, line.out, line.out + f60(14), E.in);
  const fade = prog(f, line.out, line.out + f60(12), E.smooth);
  const op = clamp(p * 3) * (1 - fade);
  if (op <= 0.001) return null;
  const dir = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[line.from];
  // Horizontal slams travel the full distance; vertical ones end on arrive() (text snaps to whole px).
  const inT = line.from === 'left' || line.from === 'right' ? 1 - p : 1 - arrive(p);
  const dx = dir[0] * d * inT - dir[0] * d * 0.4 * q;
  const dy = dir[1] * d * inT + d * 0.25 * depart(q);
  const col = mixColor(C.accent, C.text, prog(f, line.at, line.at + f60(16), E.smooth));
  const blur = blurIn(p, 6);
  return (
    <div
      data-text={line.text}
      style={{
        ...typeStyle('display', size),
        position: 'absolute',
        left: 0,
        top: 0,
        color: col,
        opacity: op,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        transform: `translate(${x + dx}px, ${y + dy}px) translate(${align === 'center' ? '-50%' : '0'}, 0)`,
      }}
    >
      {line.text}
    </div>
  );
};

/** A small label (a layout's or skin's real name): rises 12 px into place, fades out. */
export const Label: React.FC<{ text: string; f: number; at: number; out: number; x: number; y: number; size: number; color?: string }> = ({
  text,
  f,
  at,
  out,
  x,
  y,
  size,
  color = C.mute,
}) => {
  const p = prog(f, at, at + f60(14), E.out);
  const q = prog(f, out, out + f60(10), E.smooth);
  const op = p * (1 - q);
  if (op <= 0.001) return null;
  return (
    <div
      data-text={text}
      style={{
        ...typeStyle('label', size),
        position: 'absolute',
        left: 0,
        top: 0,
        color,
        opacity: op,
        transform: `translate(${x}px, ${y + 12 * (1 - arrive(p))}px) translate(-50%, 0)`,
      }}
    >
      {text}
    </div>
  );
};

export { FONT, TYPE, hitPulse };
