import React from "react";
import { Composition } from "remotion";
import { ExplainerMain, ExplainerProps } from "./ExplainerMain";
import timeline from "./timeline.json";

const FPS = 60;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ExplainerMain"
    component={ExplainerMain}
    durationInFrames={Math.round(timeline.totalFrames * (FPS / timeline.fps))}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ showSubtitles: true } satisfies ExplainerProps}
  />
);
