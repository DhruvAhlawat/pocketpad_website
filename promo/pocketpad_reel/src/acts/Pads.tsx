// ACT 4 - layouts and skins. 16:9: the phones ride one rail, so each layout slides out at the
// speed the next one slides in (velocity handoff): PlayStation -> Racing (tilt to steer over a
// pool of light) -> Classic, then a diagonal line sweeps the Classic phone through three skins.
// 9:16: the phones stack one above the other and the same line sweeps through all three.
import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { Label, Phone, Pose, Shot, Stage, Statement, WipeLine, phoneDims, screenBox, useStage, wipeClip, wipeOffset } from '../components/kit';
import { E, mix, prog } from '../lib/anim';
import { C } from '../brand/tokens';
import { ACT, b, copy, CUE, f60 } from '../timeline';
import { Backdrop, pad, poses } from './common';

const L = (abs: number) => abs - ACT.pads.from;

export const WIPES = [CUE.wipe1, CUE.wipe2];

export const WIPE_DUR = f60(26);
export const WIPE_ANGLE = -64;
/** Rail moves (16:9) and slide-ins (9:16): start, end and curve, for the sound. */
export const SLIDES = [
  { from: CUE.toRacing - f60(22), to: CUE.toRacing + f60(34), ease: E.whip },
  { from: CUE.toClassic - f60(22), to: CUE.toClassic + f60(34), ease: E.whip },
];

const RAIL_STEP = 1700; // neighbours stay fully off-frame at rest

type PhoneDef = { profile: string; name: string; skins: string[] };
const WIDE: PhoneDef[] = [
  { profile: 'ps_full', name: 'PlayStation', skins: ['skin_classic'] },
  { profile: 'racing', name: 'Racing', skins: ['skin_red'] },
  { profile: 'mario_dpad', name: 'Classic', skins: ['skin_golden', 'skin_aurora', 'skin_classic'] },
];
const TALL: PhoneDef[] = [
  { profile: 'ps_full', name: 'PlayStation', skins: ['skin_classic', 'skin_aurora', 'skin_golden'] },
  { profile: 'racing', name: 'Racing', skins: ['skin_red', 'skin_golden', 'skin_aurora'] },
  { profile: 'mario_dpad', name: 'Classic', skins: ['skin_golden', 'skin_aurora', 'skin_classic'] },
];

/** 9:16 stack slots. */
const slot = (i: number): Pose => ({ x: 540, y: 620 + i * 420, long: 700, land: true });

/**
 * Pose of phone `i` at an absolute frame. 16:9: one rail, `base` is phone 0's pose at rest (the
 * drop act passes its pulled-back pose). 9:16: phone 0 rises from the hero pose to the top slot,
 * phones 1 and 2 slide into theirs from the sides.
 */
export const railPose = (abs: number, st: Stage, i: number, base: Pose): Pose => {
  const m1 = prog(abs, SLIDES[0].from, SLIDES[0].to, SLIDES[0].ease);
  const m2 = prog(abs, SLIDES[1].from, SLIDES[1].to, SLIDES[1].ease);
  if (!st.tall) return { ...base, x: base.x + (i - m1 - m2) * RAIL_STEP };
  if (i === 0) {
    const t = prog(abs, SLIDES[0].from, SLIDES[0].to, E.glide);
    const s = slot(0);
    return { ...base, x: mix(base.x, s.x, t), y: mix(base.y, s.y, t), long: Math.exp(mix(Math.log(base.long), Math.log(s.long), t)) };
  }
  const m = i === 1 ? m1 : m2;
  const side = i === 1 ? 1 : -1;
  const s = slot(i);
  return { ...s, x: s.x + side * (1 - m) * 1200 };
};

/** Steering: the racing phone turns like a wheel, reaching each lock on a beat (left, right, left). */
export const STEER_KEYS: [number, number][] = [
  [CUE.steerStart, 0],
  [CUE.steerL, -12],
  [CUE.steerR, 12],
  [CUE.toClassic - f60(10), 0],
]
const steer = (abs: number) => {
  for (let i = 1; i < STEER_KEYS.length; i++) {
    const [a, va] = STEER_KEYS[i - 1];
    const [bb, vb] = STEER_KEYS[i];
    if (abs < bb) return mix(va, vb, prog(abs, a, bb, E.smooth));
  }
  return 0;
};

/** Index of the skin showing (after the last finished wipe) and the wipe in progress, if any. */
const wipeState = (abs: number) => {
  let done = 0;
  let active = -1;
  WIPES.forEach((w, j) => {
    if (abs >= w + WIPE_DUR / 2) done = j + 1;
    else if (abs >= w - WIPE_DUR / 2) active = j;
  });
  return { done, active };
};

const PadScreen: React.FC<{ def: PhoneDef; abs: number; st: Stage; pose: Pose }> = ({ def, abs, st, pose }) => {
  const ws = wipeState(abs);
  const base = def.skins[Math.min(ws.done, def.skins.length - 1)];
  const next = ws.active >= 0 && def.skins.length > ws.active + 1 ? def.skins[ws.active + 1] : null;
  const box = screenBox(pose);
  return (
    <>
      <Shot src={pad(def.profile, base)} />
      {next && <Shot src={pad(def.profile, next)} style={{ clipPath: wipeClip(box, st, WIPE_ANGLE, wipeOffset(abs, WIPES[ws.active], st, WIPE_DUR)) }} />}
    </>
  );
};

export const Pads: React.FC = () => {
  const f = useCurrentFrame();
  const st = useStage();
  const P = poses(st);
  const abs = f + ACT.pads.from;
  const u = st.u;
  const defs = st.tall ? TALL : WIDE;

  const items = defs.map((def, i) => {
    let pose = railPose(abs, st, i, P.hero);
    if (def.profile === 'racing') pose = { ...pose, rot: steer(abs) * (st.tall ? 0.75 : 1), rx: st.tall ? 0 : 9 };
    return { def, pose };
  });

  // The line's offset, for the line itself (one line through the whole frame).
  const ws = wipeState(abs);
  const lineS = ws.active >= 0 ? wipeOffset(abs, WIPES[ws.active], st, WIPE_DUR) : 0;

  // Statements.
  const sY = st.tall ? 286 : 118;
  const sSize = (st.tall ? 104 : 96) * u;
  const c1 = copy('pads1');
  const c2 = copy('pads2');
  const ct = copy('tilt');
  const racing = items[1].pose;
  const spotOn = st.tall ? 0 : prog(abs, CUE.toRacing - f60(6), CUE.toRacing + f60(20), E.smooth) * (1 - prog(abs, CUE.toClassic - f60(16), CUE.toClassic + f60(6), E.smooth));

  return (
    <Backdrop>
      {spotOn > 0.001 && (
        // A pool of light on the ground under the racing phone (dithered PNG: no banding).
        <Img
          src={staticFile('fx/spot.png')}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1600 * u,
            height: 600 * u,
            opacity: spotOn,
            transform: `translate(${racing.x - 800 * u}px, ${racing.y + phoneDims(racing).bh * 0.3 - 300 * u}px)`,
          }}
        />
      )}
      {items.map(({ def, pose }) =>
        pose.x < -1200 || pose.x > st.w + 1200 ? null : (
          <Phone key={def.profile} pose={pose}>
            <PadScreen def={def} abs={abs} st={st} pose={pose} />
          </Phone>
        ),
      )}
      {ws.active >= 0 && <WipeLine st={st} angle={WIPE_ANGLE} s={lineS} opacity={1} />}
      <Statement line={{ text: c1.text, at: L(c1.resolved), from: 'left', out: L(c1.out) }} f={f} x={st.cx} y={sY} size={sSize} />
      <Statement line={{ text: c2.text, at: L(c2.resolved), from: 'right', out: L(c2.out) }} f={f} x={st.cx} y={sY} size={sSize} />
      <Statement line={{ text: ct.text, at: L(ct.resolved), from: 'left', out: L(ct.out) }} f={f} x={st.cx} y={sY} size={sSize} />
      {items.map(({ def, pose }, i) => {
        // The layout's own name under each phone (the drop act shows PlayStation's first).
        const lab = copy(i === 0 ? 'lab-ps' : i === 1 ? 'lab-racing' : 'lab-classic');
        const y = pose.y + phoneDims({ ...pose, rot: 0 }).bh / 2 + (st.tall ? 10 : 22) * u;
        const at = st.tall ? (i === 0 ? ACT.pads.from - 30 : i === 1 ? CUE.toRacing : CUE.toClassic) : lab.in;
        const out = st.tall ? b(9) - f60(10) : lab.out;
        return <Label key={i} text={def.name} f={abs} at={at} out={out} x={pose.x} y={y} size={(st.tall ? 34 : 44) * u} color={C.text} />;
      })}
    </Backdrop>
  );
};

