import React, { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Paper-cut corkboard primitives, modelled on aolyus/paper-prompt-six-steps (PaperScene / PaperArtwork).
export const sceneWidth = 1600;
export const sceneHeight = 900;
export const ink = "#302316";
export const stampRed = "#a62f24";
export const oliveGreen = "#3b7a57";
export const gold = "#d99b26";
export const printFont = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';

const cork = () => staticFile("textures/cork.jpg");
const paperTex = () => staticFile("textures/paper.jpg");

export const step = (time: number, start: number, end: number, easing: (t: number) => number = Easing.linear) =>
  interpolate(time, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
const settle = Easing.bezier(0.19, 0.72, 0.21, 1);
const moveEase = Easing.bezier(0.35, 0.05, 0.19, 1);
export const slide = (time: number, start: number, end: number) => step(time, start, end, settle);
export const camera = (time: number, start: number, end: number) => step(time, start, end, moveEase);
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const useSeconds = () => {
  const { fps } = useVideoConfig();
  return useCurrentFrame() / fps;
};

export const Canvas: React.FC<{ children: ReactNode; background?: string }> = ({ children, background = "#21150e" }) => {
  const { width, height } = useVideoConfig();
  const scale = Math.min(width / sceneWidth, height / sceneHeight);
  return (
    <AbsoluteFill style={{ background, overflow: "hidden", fontFamily: printFont, color: ink }}>
      <div
        style={{
          position: "absolute",
          width: sceneWidth,
          height: sceneHeight,
          overflow: "hidden",
          left: (width - sceneWidth * scale) / 2,
          top: (height - sceneHeight * scale) / 2,
          transformOrigin: "top left",
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const Board: React.FC<{ children: ReactNode; x?: number; y?: number; zoom?: number }> = ({ children, x = 0, y = 0, zoom = 1 }) => (
  <Canvas background="#48271a">
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `url(${cork()})`,
        backgroundSize: "770px auto",
        backgroundPosition: `${x * 0.8}px ${y * 0.8}px`,
      }}
    />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 48% 31%,#dc945c42 0%,transparent 58%,#3e1c0f6b 100%)" }} />
    <div style={{ position: "absolute", inset: 0, transformOrigin: "800px 450px", transform: `translate(${x}px,${y}px) scale(${zoom})` }}>{children}</div>
    <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 47%,transparent 61%,#1e100b65 103%)" }} />
  </Canvas>
);

export const Paper: React.FC<{ children?: ReactNode; style?: CSSProperties; edge?: string }> = ({
  children,
  style,
  edge = "polygon(0.3% 1.5%, 98.9% 0%, 100% 7%, 99.5% 98.6%, 98% 100%, 0 99%)",
}) => (
  <div style={{ position: "absolute", filter: "drop-shadow(3px 6px 3px #2f150e77)", ...style }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: edge,
        backgroundImage: `linear-gradient(128deg, #fff6da4d, #bc90452b), url(${paperTex()})`,
        backgroundColor: "#ecdbb3",
        backgroundSize: "auto, 420px auto",
        boxShadow: "inset 0 0 0 1px #f7dec583, inset 0 -3px 6px #63411c29",
      }}
    >
      {children}
    </div>
  </div>
);

export const Pushpin: React.FC<{ left: number; top: number }> = ({ left, top }) => (
  <span
    style={{
      position: "absolute",
      left,
      top,
      width: 23,
      height: 23,
      borderRadius: "50%",
      background: "radial-gradient(circle at 32% 28%, #f68467 0, #bb3325 30%, #822418 66%, #50170e 100%)",
      boxShadow: "4px 6px 6px #32170887, 1px 1px 0 #7d210f",
    }}
  />
);

export const Sheet: React.FC<{ children?: ReactNode; pin?: boolean; pale?: boolean; style?: CSSProperties }> = ({ children, pin = false, pale = false, style }) => (
  <>
    <Paper style={{ inset: 0, ...style }}>
      {pale && <AbsoluteFill style={{ background: "#fff9e961" }} />}
      {children}
    </Paper>
    {pin && (
      <span style={{ position: "absolute", left: "50%", top: -2 }}>
        <Pushpin left={-11} top={0} />
      </span>
    )}
  </>
);

// Paper flying in with 3D flip + landing rebound.
export const PaperPlace: React.FC<{
  x: number; y: number; w: number; h: number; at: number; tilt?: number;
  fromX?: number; fromY?: number; flip?: number; duration?: number; children: ReactNode;
}> = ({ x, y, w, h, at, tilt = 0, fromX = 105, fromY = 120, flip = 48, duration = 0.48, children }) => {
  const time = useSeconds();
  if (time < at) return null;
  const flight = step(time, at, at + duration, Easing.bezier(0.27, 0.73, 0.2, 1));
  const rebound = Math.sin(Math.PI * step(time, at + duration, at + duration + 0.16));
  const lift = 1 - flight;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transformOrigin: "50% 88%",
        opacity: step(time, at, at + 0.1),
        transform: `perspective(1050px) translate3d(${fromX * lift}px,${fromY * lift - rebound * 4}px,${lift * 27}px) rotateZ(${tilt + lift * (fromX > 0 ? 12 : -12)}deg) rotateX(${flip * lift - rebound * 2}deg)`,
        filter: lift > 0.02 ? `drop-shadow(${lift * 11}px ${lift * 19}px ${lift * 8}px #36170e6a)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

export const Appear: React.FC<{
  x: number; y: number; w: number; h: number; at?: number; duration?: number;
  dx?: number; dy?: number; tilt?: number; turn?: number; children: ReactNode; style?: CSSProperties;
}> = ({ x, y, w, h, at = 0, duration = 0.45, dx = 0, dy = 110, tilt = 0, turn = -8, children, style }) => {
  const time = useSeconds();
  const jump = 1 - slide(time, at, at + duration);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: w, height: h,
        opacity: step(time, at, at + Math.min(0.15, duration)),
        transform: `translate(${dx * jump}px,${dy * jump}px) rotate(${tilt + turn * jump}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Label: React.FC<{
  x: number; y: number; w: number; h?: number; at?: number; tilt?: number;
  text: ReactNode; color?: string; size?: number; pin?: boolean;
}> = ({ x, y, w, h = 61, at = 0, tilt = 0, text, color = ink, size = 30, pin = false }) => (
  <Appear x={x} y={y} w={w} h={h} at={at} tilt={tilt}>
    <Sheet pin={pin}>
      <div style={{ position: "absolute", inset: "9px 18px 6px", display: "flex", alignItems: "center", gap: 12, color, fontSize: size, fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.15 }}>{text}</div>
    </Sheet>
  </Appear>
);

export const Stamp: React.FC<{ text: string; at: number; x: number; y: number; color?: string; rotate?: number; size?: number }> = ({ text, at, x, y, color = stampRed, rotate = -10, size = 44 }) => {
  const time = useSeconds();
  const p = slide(time, at, at + 0.28);
  if (time < at) return null;
  const overshoot = 1 + (1 - p) * 0.6;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, border: `5px solid ${color}`, color, padding: "4px 20px", borderRadius: 8,
        fontWeight: 900, fontSize: size, letterSpacing: 2, whiteSpace: "nowrap",
        transform: `rotate(${rotate}deg) scale(${overshoot})`, opacity: Math.min(1, p * 1.6) * 0.92,
        background: "#fff6da22",
      }}
    >
      {text}
    </div>
  );
};

export const RuledLines: React.FC<{ widths: readonly (string | number)[]; color?: string; height?: number; gap?: number }> = ({ widths, color = "#796045", height = 5, gap = 12 }) => (
  <div style={{ display: "grid", gap }}>
    {widths.map((w, i) => (
      <i key={i} style={{ display: "block", width: w, height, background: color, borderRadius: 2, opacity: 0.72 - i * 0.035 }} />
    ))}
  </div>
);

export const Ticket: React.FC<{ index: number; style?: CSSProperties }> = ({ index, style }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 66, height: 49, filter: "drop-shadow(2px 3px 1px #32160bc2)", ...style }}>
    <div
      style={{
        position: "absolute", inset: 0,
        clipPath: "polygon(0 1%, 15% 4%, 28% 0, 43% 4%, 57% 0, 71% 3%, 87% 0, 100% 3%, 100% 97%, 84% 95%, 69% 100%, 55% 96%, 39% 100%, 24% 96%, 12% 100%, 0 95%)",
        backgroundImage: `linear-gradient(155deg, #fff5d085, #a9742525), url(${paperTex()})`,
        backgroundSize: "auto, 250px auto",
      }}
    >
      <div style={{ position: "absolute", left: 7, right: 7, top: 8, display: "flex", flexDirection: "column", gap: 4 }}>
        {[41 + (index % 5), 49, 33 + (index % 7), 45, 29].map((len, i) => (
          <span key={i} style={{ height: i === 0 ? 2.3 : 1.4, width: len, background: i === 0 ? "#726044b8" : "#7e694c8c" }} />
        ))}
      </div>
    </div>
  </div>
);

export const GoldBlock: React.FC<{ style?: CSSProperties }> = ({ style }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 58, height: 33, filter: "drop-shadow(3px 5px 2px #442209a3)", ...style }}>
    <div
      style={{
        position: "absolute", inset: 0, clipPath: "polygon(12% 0, 88% 0, 100% 74%, 94% 100%, 6% 100%, 0 74%)",
        background: "linear-gradient(175deg,#f2c253 0%,#d2962c 36%,#b77922 72%,#915014 77%,#ba7825 90%,#9c5616 100%)",
      }}
    />
    <div style={{ position: "absolute", inset: "6px 9px 11px", border: "1px solid #925e21b2", transform: "skewX(-8deg)", background: "#f0be4352" }} />
  </div>
);

// deterministic pseudo random
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
