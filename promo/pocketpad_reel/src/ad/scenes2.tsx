// Scenes 4-11: layouts and skins popping on the beat, the editor, mouse and keyboard, remotes,
// Bluetooth and Wi-Fi, the sixteen phones, and the four quadrants that become the icon's buttons.
import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { wipeClip, WipeLine, wipeOffset } from '../components/kit';
import { EDITOR, SPOTS, TYPE_OPEN_FRAMES, TYPED } from '../data';
import { clamp, E, lmix, mix, prog } from '../lib/anim';
import { mixColor } from '../lib/color';
import { Box, capAt, capOf, Disc, em, Fill, fit, G, Ground, K, Line, P, Phone, pop, Poster, Ring, Touch, useS } from './kit';
import { ANGLE, wipeStage } from './scenes1';
import { AT, GRID_AT } from './time';

// ---------------------------------------------------------------- 4. controller layouts

// One layout every two beats: a flat ground, one phone, its name.
const SHOWS: { profile: string; skin: string; name: string; g: Ground }[] = [
  { profile: 'ps_full', skin: 'skin_classic', name: 'PLAYSTATION STYLE', g: G.X },
  { profile: 'racing', skin: 'skin_red', name: 'RACING', g: G.Y },
  { profile: 'mario_dpad', skin: 'skin_golden', name: 'CLASSIC', g: G.B },
  { profile: 'xbox_full', skin: 'skin_classic', name: 'XBOX STYLE', g: G.A },
];
const HEAD = (tall: boolean) => ({ y: tall ? 372 : 84, fs: tall ? fit('CONTROLLER LAYOUTS', 900) : 92 });
const NAME = (tall: boolean) => ({ y: tall ? 1216 : 898, fs: tall ? 96 : 84 });
const hero = (s: { w: number; tall: boolean }): P => ({ x: s.w / 2, y: s.tall ? 850 : 540, long: s.tall ? 960 : 1240 });

export const Layouts: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const n = AT.pops.filter((a) => f >= a).length - 1;
  const sh = SHOWS[n];
  const t = f - AT.pops[n];
  // Pops in on the downbeat, then drifts very slightly larger: still enough to read.
  const p: P = { ...hero(s), k: mix(0.82, 1, pop(t + 2)) * (1 + 0.02 * prog(t, 0, 120, E.linear)) };
  const h = HEAD(s.tall);
  const nm = NAME(s.tall);
  return (
    <Fill color={sh.g.bg}>
      <Line text="CONTROLLER LAYOUTS" x={s.w / 2} y={h.y} fs={h.fs} color={sh.g.type} align="center" />
      <Phone p={p} src={`pad/${sh.profile}__${sh.skin}.png`} shadow={sh.g.tone} off={[0.03, 0.04]} />
      <Line text={sh.name} x={s.w / 2} y={nm.y} fs={nm.fs} color={sh.g.type} align="center" />
    </Fill>
  );
};

// ---------------------------------------------------------------- 5. controller skins

const SKINS: { skin: string; name: string; g: Ground }[] = [
  { skin: 'skin_aurora', name: 'AURORA', g: G.V },
  { skin: 'skin_golden', name: 'GOLDEN TRIM', g: G.ink },
  { skin: 'skin_metal', name: 'CHROME STEEL', g: G.B },
  { skin: 'skin_classic', name: 'CLASSIC', g: G.X },
];
/** Skins change every beat, so their diagonal line crosses faster. */
const SW = 12;
const SkinsAt: React.FC<{ n: number; f: number }> = ({ n, f }) => {
  const s = useS();
  const sk = SKINS[n];
  const h = HEAD(s.tall);
  const nm = NAME(s.tall);
  const p: P = { ...hero(s), k: mix(0.82, 1, pop(f + 2)) * (1 + 0.02 * prog(f, 0, 240, E.linear)) };
  return (
    <Fill color={sk.g.bg}>
      <Line text="CONTROLLER SKINS" x={s.w / 2} y={h.y} fs={h.fs} color={sk.g.type} align="center" />
      <Phone p={p} src={`pad/ps_full__${sk.skin}.png`} shadow={sk.g.tone} off={[0.03, 0.04]} />
      <Line text={sk.name} x={s.w / 2} y={nm.y} fs={nm.fs} color={sk.g.type} align="center" />
    </Fill>
  );
};
export const Skins: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const st = wipeStage(s);
  return (
    <>
      <SkinsAt n={0} f={f} />
      {AT.wipes.map((w, i) => {
        if (f < w - SW / 2) return null;
        const on = f <= w + SW / 2;
        const off = wipeOffset(f, w, st, SW);
        return (
          <React.Fragment key={w}>
            <div style={{ position: 'absolute', inset: 0, clipPath: on ? wipeClip({ left: 0, top: 0 }, st, ANGLE, off) : undefined }}>
              <SkinsAt n={i + 1} f={f} />
            </div>
            {on && <WipeLine st={st} angle={ANGLE} s={off} opacity={1} />}
          </React.Fragment>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- 6. make your own layout

const MOVES = EDITOR.filter((e) => e.phase === 'move');
const DOWN = EDITOR.find((e) => e.phase === 'move-down')!;
const UP = EDITOR.find((e) => e.phase === 'move-up')!;
export const Edit: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const g = G.Y;
  const rest: P = s.tall ? { x: 540, y: 960, long: 1000 } : { x: 1220, y: 500, long: 1150 };
  const p: P = { ...rest, k: mix(0.7, 1, pop(f + 3)) };
  const i = Math.max(0, Math.min(MOVES.length - 1, Math.round(((f - AT.grab) / (AT.drop - AT.grab)) * (MOVES.length - 1))));
  const fr = f > AT.drop ? UP : f < AT.grab ? DOWN : MOVES[i];
  const src = f < AT.grab - 4 ? 'editor/selected.png' : fr.file;
  const th = capAt(rest, fr.x, fr.y);
  const u = capAt(rest, 0, 0).unit;
  const dx = (fr.x - DOWN.x) * u;
  const dy = (fr.y - DOWN.y) * u;
  const inP = prog(f, AT.grab - 14, AT.grab - 2, E.out);
  const out = prog(f, AT.drop + 8, AT.drop + 18, E.exit);
  // "LAYOUT" sits in the editor's own selection frame and is dragged by the same finger.
  const t = 'LAYOUT';
  const lw = s.tall ? em('LAYOUT') * fit('MAKE YOUR OWN', 900) : 470;
  const fs = fit(t, lw);
  const h = capOf(fs);
  const bx = s.tall ? 90 : 90;
  const by = s.tall ? 372 : 640;
  const pad = 26;
  const drag = { x: clamp(dx, 0, 400) * (s.tall ? 1.6 : 0.3), y: dy * 0.25 };
  return (
    <Fill color={g.bg}>
      {s.tall ? <Poster rows={['MAKE YOUR OWN']} x={90} y={216} w={900} color={g.type} f={f} at={-20} /> : <Poster rows={['MAKE', 'YOUR', 'OWN']} x={90} y={176} w={400} gap={30} maxFs={fit('LAYOUT', 470)} color={g.type} f={f} at={-20} />}
      <Phone p={p} src={src} shadow={g.tone} off={[0.05, 0.07]} />
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${drag.x}px, ${drag.y}px)` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: lw + 2 * pad, height: h + 2 * pad, boxShadow: `inset 0 0 0 6px ${K.X}`, transform: `translate(${bx - pad}px, ${by - pad}px)` }} />
        {[0, 1].flatMap((a) => [0, 1].map((b) => <Disc key={`${a}${b}`} x={bx - pad + a * (lw + 2 * pad)} y={by - pad + b * (h + 2 * pad)} r={17} color={K.X} style={{ boxShadow: `inset 0 0 0 5px ${K.white}` }} />))}
        <Line text={t} x={bx} y={by} fs={fs} color={g.type} />
      </div>
      <Touch x={th.x} y={th.y + (1 - inP) * 120} r={s.tall ? 46 : 52} down={f >= AT.grab - 2 && f < AT.drop + 4 ? 1 : 0} o={Math.min(1, inP * 1.5) * (1 - out)} />
    </Fill>
  );
};

// ---------------------------------------------------------------- 7. mouse and keyboard

export const KEY_AT = TYPED.split('').map((_, i) => Math.round(mix(AT.keys[0], AT.keys[1], i / (TYPED.length - 1))));
/** Stills of the owner's own recordings, with the part of each that is shown. */
const GAMES = [
  { src: 'ad/g_race.jpg', x: 185, y: 84, w: 530 },
  { src: 'ad/g_rpg.jpg', x: 190, y: 40, w: 560 },
];
const Tv: React.FC<{ x: number; y: number; w: number; cur: { x: number; y: number }; focus: number; typed: string; caret: boolean; tone: string }> = ({ x, y, w, cur, focus, typed, caret, tone }) => {
  const bez = w * 0.014;
  const sw = w - 2 * bez;
  const sh = (sw * 9) / 16;
  const h = sh + 2 * bez;
  const fh = sh * 0.13;
  return (
    <>
      <Box x={x + w * 0.02} y={y + w * 0.03} w={w} h={h} color={tone} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#0A0A0B', transform: `translate(${x - w / 2}px, ${y - h / 2}px)` }}>
        <div style={{ position: 'absolute', left: bez, top: bez, width: sw, height: sh, background: '#1B1C20', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: sw * 0.06, top: sh * 0.09, width: sw * 0.62, height: fh, background: focus > 0.5 ? K.white : '#33353B', borderRadius: fh / 2 }}>
            <div style={{ position: 'absolute', left: fh * 0.5, top: 0, lineHeight: `${fh}px`, fontFamily: '"Archivo Flex"', fontVariationSettings: '"wdth" 100, "wght" 700', fontSize: fh * 0.5, color: focus > 0.5 ? K.ink : '#A7AAB3', whiteSpace: 'pre' }}>
              {typed || (focus > 0.5 ? '' : 'Search')}
              {caret && <span style={{ display: 'inline-block', width: 5, height: fh * 0.56, background: K.ink, marginLeft: 4, transform: `translateY(${fh * 0.1}px)` }} />}
            </div>
          </div>
          {GAMES.map((gm, i) => (
            <div key={gm.src} style={{ position: 'absolute', left: sw * 0.06 + i * sw * 0.45, top: sh * 0.31, width: sw * 0.43, height: sh * 0.37, overflow: 'hidden', borderRadius: 12, background: '#000' }}>
              <Img src={staticFile(gm.src)} style={{ position: 'absolute', left: 0, top: 0, width: 960, height: 400, transformOrigin: '0 0', transform: `scale(${(sw * 0.43) / gm.w}) translate(${-gm.x}px, ${-gm.y}px)` }} />
            </div>
          ))}
          {[K.B, K.Y, K.A, K.X].map((c, i) => (
            <div key={c} style={{ position: 'absolute', left: sw * 0.06 + i * sw * 0.225, top: sh * 0.73, width: sw * 0.205, height: sh * 0.2, background: c, borderRadius: 12 }} />
          ))}
          {!typed && <svg width={w * 0.05} height={w * 0.066} viewBox="0 0 34 46" style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${cur.x * sw}px, ${cur.y * sh}px)` }}>
            <path d="M2 2 L2 38 L11 29 L18 44 L24 41 L17 27 L30 27 Z" fill={K.white} stroke="#000" strokeWidth={3} strokeLinejoin="round" />
          </svg>}
        </div>
      </div>
    </>
  );
};
const spot = (list: { label: string; x: number; y: number; w: number; h: number }[], label: string) => list.find((q) => q.label === label)!;
export const Mouse: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const g = f < AT.type ? G.A : G.X;
  const p: P = s.tall ? { x: 540, y: 1410, long: 760, land: false } : { x: 1590, y: 560, long: 900, land: false, rz: 0 };
  const q = prog(f, AT.glide[0], AT.glide[1], E.inOut);
  const th = capAt(p, mix(820, 400, q), mix(1480, 760, q));
  const cur = { x: mix(0.8, 0.22, q), y: mix(0.78, 0.12, q) };
  const btn = spot(SPOTS.universal, 'Type on PC');
  const tb = capAt(p, btn.x + btn.w / 2, btn.y + btn.h / 2);
  const to = prog(f, AT.click + 6, AT.type - 2, E.inOut);
  const inP = prog(f, 4, AT.glide[0], E.out);
  const out = prog(f, AT.type + 8, AT.type + 18, E.exit);
  const n = KEY_AT.filter((k) => f >= k).length;
  let src = 'remote/universal_full__skin_classic.png';
  if (f > AT.type) src = `type/open_${String(Math.min(TYPE_OPEN_FRAMES - 1, f - AT.type - 1)).padStart(3, '0')}.png`;
  if (n > 0) src = `type/text_${String(n).padStart(3, '0')}.png`;
  const focus = prog(f, AT.click, AT.click + 4, E.ui);
  const rows1 = s.tall ? ['NOT JUST GAMES', 'MOUSE AND KEYBOARD TOO'] : ['NOT JUST GAMES', 'MOUSE AND KEYBOARD TOO'];
  const rows2 = ['CONTROL YOUR PC OR TV', 'WITH YOUR PHONE'];
  const rows = f < AT.type ? rows1 : rows2;
  const w = s.tall ? 900 : 1120;
  return (
    <Fill color={g.bg}>
      <Poster rows={rows} x={s.tall ? 90 : 110} y={s.tall ? 200 : 78} w={w} gap={24} color={g.type} f={f} at={f < AT.type ? 0 : AT.type} maxFs={s.tall ? 156 : 150} />
      <Tv x={s.tall ? 540 : 670} y={s.tall ? 745 : 690} w={s.tall ? 930 : 1120} cur={cur} focus={focus} typed={TYPED.slice(0, n)} caret={focus > 0.5 && (n > 0 || Math.floor(f / 15) % 2 === 0)} tone={mixColor(g.tone, K.ink, 0.25)} />
      <Phone p={p} src={src} shadow={mixColor(g.tone, K.ink, 0.25)} off={[0.06, 0.05]} />
      <Touch x={mix(th.x, tb.x, to)} y={mix(th.y, tb.y, to) + (1 - inP) * 120} r={s.tall ? 36 : 42} down={(f >= AT.glide[0] && f <= AT.glide[1]) || Math.abs(f - AT.click) < 4 || Math.abs(f - AT.type) < 5 ? 1 : 0} o={Math.min(1, inP * 1.5) * (1 - out)} />
    </Fill>
  );
};

// ---------------------------------------------------------------- 8. remotes

export const Remotes: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const st = wipeStage(s);
  const open = prog(f, 0, 14, E.out);
  const angle = s.tall ? -26 : -64;
  const a = (angle * Math.PI) / 180;
  const half = (side: 1 | -1) => {
    const d = { x: Math.cos(a), y: Math.sin(a) };
    const n = { x: -d.y * side, y: d.x * side };
    const L = 5000;
    const c = { x: st.cx, y: s.tall ? 860 : st.cy };
    const pts = [
      [c.x - d.x * L, c.y - d.y * L],
      [c.x + d.x * L, c.y + d.y * L],
      [c.x + d.x * L + n.x * L, c.y + d.y * L + n.y * L],
      [c.x - d.x * L + n.x * L, c.y - d.y * L + n.y * L],
    ];
    return `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(',')})`;
  };
  const arr = AT.arrive.map((t) => prog(f, t - 8, t + 14, E.out));
  const P1: P = s.tall ? { x: 350, y: 640, long: 1060, land: false, rz: -5 } : { x: 620, y: 600, long: 960, land: false, rz: -5 };
  const P2: P = s.tall ? { x: 740, y: 1210, long: 1060, land: false, rz: 5 } : { x: 1290, y: 520, long: 960, land: false, rz: 5 };
  return (
    <Fill color={G.X.bg}>
      <div style={{ position: 'absolute', inset: 0, clipPath: half(-1), transform: `translate(0, ${(1 - open) * -200}px)` }}>
        <Fill color={G.B.bg}>
          <Phone p={{ ...P1, x: P1.x - (1 - arr[0]) * 900 }} src="remote/tv_remote_full__skin_classic.png" shadow="#8E1B18" off={[0.07, 0.05]} />
          {s.tall ? <Poster rows={['TV', 'REMOTE']} x={650} y={250} w={340} color={K.white} f={f} at={10} maxFs={230} gap={20} /> : <Poster rows={['TV', 'REMOTE']} x={90} y={150} w={260} color={K.white} f={f} at={10} gap={20} />}
        </Fill>
      </div>
      <div style={{ position: 'absolute', inset: 0, clipPath: half(1) }}>
        <Fill color={G.Y.bg}>
          <Phone p={{ ...P2, x: P2.x + (1 - arr[1]) * 900 }} src="remote/slide_controller__skin_classic.png" shadow={G.Y.tone} off={[0.07, 0.05]} />
          {s.tall ? <Poster rows={['SLIDE', 'CONTROLLER']} x={60} y={1230} w={390} color={K.ink} f={f} at={22} gap={20} /> : <Poster rows={['SLIDE', 'CONTROLLER']} x={1545} y={730} w={310} color={K.ink} f={f} at={22} gap={20} />}
        </Fill>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 5000, height: 10, background: K.ink, transformOrigin: '50% 50%', transform: `translate(${st.cx - 2500}px, ${(s.tall ? 860 : st.cy) - 5}px) rotate(${angle}deg)` }} />
    </Fill>
  );
};

// ---------------------------------------------------------------- 9. Bluetooth, Wi-Fi

export const Links: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const bt = f < AT.wifi;
  const t = bt ? f : f - AT.wifi;
  const g = bt ? G.X : G.A;
  const rows = bt ? ['BLUETOOTH', 'NOTHING TO INSTALL'] : ['WI-FI', 'UP TO 16 PHONES'];
  const k = pop(t + 3);
  const p: P = s.tall
    ? bt
      ? { x: 540, y: 1330, long: 1560, land: false, rz: -5, ry: 10, k: mix(0.75, 1, k) }
      : { x: 540, y: 1120, long: 960, land: true, rz: 4, rx: 10, ry: -10, k: mix(0.75, 1, k) }
    : bt
      ? { x: 1400, y: 800, long: 1400, land: false, rz: 6, ry: -12, k: mix(0.75, 1, k) }
      : { x: 1370, y: 560, long: 920, land: true, rz: -5, rx: 10, ry: -12, k: mix(0.75, 1, k) };
  const st = stackH(rows, s.tall ? 900 : 680);
  return (
    <Fill color={g.bg}>
      <Ring x={p.x} y={p.y} r={mix(300, 1500, prog(t, 0, 56, E.outSoft))} t={mix(130, 20, prog(t, 0, 56, E.outSoft))} color={g.tone} />
      <Poster rows={rows} x={s.tall ? 90 : 100} y={s.tall ? 226 : 540 - st / 2} w={s.tall ? 900 : 680} gap={28} color={g.type} f={t} at={-3} />
      <Phone p={p} src={bt ? 'connect/bt_pairing.png' : 'pad/xbox_full__skin_classic.png'} shadow={mixColor(g.tone, K.ink, 0.3)} off={[0.06, 0.06]} />
    </Fill>
  );
};
const stackH = (rows: string[], w: number) => {
  const fs = Math.min(...rows.map((r) => fit(r, w)));
  return rows.length * capOf(fs) + (rows.length - 1) * 28;
};

// ---------------------------------------------------------------- 10. sixteen phones

const PROFILES = ['ps_full', 'racing', 'mario_dpad', 'xbox_full'];
const GRID_SKINS = ['skin_classic', 'skin_golden', 'skin_aurora', 'skin_red', 'skin_metal', 'skin_ocean', 'skin_neon_grid', 'skin_classic'];
export const QUADS = [K.X, K.B, K.Y, K.A];
const QTONE = [K.Xd, K.Bd, K.Yd, K.Ad];
/** Slot of phone i: one per quadrant in turn, so the four colours fill together. */
const gridPose = (i: number, s: { w: number; h: number; tall: boolean }): P => {
  const quad = i % 4;
  const n = Math.floor(i / 4);
  const qx = quad % 2 ? 1 : 0;
  const qy = quad > 1 ? 1 : 0;
  if (s.tall) return { x: s.w * (0.25 + 0.5 * qx), y: s.h * (0.5 * qy) + 148 + n * 222, long: 416 };
  return { x: s.w * (0.5 * qx) + 250 + (n % 2) * 460, y: s.h * (0.5 * qy) + 145 + Math.floor(n / 2) * 250, long: 410 };
};
export const gridSrc = (i: number) => `pad/${PROFILES[(i + Math.floor(i / 4)) % 4]}__${GRID_SKINS[(i * 3 + Math.floor(i / 4)) % 8]}.png`;

const Quadrants: React.FC = () => {
  const s = useS();
  return (
    <>
      {QUADS.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: (i % 2) * (s.w / 2), top: (i > 1 ? 1 : 0) * (s.h / 2), width: s.w / 2, height: s.h / 2, background: c }} />
      ))}
    </>
  );
};
export const Grid: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const n = GRID_AT.filter((a) => f >= a).length;
  const last = f - GRID_AT[Math.max(0, n - 1)];
  const num = String(n);
  const r = s.tall ? 112 : 104;
  const fs = fit('16', r * 1.1);
  return (
    <Fill color={K.ink}>
      <Quadrants />
      {GRID_AT.map((a, i) => {
        const t = f - a;
        if (t < 0) return null;
        const p = gridPose(i, s);
        return <Phone key={i} p={{ ...p, k: mix(0.2, 1, pop(t + 2)) }} src={gridSrc(i)} shadow={QTONE[i % 4]} off={[0.03, 0.04]} />;
      })}
      <Disc x={s.w / 2} y={s.h / 2} r={r * (1 + 0.1 * Math.exp(-last / 4))} color={K.ink} />
      <Line text={num} x={s.w / 2} y={s.h / 2 - capOf(fs) / 2} fs={fs} color={K.white} align="center" />
    </Fill>
  );
};

// ---------------------------------------------------------------- 11. the icon

/** The icon's four face buttons, in its 512 px square, and their colour there (branding/pocketpad_icon). */
const ICON_GREEN = '#1CD760';
const DOTS = [
  { x: 308.7, y: 142.1, c: ICON_GREEN },
  { x: 334.4, y: 116.3, c: ICON_GREEN },
  { x: 334.4, y: 167.9, c: ICON_GREEN },
  { x: 360.2, y: 142.1, c: ICON_GREEN },
];

// Store badges: black, a thin grey edge, the store's mark, a small line over the store's name.
const PlayMark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="3.4 2 18.4 20" style={{ display: 'block' }}>
    <path d="M4.2 2.4 13.8 12l-9.6 9.6c-.3-.2-.5-.6-.5-1.1V3.5c0-.5.2-.9.5-1.1z" fill="#2B8CF0" />
    <path d="M14.9 13.1l2.4 2.4-11 6.3 8.6-8.7z" fill="#EA4335" />
    <path d="M18.4 9l2.7 1.6c.8.5.8 1.8 0 2.3l-2.7 1.6-2.6-2.5 2.6-3z" fill="#FBBC04" />
    <path d="M6.3 2.2l11 6.3-2.4 2.4-8.6-8.7z" fill="#34A853" />
  </svg>
);
const AppleMark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
    <path
      fill="#fff"
      d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
    />
  </svg>
);
export type Store = { mark: 'play' | 'apple'; small: string; big: string };
export const STORES: Store[] = [
  { mark: 'play', small: 'GET IT ON', big: 'Google Play' },
  { mark: 'apple', small: 'Download on the', big: 'App Store' },
];
export const badgeGeo = (st: Store, h: number) => {
  const logo = h * 0.56;
  const pad = h * 0.2;
  const tx = pad + logo + h * 0.16;
  const smallFs = h * 0.2;
  const bigFs = h * 0.4;
  const w = tx + Math.max(em(st.small, 'text') * smallFs, em(st.big, 'text') * bigFs) + pad * 1.2;
  return { logo, pad, tx, smallFs, bigFs, w };
};
/** One store badge; (x, y) is its top-left corner. */
export const Badge: React.FC<{ st: Store; x: number; y: number; h: number; p: number }> = ({ st, x, y, h, p }) => {
  const g = badgeGeo(st, h);
  const k = p <= 0 ? 0 : pop(p * 18);
  const smallCap = capOf(g.smallFs, 'text');
  const bigCap = capOf(g.bigFs, 'text');
  const top = (h - (smallCap + h * 0.1 + bigCap)) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: g.w, height: h, borderRadius: h * 0.17, background: '#000', boxShadow: `inset 0 0 0 ${Math.max(2, h * 0.018)}px #A6A6A6`, transformOrigin: '50% 50%', transform: `translate(${x}px, ${y}px) scale(${k})` }}>
      <div style={{ position: 'absolute', left: g.pad, top: (h - g.logo) / 2 - (st.mark === 'apple' ? h * 0.03 : 0) }}>{st.mark === 'play' ? <PlayMark size={g.logo} /> : <AppleMark size={g.logo} />}</div>
      <Line text={st.small} cut="text" x={g.tx} y={top} fs={g.smallFs} color="#fff" />
      <Line text={st.big} cut="text" x={g.tx} y={top + smallCap + h * 0.1} fs={g.bigFs} color="#fff" />
    </div>
  );
};

export const End: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const tile = s.tall ? 400 : 330;
  const slide = prog(f, AT.word - 6, AT.word + 16, E.inOut);
  const wm = 'PocketPad';
  const wmFs = s.tall ? fit(wm, 900, 'black') : 190;
  const wmW = em(wm, 'black') * wmFs;
  const gap = 60;
  const home = { x: s.w / 2, y: s.tall ? 780 : 500 };
  const fin = s.tall ? { x: 540, y: 560 } : { x: s.w / 2 - (tile + gap + wmW) / 2 + tile / 2, y: 470 };
  const c = { x: mix(home.x, fin.x, slide), y: mix(home.y, fin.y, slide) };
  const k = f < 22 ? 0 : mix(0, 1, pop(f - 22));
  const fly = prog(f, 4, AT.icon, E.whip);
  const u = tile / 512;
  const bh = s.tall ? 128 : 112;
  const bGap = s.tall ? 28 : 30;
  const bW = STORES.map((st) => badgeGeo(st, bh).w);
  const wmX = s.tall ? 90 : fin.x + tile / 2 + gap;
  const wmY = s.tall ? fin.y + tile / 2 + 110 : fin.y - tile / 2 + 6;
  // Under the name: what it is, then how it connects. The wide lockup is as tall as the icon.
  const what = 'Remote Controller';
  const how = 'Bluetooth and Wi-Fi support';
  const whatFs = s.tall ? 96 : 92;
  const howFs = s.tall ? 66 : 62;
  const whatY = wmY + capOf(wmFs, 'black') + (s.tall ? 64 : 46);
  const howY = s.tall ? whatY + capOf(whatFs, 'text') + 50 : fin.y + tile / 2 - 10 - capOf(howFs, 'text');
  const whatP = prog(f, AT.cta - 4, AT.cta + 8, E.out);
  const howP = prog(f, AT.cta + 2, AT.cta + 14, E.out);
  const ctaY = s.tall ? howY + capOf(howFs, 'text') + 110 : fin.y + tile / 2 + 70;
  const bX0 = s.tall ? 540 - (bW[0] + bGap + bW[1]) / 2 : wmX;

  return (
    <Fill color={K.ink}>
      {f >= AT.icon - 4 && <Disc x={home.x} y={home.y} r={lmix(tile * 0.5, Math.hypot(s.w, s.h) * 0.62, prog(f, AT.icon - 5, AT.icon + 7, E.out))} color={G.Y.bg} />}
      <Ring x={s.w / 2} y={home.y} r={lmix(200, s.tall ? 900 : 860, prog(f, AT.icon - 2, AT.icon + 70, E.outSoft))} t={f < AT.icon - 2 ? 0 : 120} color={G.Y.tone} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: tile, height: tile, borderRadius: tile * 0.23, background: f < AT.icon ? 'transparent' : G.Y.tone, transform: `translate(${c.x - tile / 2 + 18}px, ${c.y - tile / 2 + 22}px) scale(${k})` }} />
      <Img src={staticFile('brand/icon.png')} style={{ position: 'absolute', left: 0, top: 0, width: tile, height: tile, borderRadius: tile * 0.23, transform: `translate(${c.x - tile / 2}px, ${c.y - tile / 2}px) scale(${k})` }} />
      {/* The four quadrants shrink into discs and land on the icon's own four buttons. */}
      {f <= AT.icon + 4 &&
        QUADS.map((col, i) => {
          const qx = i % 2;
          const qy = i > 1 ? 1 : 0;
          const d = DOTS[i];
          const tx = home.x - tile / 2 + d.x * u;
          const ty = home.y - tile / 2 + d.y * u;
          const w = lmix(s.w / 2, 31 * u, fly);
          const h = lmix(s.h / 2, 31 * u, fly);
          const x = mix(s.w * (0.25 + 0.5 * qx), tx, fly);
          const y = mix(s.h * (0.25 + 0.5 * qy), ty, fly);
          const round = prog(f, 4, 18, E.out);
          return <div key={i} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: mix(0, Math.max(w, h) / 2, round), background: mixColor(col, d.c, prog(f, 22, AT.icon, E.smooth)), transform: `translate(${x - w / 2}px, ${y - h / 2}px)` }} />;
        })}
      {f < 12 &&
        GRID_AT.map((_, i) => {
          const p = gridPose(i, s);
          const q = prog(f, 0, 11, E.in);
          const qx = s.w * (0.25 + 0.5 * (i % 2));
          const qy = s.h * (0.25 + 0.5 * (i % 4 > 1 ? 1 : 0));
          return <Phone key={i} p={{ ...p, x: mix(p.x, qx, q), y: mix(p.y, qy, q), k: 1 - q * 0.96 }} src={gridSrc(i)} />;
        })}
      {slide > 0 && (
        <div style={{ position: 'absolute', inset: 0, clipPath: s.tall ? `inset(${c.y + tile / 2 + 10}px 0 0 0)` : `inset(0 0 0 ${c.x + tile / 2 + 10}px)` }}>
          <Line text={wm} cut="black" x={s.tall ? wmX : mix(c.x - wmW / 2, wmX, slide)} y={s.tall ? mix(c.y - 60, wmY, slide) : wmY} fs={wmFs} color={K.ink} />
        </div>
      )}
      <Line text={what} cut="text" x={s.tall ? 540 : wmX + 6} y={whatY + (1 - whatP) * 40} fs={whatFs} color={K.ink} align={s.tall ? 'center' : 'left'} style={{ opacity: clamp(whatP * 2) }} />
      <Line text={how} cut="text" x={s.tall ? 540 : wmX + 6} y={howY + (1 - howP) * 40} fs={howFs} color={K.ink} align={s.tall ? 'center' : 'left'} style={{ opacity: clamp(howP * 2) }} />
      {STORES.map((st, i) => (
        <Badge key={st.mark} st={st} x={bX0 + (i ? bW[0] + bGap : 0)} y={ctaY} h={bh} p={prog(f, AT.cta + 12 + i * 6, AT.cta + 30 + i * 6, E.linear)} />
      ))}
    </Fill>
  );
};
