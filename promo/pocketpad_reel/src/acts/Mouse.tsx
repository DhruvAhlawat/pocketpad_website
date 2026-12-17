// ACT 7 - mouse and keyboard on a TV. The Universal layout drives a TV across the room: a thumb
// drags on the mousepad and the cursor glides to the search field, a tap clicks it, "Type on PC"
// opens the app's own Type sheet, and every letter typed on the phone appears on the TV.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from '../brand/tokens';
import { Label, Phone, Pose, Shot, Statement, Touch, tapState, useStage } from '../components/kit';
import { SPOTS, TYPE_OPEN_FRAMES, TYPED } from '../data';
import { E, mix, prog } from '../lib/anim';
import { ACT, copy, CUE, f60 } from '../timeline';
import { Backdrop, capToStage, findSpot } from './common';

const L = (abs: number) => abs - ACT.mouse.from;

/** Frame each typed character appears (evenly over typeStart..typeEnd). */
export const KEY_AT = TYPED.split('').map((_, i) => CUE.typeStart + Math.round((i / (TYPED.length - 1)) * (CUE.typeEnd - CUE.typeStart)));

const layout = (tall: boolean) =>
  tall
    ? { tv: { x: 540, y: 720, w: 1000 }, phone: { x: 540, y: 1380, long: 690, land: false } as Pose, copyY: 262, copyY2: 346, copyX: 540 }
    : { tv: { x: 690, y: 600, w: 1080 }, phone: { x: 1520, y: 560, long: 740, land: false } as Pose, copyY: 34, copyY2: 116, copyX: 690 };

/** The TV: a bezel, a dark screen with a search field and two rows of tiles, and a cursor. */
const Tv: React.FC<{ x: number; y: number; w: number; u: number; cursor: { x: number; y: number }; focus: number; typed: string; caret: boolean }> = ({
  x,
  y,
  w,
  u,
  cursor,
  focus,
  typed,
  caret,
}) => {
  const sw = w - 28 * u;
  const sh = (sw * 9) / 16;
  const h = sh + 28 * u;
  const field = { x: sw * 0.06, y: sh * 0.08, w: sw * 0.62, h: sh * 0.12 };
  const tiles = [0, 1].flatMap((r) => [0, 1, 2, 3].map((c) => ({ r, c })));
  const tw = (sw * 0.88 - 3 * sw * 0.02) / 4;
  const th = tw * 0.58;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${x - w / 2}px, ${y - h / 2}px)` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: 16 * u, background: C.body, boxShadow: `0 ${30 * u}px ${80 * u}px rgba(0,0,0,0.45), inset 0 0 0 ${2 * u}px ${C.bezelEdge}` }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: w * 0.22, height: 14 * u, borderRadius: 7 * u, background: C.bezelEdge, transform: `translate(${w * 0.39}px, ${h + 26 * u}px)` }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: sw, height: sh, borderRadius: 6 * u, background: C.ink, overflow: 'hidden', transform: `translate(${14 * u}px, ${14 * u}px)` }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: field.w,
            height: field.h,
            borderRadius: field.h / 2,
            background: C.panel,
            boxShadow: `inset 0 0 0 ${2 * u}px ${focus > 0 ? `rgba(255,255,255,${0.15 + 0.6 * focus})` : C.line}`,
            transform: `translate(${field.x}px, ${field.y}px)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              fontFamily: FONT.text,
              fontWeight: 500,
              fontSize: field.h * 0.46,
              lineHeight: 1,
              whiteSpace: 'pre',
              color: typed ? C.text : C.faint,
              transform: `translate(${field.h * 0.5}px, ${field.h * 0.27}px)`,
            }}
          >
            {typed || 'Search'}
            {caret && <span style={{ display: 'inline-block', width: 3 * u, height: field.h * 0.5, background: C.text, marginLeft: 3 * u, transform: `translateY(${field.h * 0.06}px)` }} />}
          </div>
        </div>
        {tiles.map(({ r, c }) => (
          <div
            key={`${r}${c}`}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: tw,
              height: th,
              borderRadius: 10 * u,
              background: (r + c) % 2 ? C.band : C.panel,
              transform: `translate(${sw * 0.06 + c * (tw + sw * 0.02)}px, ${sh * 0.3 + r * (th + sh * 0.05)}px)`,
            }}
          />
        ))}
        {/* The cursor: a plain arrow, drawn here. */}
        <svg width={34 * u} height={46 * u} viewBox="0 0 34 46" style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${cursor.x * sw}px, ${cursor.y * sh}px)` }}>
          <path d="M2 2 L2 38 L11 29 L18 44 L24 41 L17 27 L30 27 Z" fill={C.white} stroke={C.black} strokeWidth={2.5} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export const Mouse: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const abs = f + ACT.mouse.from;
  const u = st.u;
  const lay = layout(st.tall);
  const pose = lay.phone;

  // The thumb's drag on the mousepad (capture px) and the cursor it drives (TV screen fractions).
  const g = prog(abs, CUE.glide, CUE.glideEnd, E.inOut);
  const g0 = prog(abs - 1, CUE.glide, CUE.glideEnd, E.inOut);
  const padFrom = { x: 820, y: 1500 };
  const padTo = { x: 420, y: 760 };
  const thumb = { x: mix(padFrom.x, padTo.x, g), y: mix(padFrom.y, padTo.y, g) };
  const cursor = { x: mix(0.74, 0.22, g), y: mix(0.7, 0.11, g) };
  const t0 = capToStage(pose, mix(padFrom.x, padTo.x, g0), mix(padFrom.y, padTo.y, g0));
  const tp = capToStage(pose, thumb.x, thumb.y);

  const typeBtn = findSpot(SPOTS.universal, 'Type on PC');
  const tb = capToStage(pose, typeBtn.x + typeBtn.w / 2, typeBtn.y + typeBtn.h / 2);
  const tapT = tapState(abs, CUE.tapType, f60(6));
  const click = tapState(abs, CUE.clickField, f60(5));

  // Thumb: in before the glide, drags, taps the pad (click), then moves to Type on PC.
  const inP = prog(abs, CUE.glide - f60(14), CUE.glide, E.out);
  const toBtn = prog(abs, CUE.clickField + f60(8), CUE.tapType - f60(2), E.inOut);
  const out = prog(abs, CUE.tapType + f60(10), CUE.tapType + f60(22), E.smooth);
  const tx = mix(tp.x, tb.x, toBtn);
  const ty = mix(tp.y, tb.y, toBtn);
  const dragging = abs >= CUE.glide && abs <= CUE.glideEnd;
  const down = dragging ? 1 : Math.max(click.down, tapT.down);
  const size = (st.tall ? 100 : 96) * u;

  // Screen: the Universal layout, then the Type sheet opening, then one frame per typed letter.
  const typedN = KEY_AT.filter((k) => abs >= k).length;
  let src = 'remote/universal_full__skin_classic.png';
  if (abs > CUE.tapType) src = `type/open_${String(Math.min(TYPE_OPEN_FRAMES - 1, abs - CUE.tapType - 1)).padStart(3, '0')}.png`;
  if (typedN > 0) src = `type/text_${String(typedN).padStart(3, '0')}.png`;

  const focus = prog(abs, CUE.clickField, CUE.clickField + f60(8), E.out);
  const caret = focus > 0.5 && (typedN > 0 || Math.floor((abs - CUE.clickField) / 18) % 2 === 0);

  const c1 = copy('mouse');
  const c1b = copy('mouse2');
  const c2 = copy('type');
  const c2b = copy('type2');
  const lab = copy('lab-uni');
  const sz = (st.tall ? 76 : 72) * u;
  return (
    <Backdrop>
      <Tv x={lay.tv.x} y={lay.tv.y} w={lay.tv.w * u} u={u} cursor={cursor} focus={focus} typed={TYPED.slice(0, typedN)} caret={caret} />
      <Phone pose={pose}>
        <Shot src={src} />
      </Phone>
      <Touch x={tx} y={ty + size * 0.35 * (1 - inP)} size={size} down={down} opacity={inP * (1 - out)} tap={abs >= CUE.tapType ? tapT.tap : click.tap} vx={dragging ? tp.x - t0.x : 0} vy={dragging ? tp.y - t0.y : 0} />
      <Statement line={{ text: c1.text, at: L(c1.resolved), from: 'left', out: L(c1.out) }} f={f} x={lay.copyX} y={lay.copyY} size={sz} />
      <Statement line={{ text: c1b.text, at: L(c1b.resolved), from: 'right', out: L(c1b.out) }} f={f} x={lay.copyX} y={lay.copyY2} size={sz} />
      <Statement line={{ text: c2.text, at: L(c2.resolved), from: 'left', out: L(c2.out) }} f={f} x={lay.copyX} y={lay.copyY} size={sz} />
      <Statement line={{ text: c2b.text, at: L(c2b.resolved), from: 'right', out: L(c2b.out) }} f={f} x={lay.copyX} y={lay.copyY2} size={sz} />
      {!st.tall && <Label text={lab.text} f={abs} at={lab.in} out={lab.out} x={pose.x} y={pose.y + 412 * u} size={34 * u} color={C.text} />}
    </Backdrop>
  );
};
