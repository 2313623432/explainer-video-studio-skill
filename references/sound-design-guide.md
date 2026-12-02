# Sound Design & Broadcast Mastering Guide (`vibe-motion/sound`)

Upstream repository: `https://github.com/vibe-motion/sound` (bundled at `scripts/sfx.py`).

## 1. Searching & Selecting Freesound CC0 Clips
Always use English queries with `--license cc0` so clips are 100% commercially safe without attribution hassles:

```bash
python scripts/sfx.py freesound "whoosh transition" --license cc0
python scripts/sfx.py freesound "cinematic impact" --license cc0
python scripts/sfx.py freesound "paper flip" --license cc0
python scripts/sfx.py freesound "success chime" --license cc0
python scripts/sfx.py freesound "marker stroke" --license cc0
```

Also search for **metaphor-specific Foley** matching the user's script (e.g., `"water drop splash"`, `"door knock"`, `"cash register"`, `"camera shutter"`, `"keyboard typing"`).

### Selection Rules
- Prefer high download counts AND high vote counts (`★4.7(282)` beats `★5.0(3)`).
- Read descriptions carefully: reject `"recorded with iPhone"` / `"made with my mouth"`; prefer named recorders (`Olympus LS-10`, `Zoom`, `Sound Devices`) and clear source descriptions.
- Download all chosen IDs in ONE parallel call (Freesound caps per-connection speed):
  ```bash
  python scripts/sfx.py get <project>/public/audio/freesound fs:<id1> fs:<id2> ...
  ```

## 2. Broadcast Mastering & Sidechain Mixing (`scripts/master_and_export.py`)
Never leave raw TTS or raw overlapping SFX in the final video. `scripts/master_and_export.py` automatically runs:
1. **Voiceover Chain**: `85Hz` high-pass → `-1.5dB @ 240Hz` de-mud → `+2.8dB @ 3.2kHz` presence → `+1.2dB @ 7.5kHz` air → `3:1` soft compressor → limiter.
2. **Freesound SFX Trimming**: Each cue is trimmed to its punchy window with a clean `0.16s` fade-out tail so impacts never muddy narration.
3. **Sidechain-Ducked BGM**: Subtle rhythmic pulse bed automatically ducks via `sidechaincompress` whenever the narrator speaks.
4. **Loudness Normalization**: Final stereo mix normalized to `-14 LUFS` (`TP=-1.5 dB`, `LRA=9`) and remuxed losslessly (`-c:v copy`) onto the 60fps MP4.
