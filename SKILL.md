---
name: explainer-video-studio
description: >
  End-to-end 60fps high-tension Chinese/English explainer video production skill combining
  paper-cut corkboard craft (aolyus/paper-prompt-six-steps), vibe-motion animation techniques
  (Disney 12 principles, volumetric spotlight, ruler progress gauge, high-DPI dark terminal Canvas,
  CRT fisheye + yellow highlighter), and Freesound CC0 real sound effects + broadcast -14 LUFS
  voiceover mastering (vibe-motion/sound). Takes user copywriting as input and ALWAYS delivers
  three separate files without overwriting existing videos: (1) subtitled & mastered-audio MP4,
  (2) clean muted no-subtitle MP4, and (3) millisecond-accurate .srt subtitle file.
---

# Explainer Video Studio (60fps 剪纸软木板 × 暗场动效科普视频工作流)

Turn any user copywriting script (文案) into a broadcast-grade, silky-smooth **60fps 1920×1080** explainer video (default `<= 60s`), delivering **all 3 required outputs** every time.

## Required Inputs

1. **Always start by asking for (or confirming) the user's文案 (script)** if not already provided in the prompt.
2. Confirm optional constraints if needed (defaults: `<= 60s`, `1920×1080`, `60fps`, Chinese voiceover `zh-CN-YunxiNeural`).
3. **Never cut the user's core wording** unless the user explicitly asks to shorten it.

## Mandatory 3 Outputs (NEVER Overwrite Existing Videos)

Every run MUST export three uniquely named files (using a descriptive `<slug>` derived from the script topic, never overwriting previous `.mp4` files):

1. **`<slug>_有声字幕版.mp4`** — Complete 60fps H.264 video with embedded subtitles, mastered voiceover, Freesound CC0 studio SFX, and sidechain-ducked BGM (`-14 LUFS`, 48kHz stereo AAC).
2. **`<slug>_无声无字幕版.mp4`** — Clean 60fps H.264 video with **no audio and no burned-in subtitles** (`--muted --props='{"showSubtitles":false}'`), ready for secondary editing, human voiceover replacement, or CapCut/Jianying styling.
3. **`<slug>.srt`** — Millisecond-accurate UTF-8 `.srt` subtitle file aligned to the exact voiceover timestamps.

## Bundled References & Sub-Skills

Before designing shots and audio, consult the bundled guides inside this skill directory:
- [references/paper-prompt-six-steps.md](./references/paper-prompt-six-steps.md) — Corkboard parallax, 3D `PaperPlace` flight, `Sheet`, `Pushpin`, `Stamp`, `Ticket`, `GoldBlock` (from `https://github.com/aolyus/paper-prompt-six-steps`).
- [references/vibe-motion-techniques.md](./references/vibe-motion-techniques.md) — Disney 12 principles, volumetric spotlight, ruler gauge, Canvas terminal, CRT fisheye + yellow highlighter (from `https://github.com/vibe-motion/skills`).
- [references/sound-design-guide.md](./references/sound-design-guide.md) — Freesound CC0 SFX selection & `-14 LUFS` mastering rules (from `https://github.com/vibe-motion/sound`).

## 7-Step Production Workflow

### Step 1 — Bootstrap the Remotion Project
Run the bundled initializer (reusing an existing project directory if already initialized):

```bash
python <skill-dir>/scripts/init_project.py ./explainer-project
cd ./explainer-project
pnpm install
```

Ensure `edge-tts` (`pip install edge-tts`), `ffmpeg`/`ffprobe`, and local Chrome/Chromium are available.

### Step 2 — Segment the Copy & Generate Voiceover + `.srt` + `timeline.json`
Split the user's exact script into **4–6 narrative acts** and save as `script.json` (`[{"key": "act1", "text": "..."}, ...]`). Then run:

```bash
python <skill-dir>/scripts/gen_voiceover_and_srt.py \
  --project-dir ./explainer-project \
  --script-json ./explainer-project/script.json \
  --out-srt ./<slug>.srt \
  --max-seconds 58.0
```

This automatically tunes `edge-tts` speaking rate so the full script fits strictly within `<= 60s`, writes `src/timeline.json`, and generates Deliverable #3 (**`<slug>.srt`**).

### Step 3 — Design 10–16 Bespoke High-Tension Shots
Decompose the 4–6 acts into **10–16 fast-paced visual shots** (averaging `2.5–4.5s` per shot) inside `src/shots/` and wire them in `src/ExplainerMain.tsx`:
- Alternate between **dark studio cinema** (`<DarkStudioBg>`, `<CameraRig>`, `<Shockwave>`, `<AmbientMotes>`, high-DPI `<canvas>` metaphors) and **tactile paper-cut corkboard** (`<Board>`, `<PaperPlace>`, `<Sheet pin>`, `<Stamp>`, red SVG yarn lines).
- Wrap every shot in `<ShotPunch>` for snappy transitions.
- **Font safety**: Always use `"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif` (`printFont`) so Chinese characters render crisply on Windows/macOS/Linux.
- **Deterministic frames**: Never use `Math.random()` or stateful refs; use `rnd(seed)` and pure functions of `frame` / `useSeconds()`.
- **Subtitle toggle**: Respect the `showSubtitles` prop in `ExplainerMain.tsx` so one composition cleanly produces both the subtitled and clean no-subtitle renders.

### Step 4 — Visual QA via Preview Stills (Mandatory)
Run `pnpm exec tsc --noEmit`, then render 4–6 representative still frames across key shots (`pnpm exec remotion still src/index.ts ExplainerMain out/check_1.png --frame=<N>`) and visually inspect them.
Check for:
- Zero text clipping during camera zoom/rotation (keep fixed HUD titles outside zoomed `<CameraRig>` when zoom > `1.12`).
- Zero overlap between stamps/badges and main numbers or bottom subtitles.
- No unintended single-character line wraps (`whiteSpace: "nowrap"` on short punchlines).

### Step 5 — Search & Download Real Freesound CC0 SFX
Use the bundled `vibe-motion/sound` CLI to fetch studio-quality CC0 clips matching the script's visual metaphors (whooshes, cinematic impacts, paper flips, highlighter strokes, plus bespoke Foley like water drops or door knocks):

```bash
python <skill-dir>/scripts/sfx.py freesound "<English query>" --license cc0
python <skill-dir>/scripts/sfx.py get ./explainer-project/public/audio/freesound fs:<id1> fs:<id2> ...
```

Create `cues.json` mapping each downloaded clip to its exact visual timestamp (`[{"file": "audio/freesound/...", "time": 1.25, "gain": 0.45, "trim": 1.2}, ...]`).

### Step 6 — Render Both Video Deliverables (60fps) + Master Audio
1. **Render Deliverable #2 (无声无字幕版)** directly with `showSubtitles: false` and `--muted`:
   ```bash
   pnpm exec remotion render src/index.ts ExplainerMain "../<slug>_无声无字幕版.mp4" \
     --codec=h264 --pixel-format=yuv420p --fps=60 --concurrency=6 --muted \
     --props='{"showSubtitles":false}'
   ```
2. **Render subtitled muted intermediate** with `showSubtitles: true`:
   ```bash
   pnpm exec remotion render src/index.ts ExplainerMain "out/subtitled_muted.mp4" \
     --codec=h264 --pixel-format=yuv420p --fps=60 --concurrency=6 --muted \
     --props='{"showSubtitles":true}'
   ```
3. **Master audio & export Deliverable #1 (有声字幕版)** losslessly (`-c:v copy`):
   ```bash
   python <skill-dir>/scripts/master_and_export.py \
     --project-dir ./explainer-project \
     --video-in ./explainer-project/out/subtitled_muted.mp4 \
     --video-out "../<slug>_有声字幕版.mp4" \
     --cues-json ./explainer-project/cues.json
   ```

### Step 7 — Verify All 3 Deliverables
Run `ffprobe` on both MP4s and confirm:
- `<slug>_有声字幕版.mp4`: `1920×1080`, `60fps`, `h264`, `aac 48kHz`, duration `<= 60s`, audio peak `< -1.0 dB` (no clipping).
- `<slug>_无声无字幕版.mp4`: `1920×1080`, `60fps`, `h264`, zero audio streams, zero burned-in subtitles.
- `<slug>.srt`: valid UTF-8 SRT file with sequential indices and timestamps matching the voiceover.
