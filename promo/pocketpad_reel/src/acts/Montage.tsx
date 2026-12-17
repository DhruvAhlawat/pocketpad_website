// The owner's gameplay, cut on the beat: the phone in hand under the game it is playing. Each shot
// punches in slightly on its cut and keeps pushing; a diagonal line (the film's skin wipe) carries
// the race into the RPG. Captions sit in the dark room above the TV.
import React from 'react';
import { OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C } from '../brand/tokens';
import { Statement, useStage, WipeLine, wipeClip, wipeOffset } from '../components/kit';
import { CLIPS, MONTAGES, MontageId, Shot } from '../footage';
import { E, prog } from '../lib/anim';
import { f60 } from '../timeline';
import { Backdrop } from './common';
import { WIPE_ANGLE, WIPE_DUR } from './Pads';

/** Where each view's focus point sits on the stage. */
const ANCHOR = { wide: { x: 960, y: 624 }, tall: { x: 540, y: 1010 } };
/** The recording's own edges fade to black, so the frame has no visible border. */
const FEATHER =
  'linear-gradient(to bottom, transparent 0, #000 26px, #000 1030px, transparent 1080px), linear-gradient(to right, transparent 0, #000 60px, #000 1860px, transparent 1920px)';

const ShotView: React.FC<{ shot: Shot; f: number; src: number }> = ({ shot, f, src }) => {
  const st = useStage();
  const c = CLIPS[shot.clip];
  const v = st.tall ? c.tall : c.wide;
  const a = st.tall ? ANCHOR.tall : ANCHOR.wide;
  const t = f - shot.at;
  const punch = shot.enter === 'wipe' ? 0 : 0.05 * (1 - prog(t, 0, f60(16), E.out));
  const k = (st.w / v.w) * (1 + punch + 0.04 * Math.max(0, Math.min(1, t / shot.dur)));
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        transformOrigin: '0 0',
        transform: `translate(${a.x}px, ${a.y}px) scale(${k}) translate(${-v.x}px, ${-v.y}px)`,
        maskImage: FEATHER,
        WebkitMaskImage: FEATHER,
        maskComposite: 'intersect',
        WebkitMaskComposite: 'source-in',
      }}
    >
      <OffthreadVideo src={staticFile(`footage/${c.file}.mp4`)} muted startFrom={src} style={{ width: 1920, height: 1080 }} />
    </div>
  );
};

export const MontageView: React.FC<{ id: MontageId; captions?: boolean }> = ({ id, captions = true }) => {
  const f = useCurrentFrame();
  const st = useStage();
  const shots = MONTAGES[id].shots as Shot[];
  const size = (st.tall ? 116 : 80) * st.u;
  const half = Math.round(WIPE_DUR / 2);
  return (
    <Backdrop color={C.black}>
      {shots.map((s, i) => {
        // A wipe's line passes the centre on the cut, so its shot starts half a wipe early and the
        // shot before it keeps playing under it for as long.
        const wipe = s.enter === 'wipe';
        const pre = wipe ? half : 0;
        const post = shots[i + 1]?.enter === 'wipe' ? half : 0;
        const clip = wipe && f < s.at + half ? wipeClip({ left: 0, top: 0 }, st, WIPE_ANGLE, wipeOffset(f, s.at, st, WIPE_DUR)) : undefined;
        return (
          <Sequence key={i} from={s.at - pre} durationInFrames={s.dur + pre + post} layout="none">
            <div style={{ position: 'absolute', inset: 0, background: C.black, clipPath: clip, overflow: 'hidden' }}>
              <ShotView shot={s} f={f} src={Math.max(0, s.src - pre)} />
            </div>
          </Sequence>
        );
      })}
      {shots
        .filter((s) => s.enter === 'wipe' && Math.abs(f - s.at) <= half)
        .map((s) => (
          <WipeLine key={s.at} st={st} angle={WIPE_ANGLE} s={wipeOffset(f, s.at, st, WIPE_DUR)} opacity={1} />
        ))}
      {captions &&
        MONTAGES[id].captions.map((c) =>
          st.tall ? (
            c.rows.map((r, i) => (
              <Statement
                key={c.id + i}
                line={{ text: r, at: c.at + i * (c.step ?? 0), from: i % 2 ? 'right' : 'left', out: c.out }}
                f={f}
                x={st.cx}
                y={c.rows.length === 1 ? 362 : 276 + i * 126}
                size={size}
              />
            ))
          ) : (
            <Statement key={c.id} line={{ text: c.rows.join(' '), at: c.at, from: 'left', out: c.out }} f={f} x={st.cx} y={26} size={size} />
          ),
        )}
    </Backdrop>
  );
};
