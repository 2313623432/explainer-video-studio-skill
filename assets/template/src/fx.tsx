import React, { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { printFont, rnd } from "./paper/PaperSystem";

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const easeOutBack = (t: number, s = 1.9) => {
  const u = clamp(t) - 1;
  return u * u * ((s + 1) * u + s) + 1;
};

export const useSpring = (delaySec = 0, damping = 14, stiffness = 180, mass = 0.85) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: Math.max(0, frame - Math.round(delaySec * fps)),
    fps,
    config: { damping, stiffness, mass },
  });
};

// Deterministic micro camera shake triggered at an impact second
export const shakeOffset = (timeSec: number, impactSec: number, intensity = 14, duration = 0.32) => {
  const dt = timeSec - impactSec;
  if (dt < 0 || dt > duration) return { sx: 0, sy: 0, sr: 0 };
  const decay = Math.exp((-dt / duration) * 5.2);
  const f = dt * 58;
  return {
    sx: Math.sin(f * 1.7) * intensity * decay,
    sy: Math.cos(f * 2.3) * intensity * 0.75 * decay,
    sr: Math.sin(f * 1.3) * (intensity * 0.08) * decay,
  };
};

// Full-frame camera rig supporting pan, zoom, Dutch tilt, and multi-impact shakes
export const CameraRig: React.FC<{
  children: ReactNode;
  x?: number;
  y?: number;
  zoom?: number;
  rotate?: number;
  impacts?: { at: number; power?: number }[];
  background?: string;
}> = ({ children, x = 0, y = 0, zoom = 1, rotate = 0, impacts = [], background = "#090b10" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let sx = 0;
  let sy = 0;
  let sr = 0;
  for (const imp of impacts) {
    const s = shakeOffset(t, imp.at, imp.power ?? 14);
    sx += s.sx;
    sy += s.sy;
    sr += s.sr;
  }
  return (
    <AbsoluteFill style={{ background, overflow: "hidden", fontFamily: printFont }}>
      <AbsoluteFill
        style={{
          transformOrigin: "50% 50%",
          transform: `translate3d(${x + sx}px, ${y + sy}px, 0) scale(${zoom}) rotate(${rotate + sr}deg)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 6-frame dynamic scale-punch entry + subtle flash for snappy shot transitions
export const ShotPunch: React.FC<{ children: ReactNode; flashColor?: string; punchScale?: number }> = ({
  children,
  flashColor = "#ffffff",
  punchScale = 1.07,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const s = interpolate(t, [0, 0.14], [punchScale, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const flash = interpolate(t, [0, 0.09], [0.22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>{children}</AbsoluteFill>
      {flash > 0.005 && (
        <AbsoluteFill style={{ background: flashColor, opacity: flash, pointerEvents: "none" }} />
      )}
    </AbsoluteFill>
  );
};

// Floating atmospheric light motes with deterministic parallax drift
export const AmbientMotes: React.FC<{ count?: number; color?: string; speed?: number }> = ({
  count = 28,
  color = "#ffd97d",
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const bx = rnd(i * 3 + 1) * 1920;
        const by = rnd(i * 3 + 2) * 1080;
        const depth = 0.4 + rnd(i * 3 + 3) * 1.2;
        const x = (bx + Math.sin(t * 0.7 * depth + i) * 35 * depth + t * 18 * speed * depth) % 1980 - 30;
        const y = ((by - t * 28 * speed * depth) % 1140 + 1140) % 1140 - 30;
        const size = 3 + depth * 5;
        const op = (0.18 + 0.32 * Math.abs(Math.sin(t * 1.6 + i))) * Math.min(1, depth);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: color,
              opacity: op,
              boxShadow: `0 0 ${size * 3}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Expanding shockwave ring on impact
export const Shockwave: React.FC<{ at: number; x?: number; y?: number; color?: string; maxRadius?: number }> = ({
  at,
  x = 960,
  y = 540,
  color = "#ffd447",
  maxRadius = 620,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dt = frame / fps - at;
  if (dt < 0 || dt > 0.65) return null;
  const p = easeOutExpo(dt / 0.65);
  const r = p * maxRadius;
  const op = (1 - p) * 0.85;
  const stroke = Math.max(2, (1 - p) * 18);
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        border: `${stroke}px solid ${color}`,
        opacity: op,
        boxShadow: `0 0 36px ${color}`,
        pointerEvents: "none",
      }}
    />
  );
};

// Dark tech grid background with radial glow
export const DarkStudioBg: React.FC<{ accent?: string }> = ({ accent = "#ef5b5b" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#080a0f" }}>
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          backgroundPosition: `${t * 14}px ${t * 10}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 44%, ${accent}2a 0%, transparent 62%, #040508ee 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
