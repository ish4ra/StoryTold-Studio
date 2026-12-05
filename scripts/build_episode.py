#!/usr/bin/env python3
"""
StoryTold Episode Builder (100% Free Local Pipeline)
----------------------------------------------------
Takes a StoryTold episode JSON spec (e.g., episodes/mh370-teaser.json) and:
1. Synthesizes narration for each scene using Edge-TTS (free neural voices)
   with exact WordBoundary timestamps for millisecond-accurate captions.
2. Stitches scene audio cleanly into a single voiceover WAV (pure Python, no external
   broken system binaries needed) and generates a dark cinematic ambient bed WAV
   if no custom music track is provided.
3. Writes the ready-to-render episode manifest into src/data/active-episode.json
   so Remotion Studio & CLI immediately pick up exact timings, captions, and audio.
"""

from __future__ import annotations

import asyncio
import json
import math
import os
import random
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
AUDIO_OUT_DIR = PUBLIC_DIR / "audio"
DATA_OUT_DIR = ROOT / "src" / "data"


def find_ffmpeg() -> Tuple[str | None, Dict[str, str] | None]:
    """Locate Remotion's bundled ffmpeg (macOS/Windows/Linux) first, then PATH."""
    node_modules = ROOT / "node_modules" / "@remotion"
    exe_names = ("ffmpeg.exe", "ffmpeg") if os.name == "nt" else ("ffmpeg",)
    if node_modules.exists():
        for name in exe_names:
            for candidate in node_modules.rglob(name):
                if candidate.is_file() and os.access(candidate, os.X_OK):
                    env = os.environ.copy()
                    if sys.platform == "darwin":
                        env["DYLD_LIBRARY_PATH"] = str(candidate.parent)
                    elif sys.platform.startswith("linux"):
                        env["LD_LIBRARY_PATH"] = str(candidate.parent)
                    try:
                        res = subprocess.run(
                            [str(candidate), "-version"],
                            stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE,
                            env=env,
                            timeout=5,
                        )
                        if res.returncode == 0:
                            return str(candidate), env
                    except Exception:
                        pass
    for bin_name in exe_names:
        try:
            res = subprocess.run(
                [bin_name, "-version"],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                timeout=5,
            )
            if res.returncode == 0:
                return bin_name, None
        except Exception:
            pass
    return None, None


def mp3_to_pcm_wav(
    mp3_path: Path,
    wav_path: Path,
    ffmpeg_bin: str | None,
    ffmpeg_env: Dict[str, str] | None,
) -> float:
    """Convert MP3 to 44.1kHz mono 16-bit PCM WAV using bundled ffmpeg or macOS afconvert."""
    if ffmpeg_bin:
        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-i",
                str(mp3_path),
                "-ar",
                "44100",
                "-ac",
                "1",
                "-c:a",
                "pcm_s16le",
                str(wav_path),
            ],
            check=True,
            env=ffmpeg_env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    elif sys.platform == "darwin":
        subprocess.run(
            [
                "afconvert",
                "-f",
                "WAVE",
                "-d",
                "LEI16@44100",
                "-c",
                "1",
                str(mp3_path),
                str(wav_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    else:
        raise RuntimeError(
            "No working ffmpeg found. Run `npm install` first so Remotion's bundled ffmpeg is available."
        )
    with wave.open(str(wav_path), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


async def synth_scene_edge_tts(
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    mp3_path: Path,
) -> List[Dict[str, Any]]:
    import edge_tts

    communicate = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
    word_events: List[Dict[str, Any]] = []
    with open(mp3_path, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_sec = chunk["offset"] / 10_000_000.0
                dur_sec = chunk["duration"] / 10_000_000.0
                word_events.append(
                    {
                        "word": chunk["text"],
                        "startSec": round(start_sec, 3),
                        "endSec": round(start_sec + max(dur_sec, 0.08), 3),
                    }
                )
    return word_events


def synthesize_dark_ambient_wav(out_path: Path, duration_sec: float, seed: int = 370) -> None:
    """
    Generate a clean, royalty-free dark documentary ambient bed (sub-bass drone +
    slow ominous pulse + subtle radar shimmer) in pure Python (44.1kHz stereo 16-bit WAV).
    """
    sr = 44100
    total_samples = int(math.ceil(duration_sec * sr))
    rng = random.Random(seed)

    # Low cinematic D-minor / suspended drone frequencies (Hz)
    f_sub = 36.71       # D1
    f_root = 73.42      # D2
    f_fifth = 110.00    # A2
    f_minor = 87.31     # F2
    f_high = 293.66     # D4 airy shimmer

    buf = bytearray(total_samples * 4)  # stereo 16-bit = 4 bytes/frame
    noise_lp = 0.0

    for i in range(total_samples):
        t = i / sr

        # Smooth fade-in (1.2s) and fade-out (2.5s)
        env = 1.0
        if t < 1.2:
            env = t / 1.2
        elif t > duration_sec - 2.5:
            env = max(0.0, (duration_sec - t) / 2.5)

        # Slow breathing LFOs for documentary tension
        swell_a = 0.55 + 0.45 * math.sin(2.0 * math.pi * 0.09 * t)
        swell_b = 0.5 + 0.5 * math.sin(2.0 * math.pi * 0.055 * t + 1.3)

        # Heartbeat-like subtle sub-pulse every 2.0 seconds
        beat_phase = t % 2.0
        pulse = math.exp(-beat_phase * 5.5) * 0.28 * math.sin(2.0 * math.pi * 52.0 * t)

        # Warm dark pad
        drone = (
            0.34 * math.sin(2.0 * math.pi * f_sub * t)
            + 0.24 * swell_a * math.sin(2.0 * math.pi * f_root * t)
            + 0.14 * swell_b * math.sin(2.0 * math.pi * f_fifth * t)
            + 0.09 * (1.0 - swell_a) * math.sin(2.0 * math.pi * f_minor * t)
            + 0.025 * swell_b * math.sin(2.0 * math.pi * f_high * t)
        )

        # Soft filtered ocean/wind texture
        white = rng.uniform(-1.0, 1.0)
        noise_lp = 0.992 * noise_lp + 0.008 * white
        air = noise_lp * 0.18

        # Subtle stereo width via tiny phase/pan shift
        pan_l = 0.5 + 0.08 * math.sin(2.0 * math.pi * 0.12 * t)
        pan_r = 1.0 - pan_l

        sample_l = (drone * (0.85 + 0.3 * pan_l) + pulse + air) * env * 0.55
        sample_r = (drone * (0.85 + 0.3 * pan_r) + pulse - air * 0.8) * env * 0.55

        int_l = max(-32767, min(32767, int(sample_l * 32767)))
        int_r = max(-32767, min(32767, int(sample_r * 32767)))
        struct.pack_into("<hh", buf, i * 4, int_l, int_r)

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(buf)


def build_episode(episode_path: Path) -> None:
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(episode_path, "r", encoding="utf-8") as f:
        episode: Dict[str, Any] = json.load(f)

    ep_id = episode["id"]
    voice = episode.get("voice", "en-US-ChristopherNeural")
    rate = episode.get("voiceRate", "-4%")
    pitch = episode.get("voicePitch", "-2Hz")
    ffmpeg_bin, ffmpeg_env = find_ffmpeg()
    print(f"[StoryTold] Building episode '{ep_id}' using voice={voice} (ffmpeg={ffmpeg_bin or 'afconvert'})")

    sr = 44100
    combined_pcm = bytearray()
    all_words: List[Dict[str, Any]] = []

    # Small cinematic lead-in silence (0.45s) before first word
    lead_in_sec = 0.45
    combined_pcm.extend(b"\x00\x00" * int(sr * lead_in_sec))
    cursor_sec = lead_in_sec

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        for idx, scene in enumerate(episode["scenes"]):
            narration = scene.get("narration", "").strip()
            scene_start = cursor_sec

            if narration:
                mp3_path = tmp / f"scene_{idx}.mp3"
                wav_path = tmp / f"scene_{idx}.wav"
                word_events = asyncio.run(
                    synth_scene_edge_tts(narration, voice, rate, pitch, mp3_path)
                )
                audio_dur = mp3_to_pcm_wav(mp3_path, wav_path, ffmpeg_bin, ffmpeg_env)

                # If edge-tts didn't emit WordBoundary events for any reason, fallback to uniform split
                if not word_events:
                    tokens = narration.split()
                    step = audio_dur / max(len(tokens), 1)
                    word_events = [
                        {
                            "word": tok,
                            "startSec": round(i * step, 3),
                            "endSec": round((i + 1) * step, 3),
                        }
                        for i, tok in enumerate(tokens)
                    ]

                for ev in word_events:
                    all_words.append(
                        {
                            "word": ev["word"],
                            "startSec": round(scene_start + ev["startSec"], 3),
                            "endSec": round(scene_start + ev["endSec"], 3),
                        }
                    )

                with wave.open(str(wav_path), "rb") as wf:
                    pcm_bytes = wf.readframes(wf.getnframes())
                combined_pcm.extend(pcm_bytes)

                # Respect optional minimum durationSec or add breathing pause between scenes
                min_dur = float(scene.get("durationSec") or 0.0)
                pause_sec = 0.65 if idx < len(episode["scenes"]) - 1 else 1.4
                scene_dur = max(audio_dur + pause_sec, min_dur)
                extra_silence = max(0.0, scene_dur - audio_dur)
                combined_pcm.extend(b"\x00\x00" * int(sr * extra_silence))
                cursor_sec = scene_start + scene_dur
            else:
                scene_dur = float(scene.get("durationSec") or 3.0)
                combined_pcm.extend(b"\x00\x00" * int(sr * scene_dur))
                cursor_sec = scene_start + scene_dur

            scene["startSec"] = round(scene_start, 3)
            scene["endSec"] = round(cursor_sec, 3)
            scene["durationSec"] = round(cursor_sec - scene_start, 3)
            print(
                f"  Scene {idx + 1} ({scene['type']}): {scene['startSec']:.2f}s -> {scene['endSec']:.2f}s "
                f"({scene['durationSec']:.2f}s)"
            )

    # First scene should begin visually at t=0.0 so there's no blank lead-in frame
    if episode["scenes"]:
        episode["scenes"][0]["startSec"] = 0.0
        episode["scenes"][0]["durationSec"] = round(episode["scenes"][0]["endSec"], 3)

    total_duration = round(cursor_sec, 3)
    episode["totalDurationSec"] = total_duration
    episode["words"] = all_words

    # Write combined narration WAV
    vo_rel = f"audio/{ep_id}-voiceover.wav"
    vo_out = PUBLIC_DIR / vo_rel
    with wave.open(str(vo_out), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(combined_pcm)
    episode["voiceoverSrc"] = vo_rel
    print(f"[StoryTold] Wrote voiceover: {vo_out} ({total_duration:.2f}s, {len(all_words)} words)")

    # Generate dark ambient soundtrack if none supplied
    if not episode.get("musicSrc"):
        music_rel = f"audio/{ep_id}-ambient.wav"
        music_out = PUBLIC_DIR / music_rel
        synthesize_dark_ambient_wav(music_out, total_duration + 0.5)
        episode["musicSrc"] = music_rel
        episode.setdefault("musicVolume", 0.32)
        print(f"[StoryTold] Generated dark ambient score: {music_out}")

    # Save active episode data for Remotion
    active_out = DATA_OUT_DIR / "active-episode.json"
    with open(active_out, "w", encoding="utf-8") as f:
        json.dump(episode, f, indent=2, ensure_ascii=False)
    print(f"[StoryTold] Updated Remotion episode manifest: {active_out}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python scripts/build_episode.py <episodes/your-episode.json>")
        sys.exit(1)
    build_episode(Path(sys.argv[1]).resolve())
