# Vibe-Motion Visual & Animation Techniques

Upstream repositories:
- `https://github.com/vibe-motion/skills` (17 motion skills)
- `https://github.com/vibe-motion/sound` (Freesound SFX search & download)

## 1. Disney Animation Rules (`disney-animation-rule-skill`)
- **Pure Deterministic State**: Every animation value and `<canvas>` draw MUST be a pure function of `frame` / `fps`. Never use `Math.random()` (use seeded `rnd(seed)`) or cross-frame mutable state.
- **Anticipation & Overshoot**: Use `useSpring(delaySec, damping, stiffness, mass)` from `src/fx.tsx` and `PaperPlace` landing rebound so motion feels weighted, never mechanical.
- **Staging & Hierarchy**: One clear hero per beat; secondary labels/stamps trail primary motion by `0.15–0.45s`.
- **Impact Feedback**: Pair every major stamp, slam, or metric peak with `CameraRig` `impacts={[{ at, power }]}` (deterministic decaying camera shake) + `<Shockwave>` expanding ring.

## 2. Volumetric Swinging Spotlight (`light-spotlight-render`)
- Use an overhead swinging light cone (`transform="rotate(swing 960 -40)"`, `mixBlendMode: "screen"`, `swing = Math.sin(t * 2.8) * 18`) in dark studio openings or finale lockups to draw the eye immediately.

## 3. Precision Ruler Progress Gauge (`ruler-progress-render`)
- Whenever showing a percentage, concentration, or conversion rate, render a ruler-style bar with fine vertical tick marks (`20–25` divisions, every 4th/5th tick taller), animated gradient fill (`easeOutExpo`), and a large `tabular-nums` counter.

## 4. High-DPI Dark Terminal Canvas (`remotion-candlestick`)
- For charts, particle swarms, or physical simulations (e.g., swimming pool ripples, buzzing flies, 30-day trend curves), render on `<canvas width={1920} height={1080}>` inside `useEffect(..., [frame])`.
- Dark terminal palette: `#101418` / `#1a1a19` bg, `#24262c` grid, `#ff5c5c` red decline/danger, `#34d399` emerald growth, `#ffd447` gold highlight.

## 5. Screen-Photo CRT Push-In + Yellow Highlighter (`fisheye-motion`)
- For the core takeaway or closing question ("quiet tension brake" → climax):
  - Slow dolly-in (`zoom: 1.0 → 1.18`) onto a pinned memo sheet.
  - Overlay subtle horizontal scanlines (`repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 1px, transparent 1px, transparent 3px)`) and dark radial vignette.
  - Sweep a bright yellow highlighter bar (`#ffd447`, `mixBlendMode: "multiply"`) left-to-right across the punchline phrase!

## 6. High-Tension Pacing (`brand-launch-video-star`)
- Cut or transform the camera every **2.5–4.5 seconds** (~10–16 shots per 60s video).
- Alternate between **high-contrast dark studio cinema** (`<DarkStudioBg>`) and **warm tactile paper-cut corkboard** (`<Board>`) to maintain visual freshness and tension.
- Wrap every shot in `<ShotPunch>` (6-frame crisp scale-punch + subtle flash) for silky transitions.
