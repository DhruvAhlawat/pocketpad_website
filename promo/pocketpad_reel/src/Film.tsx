import React from 'react';
import { AbsoluteFill, getStaticFiles, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Connect } from './acts/Connect';
import { Drop } from './acts/Drop';
import { Edit } from './acts/Edit';
import { End } from './acts/End';
import { Hook } from './acts/Hook';
import { Links } from './acts/Links';
import { Pads } from './acts/Pads';
import { Play } from './acts/Play';
import { Remotes } from './acts/Remotes';
import { Sticks } from './acts/Sticks';
import { Mouse } from './acts/Mouse';
import { C } from './brand/tokens';
import { Audit } from './lib/Audit';
import { FontGate } from './lib/FontGate';
import type { SafeSpec } from './lib/safe';
import { CutId, CUTS } from './cuts';
import { MontageView } from './acts/Montage';
import { Shock } from './acts/Drop';
import { MONTAGES } from './footage';
import { ACT, HookId } from './timeline';

/** Written by `npm run audio`. Renders are muted and scripts/render.sh muxes it with ffmpeg. */
export const SOUNDTRACK = 'audio/full.wav';

/** hook: which opening; audit: draw and log the layout audit; safe: its safe zone. */
export type FilmProps = { hook?: HookId; audit?: boolean; safe?: SafeSpec };

/** The acts in order (Root registers ActN solo compositions from this list). */
export const ACTS: { key: keyof typeof ACT; name: string; C: React.FC<{ variant?: HookId }> }[] = [
  { key: 'hook', name: '1 Hook', C: Hook },
  { key: 'connect', name: '2 Connect', C: Connect },
  { key: 'drop', name: '3 Drop', C: Drop },
  { key: 'sticks', name: '4 Sticks', C: Sticks },
  { key: 'pads', name: '5 Pads', C: Pads },
  { key: 'edit', name: '6 Edit', C: Edit },
  { key: 'mouse', name: '7 Mouse', C: Mouse },
  { key: 'remotes', name: '8 Remotes', C: Remotes },
  { key: 'links', name: '9 Links', C: Links },
  { key: 'play', name: '10 Play', C: Play },
  { key: 'end', name: '11 End', C: End },
];

// The film: one Sequence per act, handing off on exact frames (each seam is designed inside the
// acts, not a crossfade here). The same component lays out 16:9 and 9:16 from the frame size.
export const Film: React.FC<FilmProps> = ({ hook = 'friends', audit = false, safe }) => {
  const hasScore = getStaticFiles().some((s) => s.name === SOUNDTRACK);
  return (
    <FontGate>
      <AbsoluteFill style={{ background: C.stage }}>
        {ACTS.map(({ key, name, C: Act }) => (
          <Sequence key={key} from={ACT[key].from} durationInFrames={ACT[key].dur} name={name}>
            <Act variant={hook} />
          </Sequence>
        ))}
        {hasScore && <Html5Audio src={staticFile(SOUNDTRACK)} />}
        {audit && <Audit safe={safe} />}
      </AbsoluteFill>
    </FontGate>
  );
};

/** The ring that leaves the phone on the tone drop of the "drop" cut. */
const DropRing: React.FC = () => {
  const f = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const tall = h > w;
  return <Shock x={tall ? 580 : 1060} y={tall ? 1290 : 900} t={Math.min(1, f / 40)} r0={150} r1={Math.hypot(w, h) * 0.62} u={1} />;
};

/** A version built from src/cuts.ts: acts moved to their place, and gameplay montages. */
export const Cut: React.FC<{ cut: CutId; hook: HookId; audio: string }> = ({ cut, hook, audio }) => {
  const wav = `audio/${audio}.wav`;
  const hasScore = getStaticFiles().some((s) => s.name === wav);
  return (
    <FontGate>
      <AbsoluteFill style={{ background: C.stage }}>
        {CUTS[cut].parts.map((p) => {
          if ('montage' in p) {
            return (
              <Sequence key={p.montage} from={p.at} durationInFrames={MONTAGES[p.montage].dur} name={p.montage}>
                <MontageView id={p.montage} />
                {p.montage === 'drop' && <DropRing />}
              </Sequence>
            );
          }
          const { C: Act } = ACTS.find((a) => a.key === p.act)!;
          return (
            <Sequence key={p.act} from={p.at} durationInFrames={ACT[p.act].dur} name={p.act}>
              <Act variant={hook} />
            </Sequence>
          );
        })}
        {hasScore && <Html5Audio src={staticFile(wav)} />}
      </AbsoluteFill>
    </FontGate>
  );
};
