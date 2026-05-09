import React from 'react';
import { Composition } from 'remotion';
import { VideoMontage } from './VideoMontage';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VideoCulturelleCIEPP"
        component={VideoMontage}
        durationInFrames={2250}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
