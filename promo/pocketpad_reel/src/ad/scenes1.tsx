// Scenes 1-3: the app on screen from frame 0, the phone landing as the gamepad, the gameplay.
import React from 'react';
import { OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { wipeClip, WipeLine, wipeOffset } from '../components/kit';
import { CONNECT_BUTTON, SEARCH_FRAMES } from '../data';
import { E, mix, prog } from '../lib/anim';
import { capAt, Fill, Flood, G, K, P, Phone, Poster, Ring, Touch, useS } from './kit';
import tilt from './tilt.json';
import { AT } from './time';

/** The stage object the diagonal-wipe helpers expect. */
export const wipeStage = (s: { w: number; h: number; tall: boolean }) => ({ w: s.w, h: s.h, tall: s.tall, u: 1, cx: s.w / 2, cy: s.h / 2 });
export const ANGLE = -64;
export const WIPE = 24;

// ---------------------------------------------------------------- 1. the app

export const App: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  if (f >= AT.hole) return <Fill color="#000" />;
  const rest: P = s.tall ? { x: 540, y: 1105, long: 1200, land: false, rz: -5, ry: 9 } : { x: 1400, y: 548, long: 930, land: false, rz: 6, ry: -12 };
  // Pushes in on the tap, then spins sideways into the silence.
  const push = 1 + 0.06 * prog(f, 0, AT.turn, E.dolly);
  const t = prog(f, AT.turn, AT.hole, E.in);
  const p: P = { ...rest, k: push * mix(1, s.tall ? 0.8 : 1.15, t), rz: mix(rest.rz!, -90, t), ry: mix(rest.ry!, 0, t), x: mix(rest.x, s.w / 2, t), y: mix(rest.y, s.h / 2, t) };
  const idx = Math.max(0, Math.min(SEARCH_FRAMES - 1, f - AT.search));
  const src = f >= AT.search ? `connect/search_${String(idx).padStart(3, '0')}.png` : 'connect/wifi_idle.png';
  const btn = capAt(rest, CONNECT_BUTTON.x + CONNECT_BUTTON.w * 0.5, CONNECT_BUTTON.y + CONNECT_BUTTON.h / 2);
  const inP = prog(f, 4, AT.tap, E.out);
  const down = prog(f, AT.tap - 2, AT.tap + 2, E.ui) * (1 - prog(f, AT.tap + 7, AT.tap + 13, E.ui));
  const out = prog(f, AT.tap + 10, AT.tap + 22, E.exit);
  return (
    <Fill color={G.Y.bg}>
      {/* The scan: solid waves of the ground's own tone leave the phone while it searches. */}
      {AT.pings.map((a) => {
        const k = prog(f, a, a + 56, E.outSoft);
        return k > 0 && k < 1 ? <Ring key={a} x={rest.x} y={rest.y} r={mix(260, 1500, k)} t={mix(190, 30, k)} color={G.Y.tone} /> : null;
      })}
      {s.tall ? (
        <Poster rows={['TURN YOUR PHONE', 'INTO A GAMEPAD']} x={80} y={196} w={920} gap={26} color={K.ink} f={f} out={AT.turn + 4} />
      ) : (
        <Poster rows={['TURN YOUR', 'PHONE INTO', 'A GAMEPAD']} x={110} y={236} w={860} gap={34} color={K.ink} f={f} out={AT.turn + 4} />
      )}
      <Phone p={p} src={src} shadow={G.Y.tone} off={[0.06, 0.06]} />
      <Touch x={btn.x} y={btn.y + (1 - inP) * 120} r={s.tall ? 46 : 38} down={down} o={Math.min(inP * 1.5, 1) * (1 - out)} />
    </Fill>
  );
};

// ---------------------------------------------------------------- 2. the controller

export const Ctrl: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const g = G.X;
  const flat: P = s.tall ? { x: 540, y: 960, long: 980 } : { x: 1270, y: 540, long: 1080 };
  // The drop: the phone lands as the gamepad, oversized, and settles flat.
  const land = prog(f, -1, 12, E.out);
  const settle = 1 - prog(f, 2, 44, E.outSoft);
  const p: P = { ...flat, k: mix(1.4, 1, land), rx: 12 * settle, ry: -10 * settle, rz: -4 * settle };
  const src = f < 96 ? 'pad/ps_full__skin_classic__toast.png' : 'pad/ps_full__skin_classic.png';
  const bBtn = capAt(flat, 2555, 647);
  const wave = prog(f, 0, 46, E.outSoft);
  return (
    <Fill color={g.bg}>
      {wave < 1 && <Ring x={flat.x} y={flat.y} r={mix(320, 1500, wave)} t={mix(160, 20, wave)} color={g.tone} />}
      <Poster rows={s.tall ? ['YOUR PHONE IS', 'THE CONTROLLER'] : ['YOUR PHONE', 'IS THE', 'CONTROLLER']} x={s.tall ? 90 : 110} y={s.tall ? 300 : 396} w={s.tall ? 900 : 480} gap={30} color={g.type} f={f} at={-1} />
      <Phone p={p} src={src} shadow={g.tone} off={[0.03, 0.04]} />
      <Flood f={f} at={120} x={bBtn.x} y={bBtn.y} r0={96 * bBtn.unit} color={K.B} />
    </Fill>
  );
};

// ---------------------------------------------------------------- 3. gameplay

type Cut = { clip: keyof typeof CLIP; src: number; at: number; dur: number };
const CLIP = {
  boost: { file: 'race_boost', tilt: tilt.race_boost },
  jump: { file: 'rpg_jump', tilt: null },
} as const;
export const SHOTS: Cut[] = [
  { clip: 'boost', src: 2, at: 0, dur: 240 },
  { clip: 'jump', src: 94, at: 240, dur: 120 },
];
const VIEW = {
  race: { wide: { x: 1195, y: 645, w: 1330 }, tall: { x: 1190, y: 652, w: 1010 } },
  jump: { wide: { x: 1160, y: 490, w: 1340 }, tall: { x: 1160, y: 500, w: 980 } },
};

/** A window onto the recording, rotated as one printed panel. */
const Panel: React.FC<{ cut: Cut; f: number; rot: number; tone: string; early?: number }> = ({ cut, f, rot, tone, early = 0 }) => {
  const s = useS();
  const box = s.tall ? { x: 540, y: 930, w: 1130, h: 960 } : { x: 1205, y: 552, w: 1370, h: 850 };
  const v = (cut.clip === 'jump' ? VIEW.jump : VIEW.race)[s.tall ? 'tall' : 'wide'];
  const t = f - cut.at;
  const inn = cut.at === 0 ? prog(f, -2, 12, E.out) : 1;
  const by = box.y + (1 - inn) * 260;
  const r = rot + (1 - inn) * 9;
  const k = (box.w / v.w) * (1 + 0.07 * (1 - prog(t, 0, 14, E.out)) + 0.03 * Math.min(1, Math.max(0, t / cut.dur)));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: box.w, height: box.h, background: tone, transform: `translate(${box.x - box.w / 2 + 26}px, ${by - box.h / 2 + 30}px) rotate(${r}deg)` }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: box.w, height: box.h, overflow: 'hidden', background: '#040405', transform: `translate(${box.x - box.w / 2}px, ${by - box.h / 2}px) rotate(${r}deg)` }}>
        <Sequence from={cut.at - early} durationInFrames={cut.dur + early + 20} layout="none">
          <OffthreadVideo
            src={staticFile(`footage/${CLIP[cut.clip].file}.mp4`)}
            muted
            startFrom={Math.max(0, cut.src - early)}
            style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${box.w / 2}px, ${box.h / 2}px) scale(${k}) translate(${-v.x}px, ${-v.y}px)` }}
          />
        </Sequence>
      </div>
    </>
  );
};

/** The phone's measured roll at a frame of the race (0 elsewhere). */
export const rollAt = (f: number) => {
  const c = [...SHOTS].reverse().find((x) => f >= x.at)!;
  const a = CLIP[c.clip].tilt as readonly number[] | null;
  return a ? a[Math.max(0, Math.min(a.length - 1, c.src + f - c.at))] : 0;
};

const Race: React.FC<{ f: number }> = ({ f }) => {
  const s = useS();
  const roll = rollAt(Math.min(f, AT.rpg - 1));
  const cut = SHOTS[0];
  const g = G.B;
  const c = s.tall ? { x: 540, y: 930 } : { x: 1205, y: 552 };
  // A steering wheel the size of the frame turns with the phone.
  return (
    <Fill color={g.bg}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${c.x}px ${c.y}px`, transform: `rotate(${roll}deg)` }}>
        <Ring x={c.x} y={c.y} r={s.tall ? 800 : 700} t={110} color={g.tone} />
        {[90, 210, 330].map((d) => (
          <div key={d} style={{ position: 'absolute', left: 0, top: 0, width: s.tall ? 740 : 640, height: 120, background: g.tone, transformOrigin: '0 50%', transform: `translate(${c.x}px, ${c.y - 60}px) rotate(${d}deg)` }} />
        ))}
      </div>
      <Panel cut={cut} f={f} rot={roll * 0.13} tone="#8E1B18" />
      {s.tall ? (
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px 290px', transform: `rotate(${roll * 0.3}deg)` }}>
          <Poster rows={['TILT TO STEER']} x={110} y={222} w={860} color={g.type} f={f} at={2} />
        </div>
      ) : (
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '260px 540px', transform: `rotate(${roll * 0.36}deg)` }}>
          <Poster rows={['TILT', 'TO', 'STEER']} x={86} y={300} w={350} gap={26} color={g.type} f={f} at={2} maxFs={240} />
        </div>
      )}
    </Fill>
  );
};

const Rpg: React.FC<{ f: number }> = ({ f }) => {
  const s = useS();
  const g = G.A;
  const cut = SHOTS[1];
  return (
    <Fill color={g.bg}>
      <Panel cut={cut} f={f} rot={0} tone={g.tone} early={WIPE / 2} />
      {s.tall ? (
        <Poster rows={['GAMES SEE A', 'REAL CONTROLLER']} x={90} y={196} w={900} gap={24} color={g.type} f={f} at={AT.rpg + 4} maxFs={186} />
      ) : (
        <Poster rows={['GAMES', 'SEE A', 'REAL', 'CONTROLLER']} x={76} y={262} w={390} gap={26} color={g.type} f={f} at={AT.rpg + 4} maxFs={200} />
      )}
    </Fill>
  );
};

export const Play: React.FC = () => {
  const f = useCurrentFrame();
  const s = useS();
  const st = wipeStage(s);
  const off = wipeOffset(f, AT.rpg, st, WIPE);
  const on = Math.abs(f - AT.rpg) <= WIPE / 2;
  return (
    <>
      {f < AT.rpg + WIPE / 2 && <Race f={f} />}
      {f >= AT.rpg - WIPE / 2 && (
        <div style={{ position: 'absolute', inset: 0, clipPath: on ? wipeClip({ left: 0, top: 0 }, st, ANGLE, off) : undefined }}>
          <Rpg f={f} />
        </div>
      )}
      {on && <WipeLine st={st} angle={ANGLE} s={off} opacity={1} />}
    </>
  );
};
