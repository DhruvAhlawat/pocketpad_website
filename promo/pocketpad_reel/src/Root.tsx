import React from 'react';
import { Composition, Folder } from 'remotion';
import { C } from './brand/tokens';
import { Ad } from './ad/Ad';
import { BADGE_H, Badges, badgesWidth } from './ad/Badges';
import { CutId, CUTS as AD_CUTS, total } from './ad/time';
import { CUTS, VERSIONS } from './cuts';
import { ACTS, Cut, Film, FilmProps } from './Film';
import { FilmSub, FilmSubProps, subMetadata } from './FilmSub';
import { Audit } from './lib/Audit';
import { FontGate } from './lib/FontGate';
import { ACT, FPS, H, HookId, TOTAL, W } from './timeline';

const ASPECTS = [
  { id: '16x9', w: W, h: H },
  { id: '9x16', w: H, h: W },
];

// An act on its own, font-gated like the film, so it can be iterated without scrubbing the film.
// Composition ActN is the Nth entry of ACT (scripts/layout-audit.sh relies on that order).
const solo = (Act: React.FC<{ variant?: HookId }>) => {
  const Solo: React.FC<FilmProps> = ({ hook = 'friends', audit = false, safe }) => (
    <FontGate>
      <div style={{ position: 'absolute', inset: 0, background: C.stage }}>
        <Act variant={hook} />
        {audit && <Audit safe={safe} />}
      </div>
    </FontGate>
  );
  return Solo;
};

export const RemotionRoot: React.FC = () => (
  <>
    {/* The 16:9 master with the default hook ("friends"), as the cinetic scripts expect. */}
    <Composition id="Film" component={Film} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ audit: false, hook: 'friends' } as FilmProps} />
    <Composition id="Film9x16" component={Film} durationInFrames={TOTAL} fps={FPS} width={H} height={W} defaultProps={{ audit: false, hook: 'friends' } as FilmProps} />
    <Composition id="FilmSub" component={FilmSub} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ groups: [] as number[], hook: 'friends' } as FilmSubProps} calculateMetadata={subMetadata} />
    <Composition id="Film9x16Sub" component={FilmSub} durationInFrames={TOTAL} fps={FPS} width={H} height={W} defaultProps={{ groups: [] as number[], hook: 'friends' } as FilmSubProps} calculateMetadata={subMetadata} />

    {/* Every version in both aspects: Reel-16x9-race, Reel-9x16-quick, ... (src/cuts.ts) */}
    <Folder name="Reels">
      {ASPECTS.flatMap((a) =>
        VERSIONS.map((v) => (
          <Composition key={`${a.id}-${v.id}`} id={`Reel-${a.id}-${v.id}`} component={Cut} durationInFrames={CUTS[v.cut].total} fps={FPS} width={a.w} height={a.h} defaultProps={{ cut: v.cut, hook: v.hook, audio: v.audio }} />
        )),
      )}
    </Folder>

    {/* The "face buttons" ad (src/ad): Ad-16x9-ad, Ad-9x16-short, ... */}
    <Folder name="Ad">
      {ASPECTS.flatMap((a) =>
        (Object.keys(AD_CUTS) as CutId[]).map((c) => <Composition key={`${a.id}-${c}`} id={`Ad-${a.id}-${c}`} component={Ad} durationInFrames={total(c)} fps={FPS} width={a.w} height={a.h} defaultProps={{ cut: c }} />),
      )}
    </Folder>

    {/* The store badges on a transparent frame (tools/reels pastes them). */}
    <Composition id="StoreBadges" component={Badges} durationInFrames={1} fps={FPS} width={badgesWidth()} height={BADGE_H} />

    <Folder name="Acts">
      {ACTS.map(({ key, C: Act }, i) => (
        <Composition key={key} id={`Act${i + 1}`} component={solo(Act)} durationInFrames={ACT[key].dur} fps={FPS} width={W} height={H} defaultProps={{ audit: false } as FilmProps} />
      ))}
    </Folder>
    <Folder name="Acts9x16">
      {ACTS.map(({ key, C: Act }, i) => (
        <Composition key={key} id={`Tall${i + 1}`} component={solo(Act)} durationInFrames={ACT[key].dur} fps={FPS} width={H} height={W} defaultProps={{ audit: false } as FilmProps} />
      ))}
    </Folder>
  </>
);
