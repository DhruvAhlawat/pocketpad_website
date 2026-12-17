// The ad's kit: the face-button palette, poster type with exact metrics, the physical phone, and
// the controller-part shapes the grounds are made of.
import React from 'react';
import { Img, staticFile, useVideoConfig } from 'remotion';
import './flex.css';
import metrics from './metrics.json';
import { clamp, E, mix, prog } from '../lib/anim';

// The four face buttons' own colours (app skin "Classic Colors"), with one darker tone each.
export const K = {
  Y: '#EBC933',
  Yd: '#D6B21C',
  X: '#2771ED',
  Xd: '#1A5ACB',
  B: '#D53633',
  Bd: '#B62723',
  A: '#3FA945',
  Ad: '#2F8F37',
  V: '#6F45DD', // the Aurora skin's violet
  Vd: '#5A33C2',
  ink: '#121214', // the app's own gamepad background, a touch deeper
  ink2: '#1E1E23',
  white: '#FFFFFF',
  edge: '#5E636C', // the phone's metal edge
  edgeDark: '#2B2E34',
};
/** Ground and its tone, with the type colour that reads on it. */
export type Ground = { bg: string; tone: string; type: string };
export const G: Record<'Y' | 'X' | 'B' | 'A' | 'V' | 'ink', Ground> = {
  Y: { bg: K.Y, tone: K.Yd, type: K.ink },
  X: { bg: K.X, tone: K.Xd, type: K.white },
  B: { bg: K.B, tone: K.Bd, type: K.white },
  A: { bg: K.A, tone: K.Ad, type: K.ink },
  V: { bg: K.V, tone: K.Vd, type: K.white },
  ink: { bg: K.ink, tone: K.ink2, type: K.Y },
};

export const useS = () => {
  const { width: w, height: h } = useVideoConfig();
  return { w, h, tall: h > w };
};

// ------------------------------------------------------------------ type

type Cut = keyof typeof metrics;
const VAR: Record<Cut, string> = { poster: '"wdth" 62, "wght" 900', text: '"wdth" 100, "wght" 700', black: '"wdth" 100, "wght" 900' };
const TRACK: Record<Cut, number> = { poster: -0.012, text: -0.012, black: -0.03 };

/** Width in em of a string (kerning off, tracking included). */
export const em = (t: string, cut: Cut = 'poster') =>
  t.split('').reduce((s, c) => s + ((metrics[cut].adv as Record<string, number>)[c] ?? 0.5) + TRACK[cut], 0) - TRACK[cut];
export const capOf = (fs: number, cut: Cut = 'poster') => fs * metrics[cut].cap;
/** Font size that makes a string exactly `w` wide. */
export const fit = (t: string, w: number, cut: Cut = 'poster') => w / em(t, cut);

/** One line; (x, y) is the top-left of its capital letters (or top-centre with align="center"). */
export const Line: React.FC<{ text: string; x: number; y: number; fs: number; color: string; cut?: Cut; style?: React.CSSProperties; align?: 'left' | 'center' }> = ({
  text,
  x,
  y,
  fs,
  color,
  cut = 'poster',
  style,
  align = 'left',
}) => {
  const m = metrics[cut];
  // The glyph box is asc+desc tall; its capitals start (asc - cap) below its top.
  const dy = (m.asc - m.cap) * fs;
  const w = em(text, cut) * fs;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        fontFamily: '"Archivo Flex"',
        fontVariationSettings: VAR[cut],
        fontKerning: 'none',
        fontSize: fs,
        lineHeight: `${(m.asc + m.desc) * fs}px`,
        letterSpacing: `${TRACK[cut]}em`,
        whiteSpace: 'pre',
        color,
        ...style,
        transform: `translate(${align === 'center' ? x - w / 2 : x}px, ${y - dy}px) ${style?.transform ?? ''}`,
      }}
    >
      {text}
    </div>
  );
};

/** Rows at one size, the largest at which every row fits `w`, stacked with `gap` between their capitals. */
export const stack = (rows: string[], w: number, gap: number, maxFs = 9999) => {
  let y = 0;
  const fs = Math.min(maxFs, ...rows.map((t) => fit(t, w)));
  const out = rows.map((t) => {
    const r = { t, fs, y };
    y += capOf(fs) + gap;
    return r;
  });
  return { rows: out, h: y - gap };
};

/** A poster block. Each row rises out of its own baseline, one after another, from `at`. */
export const Poster: React.FC<{ rows: string[]; x: number; y: number; w: number; gap?: number; color: string; f?: number; at?: number; step?: number; out?: number; maxFs?: number }> = ({
  rows,
  x,
  y,
  w,
  gap = 22,
  color,
  f = 999,
  at = -99,
  step = 4,
  out,
  maxFs,
}) => {
  const s = stack(rows, w, gap, maxFs);
  return (
    <>
      {s.rows.map((r, i) => {
        const p = prog(f, at + i * step, at + i * step + 12, E.out);
        const q = out === undefined ? 0 : prog(f, out + i * 2, out + i * 2 + 8, E.exit);
        const h = capOf(r.fs);
        const pad = r.fs * 0.06;
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, width: w + 4 * pad, height: h + 2 * pad, overflow: 'hidden', transform: `translate(${x - pad}px, ${y + r.y - pad}px)` }}>
            <Line text={r.t} x={pad} y={pad + (1 - p) * (h + pad * 2) - q * (h + pad * 2)} fs={r.fs} color={color} />
          </div>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ shapes (controller parts)

export const Disc: React.FC<{ x: number; y: number; r: number; color: string; style?: React.CSSProperties }> = ({ x, y, r, color, style }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: r * 2, height: r * 2, borderRadius: '50%', background: color, ...style, transform: `translate(${x - r}px, ${y - r}px) ${style?.transform ?? ''}` }} />
);
export const Ring: React.FC<{ x: number; y: number; r: number; t: number; color: string }> = ({ x, y, r, t, color }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: r * 2, height: r * 2, borderRadius: '50%', boxShadow: `inset 0 0 0 ${t}px ${color}`, transform: `translate(${x - r}px, ${y - r}px)` }} />
);
export const Box: React.FC<{ x: number; y: number; w: number; h: number; r?: number; color: string; rot?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, r = 0, color, rot = 0, children, style }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: r, background: color, transform: `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${rot}deg)`, ...style }}>{children}</div>
);
export const Plus: React.FC<{ x: number; y: number; s: number; color: string; rot?: number }> = ({ x, y, s, color, rot = 0 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${x - s / 2}px, ${y - s / 2}px) rotate(${rot}deg)` }}>
    <path d="M40 0 H60 Q66 0 66 6 V34 H94 Q100 34 100 40 V60 Q100 66 94 66 H66 V94 Q66 100 60 100 H40 Q34 100 34 94 V66 H6 Q0 66 0 60 V40 Q0 34 6 34 H34 V6 Q34 0 40 0 Z" fill={color} />
  </svg>
);

export const Fill: React.FC<{ color: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ color, children, style }) => (
  <div style={{ position: 'absolute', inset: 0, background: color, overflow: 'hidden', ...style }}>{children}</div>
);

// ------------------------------------------------------------------ the phone

export const AR = 915 / 412;
export const CAPW = 2745;
export const CAPH = 1236;
export type P = { x: number; y: number; long: number; land?: boolean; rx?: number; ry?: number; rz?: number; k?: number };

export const dims = (p: P) => {
  const sl = p.long;
  const ss = sl / AR;
  const bez = ss * 0.04;
  const land = p.land ?? true;
  const sw = land ? sl : ss;
  const sh = land ? ss : sl;
  return { sw, sh, bez, bw: sw + 2 * bez, bh: sh + 2 * bez, r: ss * 0.12 };
};

/** Stage position of a capture pixel on a flat phone (no rx / ry), including its roll and scale. */
export const capAt = (p: P, cx: number, cy: number) => {
  const d = dims(p);
  const land = p.land ?? true;
  const k = p.k ?? 1;
  const lx = ((cx / (land ? CAPW : CAPH)) * d.sw - d.sw / 2) * k;
  const ly = ((cy / (land ? CAPH : CAPW)) * d.sh - d.sh / 2) * k;
  const a = ((p.rz ?? 0) * Math.PI) / 180;
  return { x: p.x + lx * Math.cos(a) - ly * Math.sin(a), y: p.y + lx * Math.sin(a) + ly * Math.cos(a), unit: (d.sw / (land ? CAPW : CAPH)) * k };
};

const LAYERS = 9;
/** A phone with a real edge: a stack of plates in 3D, the app's capture on the front, a flat printed shadow. */
export const Phone: React.FC<{ p: P; src?: string; shadow?: string; children?: React.ReactNode; off?: [number, number] }> = ({ p, src, shadow, children, off = [0.05, 0.07] }) => {
  const d = dims(p);
  const depth = Math.min(d.sw, d.sh) * 0.09;
  const persp = Math.max(d.bw, d.bh) * 2.6;
  const rot = `rotateX(${p.rx ?? 0}deg) rotateY(${p.ry ?? 0}deg) rotateZ(${p.rz ?? 0}deg)`;
  const k = p.k ?? 1;
  const base: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: d.bw, height: d.bh, borderRadius: d.r + d.bez };
  const short = Math.min(d.bw, d.bh);
  return (
    <>
      {shadow && (
        <div
          style={{
            ...base,
            background: shadow,
            transform: `translate(${p.x - d.bw / 2 + short * off[0] * 2 * k}px, ${p.y - d.bh / 2 + short * off[1] * 2 * k}px) perspective(${persp}px) ${rot} scale(${k})`,
          }}
        />
      )}
      <div style={{ ...base, transformStyle: 'preserve-3d', transform: `translate(${p.x - d.bw / 2}px, ${p.y - d.bh / 2}px) perspective(${persp}px) ${rot} scale(${k})` }}>
        {Array.from({ length: LAYERS }, (_, i) => (
          <div
            key={i}
            style={{
              ...base,
              background: i === 0 || i === LAYERS - 1 ? K.edgeDark : K.edge,
              transform: `translateZ(${-depth + (depth * i) / (LAYERS - 1)}px)`,
            }}
          />
        ))}
        <div style={{ ...base, background: '#060607', transform: 'translateZ(0.5px)', boxShadow: `inset 0 0 0 ${Math.max(1.5, d.bez * 0.14)}px #3D4148` }}>
          <div style={{ position: 'absolute', left: d.bez, top: d.bez, width: d.sw, height: d.sh, borderRadius: d.r, overflow: 'hidden', background: '#000' }}>
            {src && <Img src={staticFile(`app/${src}`)} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} />}
            {children}
          </div>
        </div>
      </div>
    </>
  );
};

/** A touch: one plain white dot, slightly smaller while pressed. */
export const Touch: React.FC<{ x: number; y: number; r: number; down?: number; o?: number }> = ({ x, y, r, down = 1, o = 1 }) =>
  o <= 0.01 ? null : <Disc x={x} y={y} r={r * (1 - 0.18 * down)} color="rgba(255,255,255,0.92)" style={{ opacity: o, boxShadow: '0 4px 18px rgba(0,0,0,0.35)' }} />;

/** Pop: up from nothing with a small overshoot, settled by about 14 f. */
export const pop = (t: number) => {
  if (t < 0) return 0;
  const u = t / 60;
  return clamp(1 - Math.exp(-u * 24) * Math.cos(u * 26), 0, 1.2);
};
/** A bump on a beat: 1 at the hit, decaying. */
export const bump = (f: number, every = 30, tau = 7) => Math.exp(-(((f % every) + every) % every) / tau);

/** The face-button transition: the button's colour grows from (x, y) until it floods the frame on `at`. */
export const Flood: React.FC<{ f: number; at: number; dur?: number; x: number; y: number; r0: number; color: string }> = ({ f, at, dur = 18, x, y, r0, color }) => {
  const s = useS();
  const t = prog(f, at - dur, at - 1, E.exit);
  if (f < at - dur) return null;
  const far = Math.max(Math.hypot(x, y), Math.hypot(s.w - x, y), Math.hypot(x, s.h - y), Math.hypot(s.w - x, s.h - y)) + 20;
  return <Disc x={x} y={y} r={mix(r0, far, t)} color={color} />;
};
