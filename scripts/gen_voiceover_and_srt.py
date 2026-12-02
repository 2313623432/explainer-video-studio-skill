#!/usr/bin/env python3
"""Generate Chinese TTS voiceover (edge-tts), timeline.json, and millisecond-accurate .srt subtitles."""

import argparse
import asyncio
import json
import math
import re
import subprocess
from pathlib import Path

FPS = 30


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)]
    )
    return float(out.decode().strip())


def split_caption(text: str, max_len: int = 22) -> list[str]:
    parts = [s.strip() for s in re.split(r"(?<=[，。；：！？,.;!?])", text) if s.strip()]
    out: list[str] = []
    cur = ""
    for p in parts:
        if len(cur) + len(p) > max_len and cur:
            out.append(cur)
            cur = p
        else:
            cur += p
    if cur:
        out.append(cur)
    return out or [text]


def fmt_srt_time(sec: float) -> str:
    ms_total = max(0, int(round(sec * 1000)))
    h = ms_total // 3600000
    ms_total %= 3600000
    m = ms_total // 60000
    ms_total %= 60000
    s = ms_total // 1000
    ms = ms_total % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


async def synth_all(scenes: list[dict], audio_dir: Path, voice: str, rate: str):
    import edge_tts

    for i, sc in enumerate(scenes, 1):
        out_path = audio_dir / f"scene{i}.mp3"
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(sc["text"], voice, rate=rate)
                await comm.save(str(out_path))
                break
            except Exception as exc:
                print(f"TTS retry scene {i} (attempt {attempt + 1}): {exc}", flush=True)
                if attempt == 3:
                    raise
                await asyncio.sleep(1.0)


def write_srt(scenes_tl: list[dict], durs: list[float], out_srt: Path):
    lines: list[str] = []
    idx = 1
    for sc, audio_dur in zip(scenes_tl, durs):
        t0 = sc["startFrame"] / FPS
        chunks = split_caption(sc["caption"])
        total_chars = max(1, sum(len(c) for c in chunks))
        cursor = t0
        for ci, chunk in enumerate(chunks):
            span = audio_dur * (len(chunk) / total_chars)
            end = t0 + audio_dur if ci == len(chunks) - 1 else cursor + span
            lines.append(str(idx))
            lines.append(f"{fmt_srt_time(cursor)} --> {fmt_srt_time(end)}")
            lines.append(chunk)
            lines.append("")
            cursor = end
            idx += 1
    out_srt.parent.mkdir(parents=True, exist_ok=True)
    out_srt.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate voiceover MP3s, timeline.json, and .srt file.")
    parser.add_argument("--project-dir", required=True, help="Remotion project directory.")
    parser.add_argument("--script-json", required=True, help="JSON file containing [{'key': '...', 'text': '...'}].")
    parser.add_argument("--out-srt", required=True, help="Output .srt subtitle path.")
    parser.add_argument("--voice", default="zh-CN-YunxiNeural", help="edge-tts voice name.")
    parser.add_argument("--max-seconds", type=float, default=58.0, help="Maximum video duration in seconds.")
    parser.add_argument("--pad", type=float, default=0.22, help="Breathing pause per scene in seconds.")
    args = parser.parse_args()

    project = Path(args.project_dir).expanduser().resolve()
    audio_dir = project / "public" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    scenes = json.loads(Path(args.script_json).read_text(encoding="utf-8"))
    if not isinstance(scenes, list) or not scenes:
        raise ValueError("script-json must be a non-empty list of {key, text} objects.")

    chosen_rate = None
    durs: list[float] = []
    for rate in ("+12%", "+18%", "+25%", "+32%", "+38%", "+45%"):
        asyncio.run(synth_all(scenes, audio_dir, args.voice, rate))
        durs = [probe_duration(audio_dir / f"scene{i}.mp3") for i in range(1, len(scenes) + 1)]
        total = sum(d + args.pad for d in durs)
        print(f"rate={rate} durs={[round(d, 2) for d in durs]} total={round(total, 2)}s", flush=True)
        if total <= args.max_seconds:
            chosen_rate = rate
            break

    pad = args.pad if chosen_rate else 0.12
    tl_scenes = []
    start = 0
    for i, (sc, dur) in enumerate(zip(scenes, durs), 1):
        extra = 0.4 if i == len(scenes) else 0.0
        frames = int(math.ceil((dur + pad + extra) * FPS))
        tl_scenes.append(
            {
                "key": sc["key"],
                "startFrame": start,
                "durationInFrames": frames,
                "audioFile": f"audio/scene{i}.mp3",
                "caption": sc["text"],
            }
        )
        start += frames

    total_frames = sum(s["durationInFrames"] for s in tl_scenes)
    timeline = {
        "fps": FPS,
        "totalFrames": total_frames,
        "rate": chosen_rate or "+45%",
        "hasVoiceover": True,
        "scenes": tl_scenes,
    }
    tl_path = project / "src" / "timeline.json"
    tl_path.write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")

    out_srt = Path(args.out_srt).expanduser().resolve()
    write_srt(tl_scenes, durs, out_srt)

    print(f"Timeline: {tl_path} ({total_frames} frames = {round(total_frames / FPS, 2)}s)")
    print(f"SRT:      {out_srt}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
