// The "face buttons" ad: scenes in order, cut on the bar. Each join is designed inside the scenes.
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { FontGate } from '../lib/FontGate';
import { App, Ctrl, Play } from './scenes1';
import { Edit, End, Grid, Layouts, Links, Mouse, Remotes, Skins } from './scenes2';
import { CutId, CUTS, DUR, SceneId, startOf } from './time';

const SCENE: Record<SceneId, React.FC> = { app: App, ctrl: Ctrl, play: Play, layouts: Layouts, skins: Skins, edit: Edit, mouse: Mouse, remotes: Remotes, links: Links, grid: Grid, end: End };
const FACES = ['900 40px "Archivo Flex"', '700 40px "Archivo Flex"'];

export const Ad: React.FC<{ cut: CutId }> = ({ cut }) => (
  <FontGate faces={FACES}>
    <AbsoluteFill style={{ background: '#000' }}>
      {CUTS[cut].map((id) => {
        const C = SCENE[id];
        return (
          <Sequence key={id} from={startOf(cut, id)} durationInFrames={DUR[id]} name={id}>
            <C />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  </FontGate>
);
