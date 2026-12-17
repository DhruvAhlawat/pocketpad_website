// The two store badges alone on a transparent frame, for the reels (tools/reels) to paste in.
import React from 'react';
import { FontGate } from '../lib/FontGate';
import { Badge, badgeGeo, STORES } from './scenes2';

export const BADGE_H = 240;
export const BADGE_GAP = 40;
export const badgesWidth = () => Math.ceil(STORES.reduce((s, st) => s + badgeGeo(st, BADGE_H).w, 0) + BADGE_GAP);

export const Badges: React.FC = () => {
  const w0 = badgeGeo(STORES[0], BADGE_H).w;
  return (
    <FontGate faces={['700 40px "Archivo Flex"']}>
      {STORES.map((st, i) => (
        <Badge key={st.mark} st={st} x={i ? w0 + BADGE_GAP : 0} y={0} h={BADGE_H} p={1} />
      ))}
    </FontGate>
  );
};
