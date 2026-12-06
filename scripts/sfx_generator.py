#!/usr/bin/env python3
"""
StoryTold Studio v3 — Procedural Copyright-Free Broadcast SFX Generator
-----------------------------------------------------------------------
Generates crisp, zero-copyright documentary & viral Shorts sound effects into
`public/audio/sfx/*.wav` using pure NumPy (44.1kHz stereo 16-bit WAV).
"""

from __future__ import annotations

import math
import wave
from pathlib import Path
from typing import Dict

import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "public" / "audio" / "sfx"


def _write_stereo_wav(out_path: Path, left: np.ndarray, right: np.ndarray, gain: float = 0.85) -> None:
    peak = float(max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6))
    scale = gain / peak
    n = len(left)
    stereo = np.empty((n, 2), dtype="<i2")
    stereo[:, 0] = np.clip(left * scale * 32767.0, -32768, 32767).astype("<i2")
    stereo[:, 1] = np.clip(right * scale * 32767.0, -32768, 32767).astype("<i2")
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(stereo.tobytes())


def _lowpass(sig: np.ndarray, taps: int) -> np.ndarray:
    k = np.ones(max(1, taps), dtype=np.float32) / float(max(1, taps))
    return np.convolve(sig, k, mode="same").astype(np.float32)


def generate_all_sfx(force: bool = False) -> Dict[str, str]:
    """Ensure all built-in procedural SFX exist under public/audio/sfx/ and return rel paths."""
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(2026)
    sfx_map: Dict[str, str] = {}

    # 1. impact-boom (0.95s cinematic bass drop + transient punch for 0.0s hook & twists)
    p = SFX_DIR / "impact-boom.wav"
    sfx_map["impact-boom"] = "audio/sfx/impact-boom.wav"
    if force or not p.exists():
        n = int(SR * 0.95)
        t = np.arange(n, dtype=np.float32) / SR
        freq = 115.0 * np.exp(-t * 7.5) + 34.0
        phase = 2.0 * np.pi * np.cumsum(freq) / SR
        sub = np.sin(phase) * np.exp(-t * 3.8)
        punch = _lowpass(rng.normal(0, 1, n).astype(np.float32), 14) * np.exp(-t * 22.0) * 0.9
        sig = sub + punch
        _write_stereo_wav(p, sig, sig * 0.98)

    # 2. whoosh (0.42s crisp air-sweep transition for fast 2-3s scene cuts)
    p = SFX_DIR / "whoosh.wav"
    sfx_map["whoosh"] = "audio/sfx/whoosh.wav"
    if force or not p.exists():
        n = int(SR * 0.42)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.sin(np.pi * (t / 0.42)) ** 1.7
        noise = rng.normal(0, 1, n).astype(np.float32)
        soft = _lowpass(noise, 18) * env
        airy = _lowpass(noise, 5) * (env ** 2) * 0.35
        pan = np.linspace(0.35, 0.65, n, dtype=np.float32)
        _write_stereo_wav(p, (soft + airy) * (1.1 - pan), (soft + airy) * (0.4 + pan), gain=0.72)

    # 3. alarm-beep (0.85s NASA / cockpit master caution double beep)
    p = SFX_DIR / "alarm-beep.wav"
    sfx_map["alarm-beep"] = "audio/sfx/alarm-beep.wav"
    if force or not p.exists():
        n = int(SR * 0.85)
        t = np.arange(n, dtype=np.float32) / SR
        gate = ((t < 0.16) | ((t >= 0.28) & (t < 0.44)) | ((t >= 0.56) & (t < 0.72))).astype(np.float32)
        gate = _lowpass(gate, 120)
        tone = (np.sin(2 * np.pi * 1046.5 * t) + 0.35 * np.sin(2 * np.pi * 2093.0 * t)) * gate
        _write_stereo_wav(p, tone, tone, gain=0.68)

    # 4. heartbeat (1.1s tense double-thump lub-dub for danger moments)
    p = SFX_DIR / "heartbeat.wav"
    sfx_map["heartbeat"] = "audio/sfx/heartbeat.wav"
    if force or not p.exists():
        n = int(SR * 1.1)
        t = np.arange(n, dtype=np.float32) / SR
        lub = np.sin(2 * np.pi * 54.0 * t) * np.exp(-((t - 0.14) ** 2) / 0.0022)
        dub = np.sin(2 * np.pi * 46.0 * t) * np.exp(-((t - 0.38) ** 2) / 0.0028) * 0.82
        sig = lub + dub
        _write_stereo_wav(p, sig, sig, gain=0.82)

    # 5. riser (1.8s tension swell leading into climax / reveal)
    p = SFX_DIR / "riser.wav"
    sfx_map["riser"] = "audio/sfx/riser.wav"
    if force or not p.exists():
        n = int(SR * 1.8)
        t = np.arange(n, dtype=np.float32) / SR
        progress = t / 1.8
        freq = 110.0 + (progress ** 2.1) * 520.0
        phase = 2 * np.pi * np.cumsum(freq) / SR
        tone = (np.sin(phase) + 0.4 * np.sin(phase * 1.5)) * (progress ** 2.2)
        hiss = _lowpass(rng.normal(0, 1, n).astype(np.float32), 10) * (progress ** 2.6) * 0.45
        tail_cut = np.clip((1.8 - t) / 0.04, 0.0, 1.0)
        sig = (tone + hiss) * tail_cut
        _write_stereo_wav(p, sig, sig * 0.96, gain=0.72)

    # 6. static-burst (0.55s archival radio squelch / carrier drop)
    p = SFX_DIR / "static-burst.wav"
    sfx_map["static-burst"] = "audio/sfx/static-burst.wav"
    if force or not p.exists():
        n = int(SR * 0.55)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.clip(t / 0.02, 0, 1) * np.exp(-t * 5.2)
        raw = rng.normal(0, 1, n).astype(np.float32)
        band = _lowpass(raw, 4) - _lowpass(raw, 28)
        beep = np.sin(2 * np.pi * 1750.0 * t) * np.exp(-t * 16.0) * 0.45
        sig = (band + beep) * env
        _write_stereo_wav(p, sig, sig, gain=0.65)

    # 7. camera-shutter (0.18s crisp documentary dossier snap)
    p = SFX_DIR / "camera-shutter.wav"
    sfx_map["camera-shutter"] = "audio/sfx/camera-shutter.wav"
    if force or not p.exists():
        n = int(SR * 0.18)
        t = np.arange(n, dtype=np.float32) / SR
        click1 = rng.normal(0, 1, n).astype(np.float32) * np.exp(-((t - 0.02) ** 2) / 0.00004)
        click2 = rng.normal(0, 1, n).astype(np.float32) * np.exp(-((t - 0.09) ** 2) / 0.00006) * 0.7
        sig = _lowpass(click1 + click2, 3)
        _write_stereo_wav(p, sig, sig, gain=0.72)

    # 8. tick-tock (0.50s sharp countdown clock tick)
    p = SFX_DIR / "tick-tock.wav"
    sfx_map["tick-tock"] = "audio/sfx/tick-tock.wav"
    if force or not p.exists():
        n = int(SR * 0.50)
        t = np.arange(n, dtype=np.float32) / SR
        tick = np.sin(2 * np.pi * 2400.0 * t) * np.exp(-t * 85.0)
        body = np.sin(2 * np.pi * 620.0 * t) * np.exp(-t * 45.0) * 0.5
        sig = tick + body
        _write_stereo_wav(p, sig, sig, gain=0.68)

    # 9. water-splash (1.1s ocean splashdown / underwater plunge)
    p = SFX_DIR / "water-splash.wav"
    sfx_map["water-splash"] = "audio/sfx/water-splash.wav"
    if force or not p.exists():
        n = int(SR * 1.1)
        t = np.arange(n, dtype=np.float32) / SR
        env = np.clip(t / 0.04, 0, 1) * np.exp(-t * 2.8)
        noise_l = rng.normal(0, 1, n).astype(np.float32)
        noise_r = rng.normal(0, 1, n).astype(np.float32)
        splash_l = _lowpass(noise_l, 9) * env + np.sin(2 * np.pi * 78.0 * t) * np.exp(-t * 10.0) * 0.6
        splash_r = _lowpass(noise_r, 9) * env + np.sin(2 * np.pi * 76.0 * t) * np.exp(-t * 10.0) * 0.6
        _write_stereo_wav(p, splash_l, splash_r, gain=0.76)

    return sfx_map


if __name__ == "__main__":
    generated = generate_all_sfx(force=True)
    print(f"[StoryTold SFX] Generated {len(generated)} procedural SFX under {SFX_DIR}")
