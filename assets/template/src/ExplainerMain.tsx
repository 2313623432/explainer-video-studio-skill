import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import timeline from "./timeline.json";
import { SubtitleBar } from "./components/SubtitleBar";

export interface ExplainerProps {
  showSubtitles?: boolean;
}

export interface SubShot {
  ratio: number;
  component: React.ReactNode;
}

// Replace with your bespoke shot components mapped by scene key from timeline.json
const SCENE_SHOTS: Record<string, SubShot[]> = {};

const Captioned: React.FC<{ caption: string; duration: number }> = ({ caption, duration }) => {
  const f = useCurrentFrame();
  return <SubtitleBar text={caption} progress={Math.min(1, f / Math.max(1, duration - 14))} />;
};

export const ExplainerMain: React.FC<ExplainerProps> = ({ showSubtitles = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const scale = fps / timeline.fps;

  return (
    <AbsoluteFill style={{ background: "#080a0f" }}>
      {timeline.scenes.map((s) => {
        const sceneStart = Math.round(s.startFrame * scale);
        const sceneDur = Math.round(s.durationInFrames * scale);
        const shots = SCENE_SHOTS[s.key] || [];
        let acc = 0;

        return (
          <Sequence key={s.key} from={sceneStart} durationInFrames={sceneDur}>
            {shots.map((sh, idx) => {
              const isLast = idx === shots.length - 1;
              const dur = isLast ? sceneDur - acc : Math.round(sceneDur * sh.ratio);
              const from = acc;
              acc += dur;
              return (
                <Sequence key={idx} from={from} durationInFrames={dur}>
                  {sh.component}
                </Sequence>
              );
            })}
            {showSubtitles ? <Captioned caption={s.caption} duration={sceneDur} /> : null}
          </Sequence>
        );
      })}

      {/* Sleek glowing top progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 6,
          width: `${(frame / durationInFrames) * 100}%`,
          background: "linear-gradient(90deg, #ff4d4d, #ffd447, #34d399)",
          boxShadow: "0 0 14px rgba(255,212,71,0.7)",
        }}
      />
    </AbsoluteFill>
  );
};
