// ACT 7 - Bluetooth or Wi-Fi. Bluetooth: the real pairing screen, one tap on the PC, and the
// phone turns into a live gamepad (the accent ring: connected). Wi-Fi: the phone stays where it
// is while the world behind it swaps to the Windows Companion (anchored overlay); then it glides
// into slot P1 and three more phones join. Companion's own count climbs with each landing.
import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { C, FONT, typeStyle } from '../brand/tokens';
import { Phone, Pose, Shot, Statement, Touch, mixPose, phoneDims, tapState, useStage } from '../components/kit';
import { E, mix, prog } from '../lib/anim';
import { measureTracked } from '../lib/measure';
import { ACT, copy, CUE, f60 } from '../timeline';
import { Shock } from './Drop';
import { Backdrop, capToStage, pad, poses, turnPose } from './common';

const L = (abs: number) => abs - ACT.links.from;

export const BT_TURN = { from: CUE.btLive - f60(22), to: CUE.btLive, ease: E.inOut };
export const JOINS = [CUE.join1, CUE.join2, CUE.join3, CUE.join4];
export const GLIDE = { from: CUE.wifiIn + f60(4), to: CUE.join1, ease: E.glide };

/** The pairing row for DESKTOP-GAMING in the capture (px). */
const ROW = { x: 49, y: 657, w: 1138, h: 222 };
/** Companion capture crops (dashboard_4.png, 2560 x 1520 px). */
const CROP_HEAD = { x: 0, y: 0, w: 1040, h: 118 };
const CROP_CHIPS = { x: 60, y: 1040, w: 1150, h: 110 };
const DIGIT = { x: 428, y: 1088, w: 22, h: 30, base: 1113.5, left: 431, size: 29.6 };
const COMP_BG = C.compBg;
const COMP_INK = C.compInk;

const JOIN_SKINS: { profile: string; skin: string }[] = [
  { profile: 'xbox_full', skin: 'skin_ocean' },
  { profile: 'ps_full', skin: 'skin_metal' },
  { profile: 'racing', skin: 'skin_red' },
  { profile: 'mario_dpad', skin: 'skin_golden' },
];

const wifiSlots = (tall: boolean): Pose[] =>
  tall
    ? [0, 1, 2, 3].map((i) => ({ x: 540 + (i % 2 ? 1 : -1) * 268, y: 990 + (i < 2 ? 0 : 290), long: 490, land: true }))
    : [0, 1, 2, 3].map((i) => ({ x: 960 + (i - 1.5) * 462, y: 744, long: 420, land: true }));

/** Crop of a capture drawn at scale k, its top-left at (0, 0) of the parent. */
const Crop: React.FC<{ src: string; crop: { x: number; y: number; w: number; h: number }; k: number; at: { x: number; y: number }; children?: React.ReactNode }> = ({
  src,
  crop,
  k,
  at,
  children,
}) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: crop.w * k, height: crop.h * k, overflow: 'hidden', transform: `translate(${at.x}px, ${at.y}px)` }}>
    <Img src={staticFile(`app/${src}`)} style={{ position: 'absolute', left: 0, top: 0, width: 2560 * k, height: 1520 * k, transform: `translate(${-crop.x * k}px, ${-crop.y * k}px)` }} />
    {children}
  </div>
);

export const Links: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const P = poses(st);
  const abs = f + ACT.links.from;
  const u = st.u;

  // ---- Bluetooth: the phone carries on from the remotes' centre phone.
  const btRest: Pose = st.tall ? { x: 540, y: 1034, long: 980, land: false } : { x: 960, y: 600, long: 760, land: false };
  const settle = prog(abs, CUE.btIn, CUE.btIn + f60(30), E.out);
  const btPose = mixPose({ ...btRest, y: btRest.y + 60 * u, long: btRest.long * 0.94 }, btRest, settle);
  const turn = turnPose(abs, BT_TURN.from, BT_TURN.to, btPose, P.hero, -90);
  const live = abs >= CUE.btLive;

  const hostPt = capToStage(btPose, 520, 760);
  const tHost = tapState(abs, CUE.tapHost, f60(8));
  const rowLit = prog(abs, CUE.tapHost, CUE.tapHost + f60(6), E.ui);
  const d = phoneDims(btPose);

  // ---- Wi-Fi: anchored phone, then the glide into P1 and three joins.
  const wifi = abs >= CUE.wifiIn;
  const slots = wifiSlots(st.tall);
  const glide = prog(abs, GLIDE.from, GLIDE.to, GLIDE.ease);
  const joined = JOINS.filter((j) => abs >= j).length;
  const ringOf = (at: number) => (abs >= at ? Math.exp(-(abs - at) / 14) : 0);

  // ---- copy
  const sb = st.tall ? { size: 104 * u, y1: 286, y2: 402 } : { size: 88 * u, y1: 96, y2: 96 };
  const row = (a: string, b2: string) => {
    const w1 = measureTracked(a, sb.size, 800, -0.035);
    const w2 = measureTracked(b2, sb.size, 800, -0.035);
    const g = sb.size * 0.28;
    return { x1: st.cx - (w1 + g + w2) / 2, x2: st.cx - (w1 + g + w2) / 2 + w1 + g };
  };
  const bt1 = copy('bt1');
  const bt2 = copy('bt2');
  const wf1 = copy('wifi1');
  const wf2 = copy('wifi2');
  const rb = row(bt1.text, bt2.text);
  const rw = row(wf1.text, wf2.text);

  // ---- the Companion window (real UI crops), cut in behind the phone on wifiIn.
  const winW = (st.tall ? 960 : 1120) * u;
  const k = (winW - 60 * u) / CROP_CHIPS.w;
  const winH = 28 * u + CROP_HEAD.h * k + 20 * u + CROP_CHIPS.h * k + 28 * u;
  const winY = st.tall ? 536 : 214;
  const winIn = prog(abs, CUE.wifiIn, CUE.wifiIn + f60(16), E.out);

  const tsize = (st.tall ? 112 : 88) * u;

  return (
    <Backdrop>
      {wifi && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: winW,
            height: winH,
            borderRadius: 22 * u,
            background: COMP_BG,
            border: `${2 * u}px solid ${C.line}`,
            overflow: 'hidden',
            opacity: winIn,
            transform: `translate(${st.cx - winW / 2}px, ${winY + 24 * u * (1 - winIn)}px)`,
          }}
        >
          <Crop src="companion/dashboard_4.png" crop={CROP_HEAD} k={k} at={{ x: 30 * u - 110 * k, y: 28 * u }} />
          <Crop src="companion/dashboard_4.png" crop={CROP_CHIPS} k={k} at={{ x: 30 * u, y: 28 * u + CROP_HEAD.h * k + 20 * u }}>
            {/* Companion's own count, redrawn as each phone lands (its capture shows the final 4). */}
            <div style={{ position: 'absolute', left: 0, top: 0, width: DIGIT.w * k, height: DIGIT.h * k, background: COMP_BG, transform: `translate(${(DIGIT.x - CROP_CHIPS.x) * k}px, ${(DIGIT.y - CROP_CHIPS.y) * k}px)` }} />
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                fontFamily: FONT.app,
                fontWeight: 500,
                fontSize: DIGIT.size * k,
                lineHeight: 1,
                color: COMP_INK,
                fontVariantNumeric: 'tabular-nums',
                transform: `translate(${(DIGIT.left - CROP_CHIPS.x) * k}px, ${(DIGIT.base - CROP_CHIPS.y) * k - DIGIT.size * k * 0.93}px)`,
              }}
            >
              {joined}
            </div>
          </Crop>
        </div>
      )}

      {!wifi && (
        <>
          <Shock x={P.hero.x} y={P.hero.y} t={prog(abs, CUE.btLive, CUE.btLive + f60(36), (x) => x)} r0={phoneDims(P.hero).bw * 0.42} r1={Math.hypot(st.w, st.h) * 0.6} u={u} />
          <Phone pose={turn.pose} ring={live ? ringOf(CUE.btLive) : 0}>
            {live ? (
              <Shot src={pad('xbox_full', 'skin_ocean')} />
            ) : (
              <>
                <Shot src="connect/bt_pairing.png" />
                {rowLit > 0.001 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${(ROW.x / 1236) * 100}%`,
                      top: `${(ROW.y / 2745) * 100}%`,
                      width: `${(ROW.w / 1236) * 100}%`,
                      height: `${(ROW.h / 2745) * 100}%`,
                      borderRadius: d.sw * 0.05,
                      boxShadow: `inset 0 0 0 ${Math.max(2, d.sw * 0.008)}px ${C.accent}`,
                      opacity: rowLit,
                    }}
                  />
                )}
              </>
            )}
          </Phone>
          <Touch x={hostPt.x} y={hostPt.y + tsize * tHost.lift} size={tsize} down={tHost.down} opacity={turn.t > 0 ? 0 : tHost.opacity} tap={tHost.tap} />
        </>
      )}

      {wifi &&
        slots.map((s, i) => {
          if (i === 0) {
            const pose = mixPose(P.hero, s, glide);
            return (
              <Phone key={i} pose={pose} ring={ringOf(JOINS[0])}>
                <Shot src={pad(JOIN_SKINS[0].profile, JOIN_SKINS[0].skin)} />
              </Phone>
            );
          }
          const t = prog(abs, JOINS[i] - f60(20), JOINS[i], E.out);
          if (t <= 0) return null;
          const pose = { ...s, y: mix(st.h + 300 * u, s.y, t) };
          return (
            <Phone key={i} pose={pose} ring={ringOf(JOINS[i])}>
              <Shot src={pad(JOIN_SKINS[i].profile, JOIN_SKINS[i].skin)} />
            </Phone>
          );
        })}
      {wifi &&
        slots.map((s, i) => {
          const on = prog(abs, JOINS[i], JOINS[i] + f60(10), E.out);
          if (on <= 0) return null;
          const dd = phoneDims(s);
          return (
            <div
              key={`p${i}`}
              style={{
                ...typeStyle('label', (st.tall ? 32 : 28) * u),
                position: 'absolute',
                left: 0,
                top: 0,
                fontWeight: 800,
                color: C.accent,
                opacity: on,
                transform: `translate(${s.x - dd.bw / 2 + 6 * u}px, ${s.y - dd.bh / 2 - (st.tall ? 36 : 40) * u + 8 * u * (1 - on)}px)`,
              }}
            >
              {`P${i + 1}`}
            </div>
          );
        })}

      {st.tall ? (
        <>
          <Statement line={{ text: bt1.text, at: L(bt1.resolved), from: 'left', out: L(bt1.out) }} f={f} x={st.cx} y={sb.y1} size={sb.size} />
          <Statement line={{ text: bt2.text, at: L(bt2.resolved), from: 'right', out: L(bt2.out) }} f={f} x={st.cx} y={sb.y2} size={sb.size} />
          <Statement line={{ text: wf1.text, at: L(wf1.resolved), from: 'left', out: L(wf1.out) }} f={f} x={st.cx} y={sb.y1} size={sb.size} />
          <Statement line={{ text: wf2.text, at: L(wf2.resolved), from: 'right', out: L(wf2.out) }} f={f} x={st.cx} y={sb.y2} size={sb.size} />
        </>
      ) : (
        <>
          <Statement line={{ text: bt1.text, at: L(bt1.resolved), from: 'left', out: L(bt1.out) }} f={f} x={rb.x1} y={sb.y1} size={sb.size} align="left" />
          <Statement line={{ text: bt2.text, at: L(bt2.resolved), from: 'right', out: L(bt2.out) }} f={f} x={rb.x2} y={sb.y1} size={sb.size} align="left" />
          <Statement line={{ text: wf1.text, at: L(wf1.resolved), from: 'left', out: L(wf1.out) }} f={f} x={rw.x1} y={sb.y1} size={sb.size} align="left" />
          <Statement line={{ text: wf2.text, at: L(wf2.resolved), from: 'right', out: L(wf2.out) }} f={f} x={rw.x2} y={sb.y1} size={sb.size} align="left" />
        </>
      )}
    </Backdrop>
  );
};
