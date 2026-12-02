# Paper-Cut Corkboard System (`paper-prompt-six-steps`)

Reference upstream project: **https://github.com/aolyus/paper-prompt-six-steps** (剪纸风·需求纸卡与六步交付).

This skill bundles the authentic textures (`assets/textures/cork.jpg`, `assets/textures/paper.jpg`) and the ready-to-use React/Remotion primitives in `assets/template/src/paper/PaperSystem.tsx`.

## Core Design Principles

1. **1600×900 Virtual Stage (`<Canvas>`)**: Design all paper layouts on a deterministic `1600×900` coordinate grid, automatically scaled cleanly into `1920×1080`.
2. **Parallax Corkboard (`<Board x y zoom>`)**:
   - Cork texture scrolls at `0.8×` camera offset (`backgroundPosition: x * 0.8, y * 0.8`) for physical depth.
   - Smooth camera pan/zoom using `camera(t, start, end)` (`Easing.bezier(0.35, 0.05, 0.19, 1)`).
   - Warm radial overhead lighting + soft vignette edge darkening.
3. **Tactile Paper-Cut Cards (`<Paper>`, `<Sheet pin pale>`, `<Label>`)**:
   - Irregular polygon `clipPath` simulating hand-cut paper edges.
   - Warm parchment gradient overlaid on `paper.jpg` texture + realistic layered drop shadow.
   - Glossy 3D red `<Pushpin>` pinned at top-center or corners.
4. **3D Perspective Card Flight (`<PaperPlace>`)**:
   - Cards enter in 3D space (`perspective(1050px) translate3d(...) rotateZ(...) rotateX(...)`) with a dynamic flight shadow that tightens as the card lands, followed by a subtle landing rebound (`Math.sin(Math.PI * ...)`).
5. **Red Yarn Connectors & Slamming Stamps (`<Stamp>`)**:
   - Animated SVG paths using `pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress}` in `#a63729`.
   - Tilted ink stamps (`stampRed = "#a62f24"`, `oliveGreen = "#3b7a57"`) slamming down with scale overshoot (`1 + (1 - p) * 0.6`).
6. **Micro-Props (`<Ticket>`, `<GoldBlock>`, `<RuledLines>`)**:
   - Serrated paper tickets for representing crowd/passersby volume.
   - Beveled metallic gold bars for revenue/value stacks.
