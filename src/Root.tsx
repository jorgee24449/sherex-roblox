import React from "react";
import {Composition} from "remotion";
import {SherexVideo} from "./Video";
import {FPS, TOTAL} from "./timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Sherex"
      component={SherexVideo}
      durationInFrames={TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
