#!/usr/bin/env python3
"""
StoryTold Studio — 100% Original Copyright-Free Procedural Music Library.

Generates stereo 44.1 kHz 16-bit WAV documentary scores with zero Content ID risk:
  - snowfall          : Melancholic F#m9 slowed dark ambient felt-pad + crystalline shimmer
  - aura-dark-synth   : Deep C-minor slowed dark synthwave + warm 808 sub pulses + aura shimmer
  - mystery-pulse     : Investigative D-minor ticking clock pulse + eerie glass harmonics + sub-drone
  - survival-tension  : Dramatic A-minor cello-like swells + 64 BPM heartbeat sub + atmospheric wind

Run directly to render 20-second stereo preview tracks into out/music-previews/:
  .venv/bin/python scripts/music_library.py --preview
"""

from __future__ import annotations

import argparse
import math
import wave
from pathlib import Path
from typing import Dict, Tuple

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100

MUSIC_PRESETS: Tuple[str, ...] = (
    "snowfall",
    "aura-dark-synth",
    "mystery-pulse",
    "survival-tension",
)


def _write_stereo_wav(
    out_path: Path,
    left: np.ndarray,
    right: np.ndarray,
    duration_sec: float,
    target_peak: float = 0.76,
    fade_in_sec: float = 1.2,
    fade_out_sec: float = 2.0,
) -> None:
    n = len(left)
    t = np.arange(n, dtype=np.float32) / SR

    fade_in = np.clip(t / max(fade_in_sec, 0.05), 0.0, 1.0)
    fade_out = np.clip((duration_sec - t) / max(fade_out_sec, 0.05), 0.0, 1.0)
    env = fade_in * fade_out

    out_l = left * env
    out_r = right * env

    # Gentle soft-clip warmth before peak normalization
    out_l = np.tanh(out_l * 1.15)
    out_r = np.tanh(out_r * 1.15)

    peak = float(max(np.max(np.abs(out_l)), np.max(np.abs(out_r)), 1e-6))
    scale = target_peak / peak
    stereo = np.empty((n, 2), dtype="<i2")
    stereo[:, 0] = np.clip(out_l * scale * 32767.0, -32768, 32767).astype("<i2")
    stereo[:, 1] = np.clip(out_r * scale * 32767.0, -32768, 32767).astype("<i2")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(stereo.tobytes())


def _apply_hall_reverb(
    left: np.ndarray,
    right: np.ndarray,
    taps: Tuple[Tuple[float, float], ...],
) -> Tuple[np.ndarray, np.ndarray]:
    n = len(left)
    wet_l = left.copy()
    wet_r = right.copy()
    for delay_sec, gain in taps:
        d = int(delay_sec * SR)
        if 0 < d < n:
            wet_l[d:] += right[:-d] * gain
            wet_r[d:] += left[:-d] * gain
    return wet_l, wet_r


def synthesize_snowfall(out_path: Path, duration_sec: float, seed: int = 42) -> None:
    """Dreamy, melancholic dark-ambient felt-pad in F#m9 (Øneheart-inspired aesthetic)."""
    n = int(math.ceil(duration_sec * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(seed)

    chords = [
        [92.50, 185.00, 220.00, 277.18, 329.63, 415.30],  # F#m9
        [73.42, 146.83, 220.00, 277.18, 369.99, 440.00],  # Dmaj7
        [61.74, 123.47, 185.00, 220.00, 277.18, 369.99],  # Bm9
        [69.30, 138.59, 207.65, 246.94, 329.63, 415.30],  # C#m7
    ]
    motif_notes = [554.37, 493.88, 440.00, 369.99, 329.63, 440.00, 415.30, 329.63]

    chord_dur = 5.0
    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    for c_idx in range(int(math.ceil(duration_sec / chord_dur))):
        start_s = int(c_idx * chord_dur * SR)
        end_s = min(n, int((c_idx + 1) * chord_dur * SR))
        if start_s >= n:
            break
        ts = np.arange(end_s - start_s, dtype=np.float32) / SR
        env = np.sin(np.pi * np.clip(ts / chord_dur, 0.0, 1.0)) ** 0.72
        chord = chords[c_idx % len(chords)]

        pad_l = np.zeros_like(ts)
        pad_r = np.zeros_like(ts)
        for idx_f, freq in enumerate(chord):
            weight = 0.26 if idx_f == 0 else (0.14 if idx_f < 3 else 0.075)
            detune = 0.0028 * (1 if idx_f % 2 == 0 else -1)
            pad_l += weight * (
                np.sin(2.0 * np.pi * freq * (1.0 + detune) * ts)
                + 0.22 * np.sin(2.0 * np.pi * freq * 2.0 * ts + 0.4)
            )
            pad_r += weight * (
                np.sin(2.0 * np.pi * freq * (1.0 - detune) * ts + 0.35)
                + 0.22 * np.sin(2.0 * np.pi * freq * 2.0 * ts + 0.9)
            )

        m_freq = motif_notes[c_idx % len(motif_notes)]
        m_env = np.exp(-ts * 1.15) * np.clip(ts / 0.12, 0.0, 1.0)
        motif = 0.095 * m_env * (
            np.sin(2.0 * np.pi * m_freq * ts) + 0.18 * np.sin(2.0 * np.pi * m_freq * 2.0 * ts)
        )
        pan_l = 0.65 if c_idx % 2 == 0 else 0.35
        left[start_s:end_s] += (pad_l * env) + motif * pan_l
        right[start_s:end_s] += (pad_r * env) + motif * (1.0 - pan_l)

    wet_l, wet_r = _apply_hall_reverb(
        left, right, ((0.11, 0.36), (0.23, 0.28), (0.39, 0.22), (0.61, 0.16), (0.89, 0.11))
    )
    kernel = np.ones(48, dtype=np.float32) / 48.0
    air_l = np.convolve(rng.normal(0.0, 1.0, n).astype(np.float32), kernel, mode="same") * 0.025
    air_r = np.convolve(rng.normal(0.0, 1.0, n).astype(np.float32), kernel, mode="same") * 0.025

    breath = 0.86 + 0.14 * np.sin(2.0 * np.pi * 0.06 * t)
    _write_stereo_wav(out_path, (wet_l + air_l) * breath, (wet_r + air_r) * breath, duration_sec, 0.72)


def synthesize_aura_dark_synth(out_path: Path, duration_sec: float, seed: int = 108) -> None:
    """
    Slowed dark atmospheric synthwave / Aura edit score in C minor (80 BPM):
      - Cm9 -> Abmaj7 -> Fm9 -> G7sus4 lush detuned analog pad
      - Deep 808-style warm sub-bass pulses hitting on strong bar beats
      - Hypnotic wide-stereo 8th-note synth shimmer arp + subtle dark tape air
    """
    n = int(math.ceil(duration_sec * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(seed)

    bpm = 80.0
    beat_sec = 60.0 / bpm  # 0.75s
    bar_sec = beat_sec * 4.0  # 3.0s
    chord_dur = bar_sec * 2.0  # 6.0s per chord

    # C minor moody aura progression
    chords = [
        [65.41, 130.81, 155.56, 196.00, 233.08, 293.66],  # Cm9
        [51.91, 103.83, 155.56, 196.00, 246.94, 311.13],  # Abmaj7(#11)
        [43.65, 87.31, 130.81, 155.56, 196.00, 261.63],   # Fm9
        [49.00, 98.00, 130.81, 174.61, 196.00, 293.66],   # G7sus4
    ]
    arp_patterns = [
        [523.25, 466.16, 392.00, 311.13, 392.00, 466.16, 587.33, 466.16],
        [415.30, 392.00, 311.13, 261.63, 311.13, 392.00, 466.16, 392.00],
        [349.23, 311.13, 261.63, 233.08, 261.63, 311.13, 392.00, 311.13],
        [392.00, 349.23, 293.66, 261.63, 293.66, 349.23, 466.16, 392.00],
    ]

    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    for c_idx in range(int(math.ceil(duration_sec / chord_dur))):
        start_s = int(c_idx * chord_dur * SR)
        end_s = min(n, int((c_idx + 1) * chord_dur * SR))
        if start_s >= n:
            break
        ts = np.arange(end_s - start_s, dtype=np.float32) / SR
        chord = chords[c_idx % len(chords)]

        # Smooth crossfade envelope with sidechain-like rhythmic duck on beats
        pad_env = np.clip(ts / 0.45, 0.0, 1.0) * np.clip((chord_dur - ts) / 0.55, 0.0, 1.0)
        beat_phase = (ts % (beat_sec * 2.0)) / (beat_sec * 2.0)
        sidechain = 0.72 + 0.28 * np.clip(beat_phase / 0.25, 0.0, 1.0)
        env = pad_env * sidechain

        pad_l = np.zeros_like(ts)
        pad_r = np.zeros_like(ts)
        # Warm band-limited dark analog saw pad (harmonics 1..4 with slow brightness LFO)
        bright = 0.55 + 0.35 * np.sin(2.0 * np.pi * 0.08 * (ts + c_idx * chord_dur))
        for idx_f, freq in enumerate(chord[1:]):  # skip deepest root here (808 handles sub)
            w = 0.16 if idx_f < 2 else 0.09
            det = 0.0042 * (1 if idx_f % 2 == 0 else -1)
            f_l = freq * (1.0 + det)
            f_r = freq * (1.0 - det)
            pad_l += w * (
                np.sin(2.0 * np.pi * f_l * ts)
                + 0.38 * bright * np.sin(2.0 * np.pi * f_l * 2.0 * ts + 0.2)
                + 0.16 * bright * np.sin(2.0 * np.pi * f_l * 3.0 * ts + 0.7)
            )
            pad_r += w * (
                np.sin(2.0 * np.pi * f_r * ts + 0.5)
                + 0.38 * bright * np.sin(2.0 * np.pi * f_r * 2.0 * ts + 0.9)
                + 0.16 * bright * np.sin(2.0 * np.pi * f_r * 3.0 * ts + 1.3)
            )

        # Deep 808 warm sub-bass hits on beat 0 and beat 4 (every half-chord)
        root_f = chord[0]
        sub = np.zeros_like(ts)
        for hit_t in (0.0, bar_sec, bar_sec + beat_sec * 2.5):
            if hit_t < chord_dur:
                dt = ts - hit_t
                mask = dt >= 0.0
                dtm = dt[mask]
                # Punchy sub pitch drop + long saturated decay
                f_inst = root_f * (1.0 + 0.55 * np.exp(-dtm * 24.0))
                phase = 2.0 * np.pi * np.cumsum(f_inst) / SR
                s_env = np.clip(dtm / 0.015, 0.0, 1.0) * np.exp(-dtm * 0.95)
                sub[mask] += 0.42 * s_env * np.tanh(1.8 * np.sin(phase))

        # Ethereal slowed dark synth arpeggio shimmer (every 8th note)
        arp = arp_patterns[c_idx % len(arp_patterns)]
        step_sec = beat_sec * 0.5  # 0.375s
        arp_l = np.zeros_like(ts)
        arp_r = np.zeros_like(ts)
        for step_i in range(int(chord_dur / step_sec)):
            st = step_i * step_sec
            s0 = int(st * SR)
            s1 = min(len(ts), int((st + 0.9) * SR))
            if s0 >= len(ts):
                break
            nt = np.arange(s1 - s0, dtype=np.float32) / SR
            nf = arp[step_i % len(arp)]
            n_env = np.clip(nt / 0.012, 0.0, 1.0) * np.exp(-nt * 4.2)
            tone = 0.085 * n_env * (
                np.sin(2.0 * np.pi * nf * nt) + 0.28 * np.sin(2.0 * np.pi * nf * 2.0 * nt)
            )
            pan = 0.25 + 0.5 * ((step_i % 4) / 3.0)
            arp_l[s0:s1] += tone * (1.0 - pan)
            arp_r[s0:s1] += tone * pan

        left[start_s:end_s] += (pad_l * env) + sub + arp_l
        right[start_s:end_s] += (pad_r * env) + sub + arp_r

    wet_l, wet_r = _apply_hall_reverb(
        left, right, ((0.14, 0.34), (0.29, 0.25), (0.47, 0.18), (0.72, 0.12))
    )
    # Soft analog tape hiss warmth
    kernel = np.ones(36, dtype=np.float32) / 36.0
    hiss_l = np.convolve(rng.normal(0.0, 1.0, n).astype(np.float32), kernel, mode="same") * 0.018
    hiss_r = np.convolve(rng.normal(0.0, 1.0, n).astype(np.float32), kernel, mode="same") * 0.018

    _write_stereo_wav(out_path, wet_l + hiss_l, wet_r + hiss_r, duration_sec, 0.78)


def synthesize_mystery_pulse(out_path: Path, duration_sec: float, seed: int = 207) -> None:
    """
    LEMMiNO / dark investigative documentary score in D minor (90 BPM):
      - Hypnotic muted electronic clock/sub-pulse (hooks immediately in 0–2s)
      - Deep hollow sub-drone cycling Dm -> Bb -> Gm -> A
      - Eerie high glass/bowed-string harmonics swelling slowly in stereo
    """
    n = int(math.ceil(duration_sec * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(seed)

    bpm = 90.0
    beat_sec = 60.0 / bpm  # 0.6667s
    eighth_sec = beat_sec * 0.5
    chord_dur = beat_sec * 8.0  # 5.333s per chord

    roots = [73.42, 58.27, 49.00, 55.00]  # D2, Bb1, G1, A1
    upper_harmonics = [
        [293.66, 349.23, 440.00, 659.25],  # Dm(add9)
        [233.08, 293.66, 349.23, 587.33],  # Bbmaj7
        [196.00, 293.66, 349.23, 523.25],  # Gm7
        [220.00, 293.66, 329.63, 440.00],  # Asus4
    ]

    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    # Continuous dark pulsing clock & muted bass ostinato
    num_steps = int(math.ceil(duration_sec / eighth_sec))
    for step in range(num_steps):
        st = step * eighth_sec
        s0 = int(st * SR)
        s1 = min(n, int((st + 0.35) * SR))
        if s0 >= n:
            break
        nt = np.arange(s1 - s0, dtype=np.float32) / SR
        c_idx = int(st // chord_dur) % len(roots)
        r_freq = roots[c_idx]

        # Muted rhythmic sub-bass pulse on every 8th note (accented on downbeats)
        accent = 1.0 if step % 4 == 0 else (0.68 if step % 2 == 0 else 0.42)
        p_env = np.clip(nt / 0.008, 0.0, 1.0) * np.exp(-nt * (9.5 if step % 2 == 0 else 15.0))
        pulse = (
            0.30
            * accent
            * p_env
            * (np.sin(2.0 * np.pi * r_freq * nt) + 0.35 * np.sin(2.0 * np.pi * r_freq * 2.0 * nt))
        )

        # Crisp documentary clock tick on off-beats / quarter beats
        tick = np.zeros_like(nt)
        if step % 2 == 0:
            t_freq = 1480.0 if step % 4 == 0 else 1120.0
            t_env = np.exp(-nt * 75.0)
            tick = 0.055 * t_env * np.sin(2.0 * np.pi * t_freq * nt)

        pan_l = 0.56 if step % 2 == 0 else 0.44
        left[s0:s1] += pulse + tick * pan_l
        right[s0:s1] += pulse + tick * (1.0 - pan_l)

    # Eerie slow-swelling bowed glass harmonics & hollow sub-drone
    for c_idx in range(int(math.ceil(duration_sec / chord_dur))):
        start_s = int(c_idx * chord_dur * SR)
        end_s = min(n, int((c_idx + 1) * chord_dur * SR))
        if start_s >= n:
            break
        ts = np.arange(end_s - start_s, dtype=np.float32) / SR
        env = np.sin(np.pi * np.clip(ts / chord_dur, 0.0, 1.0)) ** 0.85

        r_freq = roots[c_idx % len(roots)]
        drone = 0.24 * env * np.sin(2.0 * np.pi * r_freq * ts)
        glass_l = np.zeros_like(ts)
        glass_r = np.zeros_like(ts)
        for idx_h, hf in enumerate(upper_harmonics[c_idx % len(upper_harmonics)]):
            vib = 1.0 + 0.003 * np.sin(2.0 * np.pi * (0.35 + idx_h * 0.1) * ts)
            w = 0.075 if idx_h < 3 else 0.045
            glass_l += w * np.sin(2.0 * np.pi * hf * vib * ts)
            glass_r += w * np.sin(2.0 * np.pi * hf * (2.0 - vib) * ts + 0.6)

        left[start_s:end_s] += drone + glass_l * env
        right[start_s:end_s] += drone + glass_r * env

    wet_l, wet_r = _apply_hall_reverb(
        left, right, ((0.09, 0.30), (0.21, 0.22), (0.37, 0.16), (0.58, 0.10))
    )
    # Faint dark room tone
    kernel = np.ones(64, dtype=np.float32) / 64.0
    room = np.convolve(rng.normal(0.0, 1.0, n).astype(np.float32), kernel, mode="same") * 0.018
    _write_stereo_wav(out_path, wet_l + room, wet_r + room, duration_sec, 0.76, fade_in_sec=0.6)


def synthesize_survival_tension(out_path: Path, duration_sec: float, seed: int = 311) -> None:
    """
    Dramatic true-survival documentary score in A minor (64 BPM):
      - Warm bowed cello-like low-mid chords swelling organically
      - Deep 64 BPM double-thump heartbeat sub-bass (visceral stakes)
      - Subtle filtered cold wind/rain atmosphere underneath
    """
    n = int(math.ceil(duration_sec * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(seed)

    # A minor emotional survival progression
    chords = [
        [55.00, 110.00, 164.81, 220.00, 261.63, 329.63],  # Am
        [43.65, 87.31, 130.81, 174.61, 220.00, 329.63],   # Fmaj7
        [73.42, 146.83, 174.61, 220.00, 293.66, 329.63],  # Dm9
        [41.20, 82.41, 123.47, 164.81, 220.00, 246.94],   # Esus4
    ]
    chord_dur = 5.625  # 6 beats at 64 BPM
    hb_period = 1.875  # 1 lub-dub cycle every 2 beats (64 BPM)

    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    # Bowed cello/string swells
    for c_idx in range(int(math.ceil(duration_sec / chord_dur))):
        start_s = int(c_idx * chord_dur * SR)
        end_s = min(n, int((c_idx + 1) * chord_dur * SR))
        if start_s >= n:
            break
        ts = np.arange(end_s - start_s, dtype=np.float32) / SR
        env = np.sin(np.pi * np.clip(ts / chord_dur, 0.0, 1.0)) ** 0.78
        chord = chords[c_idx % len(chords)]

        str_l = np.zeros_like(ts)
        str_r = np.zeros_like(ts)
        for idx_f, freq in enumerate(chord):
            w = 0.25 if idx_f == 0 else (0.15 if idx_f < 3 else 0.075)
            vib = 1.0 + 0.004 * np.sin(2.0 * np.pi * (4.2 + idx_f * 0.2) * ts)
            # Cello harmonic richness: fundamental + 2nd + warm 3rd harmonic
            f_l = freq * vib * (1.0 + 0.002 * (1 if idx_f % 2 == 0 else -1))
            f_r = freq * vib * (1.0 - 0.002 * (1 if idx_f % 2 == 0 else -1))
            str_l += w * (
                np.sin(2.0 * np.pi * f_l * ts)
                + 0.32 * np.sin(2.0 * np.pi * f_l * 2.0 * ts + 0.3)
                + 0.12 * np.sin(2.0 * np.pi * f_l * 3.0 * ts + 0.8)
            )
            str_r += w * (
                np.sin(2.0 * np.pi * f_r * ts + 0.4)
                + 0.32 * np.sin(2.0 * np.pi * f_r * 2.0 * ts + 1.0)
                + 0.12 * np.sin(2.0 * np.pi * f_r * 3.0 * ts + 1.4)
            )

        left[start_s:end_s] += str_l * env
        right[start_s:end_s] += str_r * env

    # Deep organic lub-dub heartbeat sub-bass
    for hb_i in range(int(math.ceil(duration_sec / hb_period))):
        base_t = hb_i * hb_period
        for offset, amp, freq in ((0.0, 0.34, 56.0), (0.28, 0.22, 46.0)):
            s0 = int((base_t + offset) * SR)
            s1 = min(n, int((base_t + offset + 0.42) * SR))
            if s0 >= n:
                break
            nt = np.arange(s1 - s0, dtype=np.float32) / SR
            f_drop = freq * (1.0 + 0.4 * np.exp(-nt * 22.0))
            phase = 2.0 * np.pi * np.cumsum(f_drop) / SR
            thump = amp * np.clip(nt / 0.012, 0.0, 1.0) * np.exp(-nt * 9.0) * np.sin(phase)
            left[s0:s1] += thump
            right[s0:s1] += thump

    wet_l, wet_r = _apply_hall_reverb(
        left, right, ((0.12, 0.34), (0.26, 0.25), (0.44, 0.18), (0.68, 0.12))
    )

    # Cold filtered wind/rain swell
    kernel = np.ones(72, dtype=np.float32) / 72.0
    wind_lfo = 0.65 + 0.35 * np.sin(2.0 * np.pi * 0.09 * t)
    wind_l = np.convolve(rng.normal(0.0, 1.0, n).astype(np.float32), kernel, mode="same") * 0.032 * wind_lfo
    wind_r = np.convolve(rng.normal(0.0, 1.0, n).astype(np.float32), kernel, mode="same") * 0.032 * (1.3 - wind_lfo * 0.5)

    _write_stereo_wav(out_path, wet_l + wind_l, wet_r + wind_r, duration_sec, 0.76)


SYNTH_DISPATCH = {
    "snowfall": synthesize_snowfall,
    "aura-dark-synth": synthesize_aura_dark_synth,
    "mystery-pulse": synthesize_mystery_pulse,
    "survival-tension": synthesize_survival_tension,
}


def synthesize_music_preset(style: str, out_path: Path, duration_sec: float) -> str:
    """Synthesize requested music preset (falls back cleanly to snowfall if unknown)."""
    chosen = style if style in SYNTH_DISPATCH else "snowfall"
    SYNTH_DISPATCH[chosen](out_path, duration_sec)
    return chosen


def generate_all_previews(out_dir: Path, duration_sec: float = 20.0) -> Dict[str, Path]:
    """Render short audition WAVs for every built-in procedural music preset."""
    out_dir.mkdir(parents=True, exist_ok=True)
    outputs: Dict[str, Path] = {}
    for preset in MUSIC_PRESETS:
        target = out_dir / f"{preset}.wav"
        synthesize_music_preset(preset, target, duration_sec)
        outputs[preset] = target
        print(f"[Music Preview] Generated {target} ({duration_sec:.0f}s)")
    return outputs


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="StoryTold Studio Procedural Music Library")
    parser.add_argument("--preview", action="store_true", help="Generate 20s preview WAVs for all presets")
    parser.add_argument("--style", choices=list(MUSIC_PRESETS), help="Generate a single preset track")
    parser.add_argument("--duration", type=float, default=20.0, help="Duration in seconds (default 20)")
    parser.add_argument("--out", type=str, help="Output file or folder path")
    args = parser.parse_args()

    if args.preview or not args.style:
        target_dir = Path(args.out) if args.out else (ROOT / "out" / "music-previews")
        generate_all_previews(target_dir, duration_sec=args.duration)
    else:
        target_file = Path(args.out) if args.out else (ROOT / "out" / "music-previews" / f"{args.style}.wav")
        synthesize_music_preset(args.style, target_file, args.duration)
        print(f"[Music Library] Generated {args.style} -> {target_file}")
