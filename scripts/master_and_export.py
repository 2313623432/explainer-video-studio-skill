#!/usr/bin/env python3
"""Master voiceover + Freesound SFX + sidechain-ducked BGM (-14 LUFS) and remux losslessly onto MP4."""

import argparse
import json
import math
import os
import struct
import subprocess
import wave
from pathlib import Path


def make_bgm(total_sec: float, out_wav: Path, bpm: float = 118.0) -> Path:
    sr = 44100
    dur = total_sec + 0.5
    n = int(sr * dur)
    beat_sec = 60.0 / bpm
    bass_notes = [55.0, 55.0, 65.41, 49.0]
    arp_notes = [220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 293.66, 329.63]
    out = []
    for i in range(n):
        t = i / sr
        beat = t / beat_sec
        bar = int(beat // 4)
        b_in = beat % 1.0
        sub_idx = int((beat * 2) % len(arp_notes))
        sub_in = (beat * 2) % 1.0
        kick_f = 42 + 48 * math.exp(-b_in * 14)
        kick = math.sin(2 * math.pi * kick_f * (b_in * beat_sec)) * math.exp(-b_in * 7.5) * 0.28
        bf = bass_notes[bar % len(bass_notes)]
        pad = (math.sin(2 * math.pi * bf * t) + 0.35 * math.sin(2 * math.pi * bf * 2 * t)) * 0.14
        af = arp_notes[sub_idx]
        pluck = math.sin(2 * math.pi * af * (sub_in * beat_sec * 0.5)) * math.exp(-sub_in * 10.0) * 0.09
        env = min(1.0, t / 1.0) * min(1.0, max(0.0, (dur - t) / 1.5))
        out.append((kick + pad + pluck) * env)
    with wave.open(str(out_wav), "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1.0, min(1.0, s)) * 32767)) for s in out))
    return out_wav


def main() -> int:
    parser = argparse.ArgumentParser(description="Master audio (VO + Freesound SFX + ducked BGM) and remux MP4.")
    parser.add_argument("--project-dir", required=True, help="Remotion project directory.")
    parser.add_argument("--video-in", required=True, help="Input muted subtitled MP4.")
    parser.add_argument("--video-out", required=True, help="Output final MP4 with mastered audio.")
    parser.add_argument("--cues-json", help="Optional JSON array of {'file': '...', 'time': sec, 'gain': 0.4, 'trim': 0.8}.")
    parser.add_argument("--bgm-volume", type=float, default=0.13, help="Background pulse volume before ducking.")
    args = parser.parse_args()

    project = Path(args.project_dir).expanduser().resolve()
    out_dir = project / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    tl = json.loads((project / "src" / "timeline.json").read_text(encoding="utf-8"))
    fps = tl["fps"]
    total_sec = tl["totalFrames"] / fps

    # 1. Master voiceover track
    vo_inputs, vo_filters, vo_labels = [], [], []
    for idx, s in enumerate(tl["scenes"]):
        vo_inputs += ["-i", str(project / "public" / s["audioFile"])]
        ms = int(round((s["startFrame"] / fps) * 1000))
        lbl = f"v{idx}"
        vo_filters.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[{lbl}]")
        vo_labels.append(f"[{lbl}]")

    vo_wav = out_dir / "master_vo.wav"
    vo_chain = (
        ";".join(vo_filters)
        + f";{''.join(vo_labels)}amix=inputs={len(vo_labels)}:normalize=0,"
        + "highpass=f=85,equalizer=f=240:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.2:g=2.8,"
        + "equalizer=f=7500:t=q:w=1.5:g=1.2,acompressor=threshold=-18dB:ratio=3:attack=8:release=120:makeup=2.2,"
        + f"apad=whole_dur={total_sec:.3f},atrim=0:{total_sec:.3f},alimiter=limit=0.95[vo]"
    )
    subprocess.run(["ffmpeg", "-y", *vo_inputs, "-filter_complex", vo_chain, "-map", "[vo]", "-ar", "48000", "-ac", "2", str(vo_wav)], check=True)

    # 2. Optional Freesound SFX track
    sfx_wav = out_dir / "master_sfx.wav"
    cues = json.loads(Path(args.cues_json).read_text(encoding="utf-8")) if args.cues_json else []
    if cues:
        sfx_inputs, sfx_filters, sfx_labels = [], [], []
        for idx, cue in enumerate(cues):
            p = Path(cue["file"])
            if not p.is_absolute():
                p = project / "public" / p
            sfx_inputs += ["-i", str(p)]
            ms = max(0, int(round(float(cue["time"]) * 1000)))
            trim_s = float(cue.get("trim", 0.8))
            gain = float(cue.get("gain", 0.4))
            fade_st = max(0.05, trim_s - 0.16)
            lbl = f"s{idx}"
            sfx_filters.append(
                f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,"
                f"atrim=0:{trim_s:.2f},afade=t=out:st={fade_st:.2f}:d=0.16,"
                f"volume={gain:.2f},adelay={ms}|{ms}[{lbl}]"
            )
            sfx_labels.append(f"[{lbl}]")
        sfx_chain = (
            ";".join(sfx_filters)
            + f";{''.join(sfx_labels)}amix=inputs={len(sfx_labels)}:normalize=0,"
            + f"apad=whole_dur={total_sec:.3f},atrim=0:{total_sec:.3f},alimiter=limit=0.92[sfx]"
        )
        subprocess.run(["ffmpeg", "-y", *sfx_inputs, "-filter_complex", sfx_chain, "-map", "[sfx]", "-ar", "48000", "-ac", "2", str(sfx_wav)], check=True)
    else:
        subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo:d={total_sec:.3f}", str(sfx_wav)], check=True)

    # 3. Sidechain-ducked BGM + loudnorm (-14 LUFS)
    bgm_wav = make_bgm(total_sec, out_dir / "master_bgm.wav")
    final_m4a = out_dir / "master_audio.m4a"
    mix_filter = (
        "[0:a]asplit=2[vo_main][vo_sc];"
        f"[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{total_sec:.3f},volume={args.bgm_volume:.2f}[bgm_raw];"
        "[bgm_raw][vo_sc]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=260[bgm_duck];"
        "[vo_main][1:a][bgm_duck]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[out]"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(vo_wav), "-i", str(sfx_wav), "-i", str(bgm_wav), "-filter_complex", mix_filter, "-map", "[out]", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(final_m4a)],
        check=True,
    )

    # 4. Lossless video remux (-c:v copy)
    video_in = Path(args.video_in).expanduser().resolve()
    video_out = Path(args.video_out).expanduser().resolve()
    video_out.parent.mkdir(parents=True, exist_ok=True)
    tmp_out = out_dir / "remux_tmp.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(video_in), "-i", str(final_m4a), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "copy", "-shortest", str(tmp_out)],
        check=True,
    )
    os.replace(tmp_out, video_out)
    print(f"Exported mastered video: {video_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
