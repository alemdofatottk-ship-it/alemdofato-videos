import React from 'react';
import {Composition, staticFile} from 'remotion';
import {Report} from './Report';
import props from '../public/props.json';
export const RemotionRoot: React.FC = () => {
  const total = (props as any).scenes.reduce((a: number, s: any) => a + s.frames, 0);
  return <Composition id="Report" component={Report} durationInFrames={total} fps={30} width={1080} height={1920} defaultProps={{data: props as any}} />;
};
