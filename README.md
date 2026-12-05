<p align="center">
  <img src="docs/banner.jpg" alt="StoryTold Studio — Reusable Documentary Video Engine" width="100%" />
</p>

<h1 align="center">StoryTold Studio</h1>

<p align="center">
  <strong>A reusable, code-driven dark documentary video engine built with Remotion, React, TypeScript & multi-provider neural audio.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Remotion-4.x-38BDF8?style=for-the-badge&logo=react&logoColor=white" alt="Remotion 4" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Aspect_Ratios-9%3A16_%26_16%3A9-F59E0B?style=for-the-badge" alt="Dual Aspect Ratios" />
  <img src="https://img.shields.io/badge/Audio-ElevenLabs_%7C_Gemini_TTS_%7C_Kokoro-10B981?style=for-the-badge" alt="Multi-Provider TTS" />
  <img src="https://img.shields.io/badge/License-MIT-94A3B8?style=for-the-badge" alt="MIT License" />
</p>

---

## Overview

**StoryTold Studio** turns a structured JSON storyboard into broadcast-ready, 1–3 minute animated investigative documentaries in **both 9:16 Vertical (1080×1920)** for TikTok / Reels / YouTube Shorts and **16:9 Landscape (1920×1080)** for YouTube — rendered 100% locally with zero cloud-rendering fees.

Instead of rebuilding timelines from scratch for every episode, every visual template, kinetic caption track, radar simulation, archival audio console, and ambient music ducking curve is driven directly from a portable episode JSON file.

---

## Visual Showcase

| 16:9 YouTube — Radio Console & Waveform | 16:9 YouTube — Radar Telemetry Reconstruction |
| :---: | :---: |
| ![Radio Console](docs/previews/landscape-radio.png) | ![Radar Telemetry](docs/previews/landscape-radar.png) |

<p align="center">
  <img src="docs/previews/vertical-radar.png" alt="9:16 Modern Radar Theme" width="240" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/previews/vintage-chart.png" alt="9:16 Vintage Archive Chart Theme" width="240" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/previews/vintage-evidence.png" alt="9:16 Vintage Archive Evidence Dossier" width="240" />
</p>
<p align="center"><em>Same reusable engine — automatically switching between <code>modern-radar</code> (left) and <code>vintage-archive</code> (center &amp; right) via JSON theme presets.</em></p>

---

## Pipeline Architecture

```mermaid
flowchart LR
    A["Episode Storyboard\n(episodes/*.json)"] --> B["Audio & Sync Builder\n(scripts/build_episode.py)"]
    B --> C["Voiceover Provider\nElevenLabs / Gemini 2.5 TTS\nKokoro Local / External MP3"]
    B --> D["Local faster-whisper\nWord-Level Timestamps"]
    B --> E["Snowfall Ambient Synth\nor Custom Music + Ducking"]
    C & D & E --> F["Synced Manifest\n(src/data/active-episode.json)"]
    F --> G["Remotion Studio\nLive Frame-by-Frame Preview"]
    G --> H["9:16 Vertical MP4\n(1080x1920)"]
    G --> I["16:9 Landscape MP4\n(1920x1080)"]
```

---

## Reusable Scene Library (8 Hybrid Templates)

Every scene adapts automatically between **9:16 Vertical** and **16:9 Landscape** safe zones:

| Scene Type | Purpose | Visual & Motion Capabilities |
| :--- | :--- | :--- |
| `title-card` | Documentary hook opener | Animated radar rings, rotating sweep, case-file eyebrow, glowing divider |
| `illustrated-scene` | Narrative artwork & archival photos | 2.5D Ken Burns camera (`zoom-in`, `zoom-out`, `pan-left`, `pan-right`), drifting particles, animated stat cards, outro CTA |
| `chapter-beat` | Tension reset for 2-minute pacing | Giant watermarked chapter numeral, glowing rule, suspense hook statement |
| `radar-map` | Flight, maritime & search reconstructions | Live SVG radar sweep, coordinate grid, animated moving beacon, anomaly alert state, telemetry HUD |
| `radio-transcript` | ATC, 911 & black-box dialogues | Real live frequency spectrum (`@remotion/media-utils`) for archival audio clips, speaker role cards, flatline signal-loss alert |
| `evidence-card` | Investigative dossier breakdown | Framed glass evidence photo, case code badge, staggered verified fact cards, source citation |
| `split-reveal` | Contrasts & turning points | Responsive dual-panel comparison (stacked in 9:16, side-by-side in 16:9) |
| `timeline-stat` | Scale, impact & chronology | Animated number counters + chronological milestone cards |

---

## Built-In Story Theme Presets & Caption Styles

Every story has its own atmosphere — instead of forcing one look onto every episode, set `"themePreset"` and `"captionStyle"` in your episode JSON to transform colors, typography, film grain, radar/compass geometry, and captions automatically:

| Theme Preset | Best For | Palette & Typography |
| :--- | :--- | :--- |
| `modern-radar` | Modern aviation, cyber, tech mysteries (e.g. MH370) | Obsidian `#060A12` + Radar Cyan `#38BDF8`, geometric sans, digital scanlines |
| `vintage-archive` | 1940s/historical mysteries, naval & classic aviation (e.g. Flight 19) | Warm Charcoal `#0D0A07` + Antique Brass `#D9A441`, editorial serif, compass rose & 16mm grain |
| `abyssal-ocean` | Deep-sea survival, submarines, underwater caves | Mariana Black-Teal `#030B0F` + Sonar Teal `#14B8A6`, deep ocean vignette |
| `misty-mountain` | Mountain crashes, forest/alpine survival | Foggy Pine Slate `#080D0B` + Mist Mint `#34D399` & Flare Orange `#F97316` |
| `valor-memorial` | War heroes, historical courage & memorials | Smoke Obsidian `#0B0809` + Honor Gold `#EAB308` & Crimson `#DC2626`, editorial serif |
| `noir-coldcase` | True crime, unsolved cold cases | Pitch Noir `#08080A` + Cold Silver `#E2E8F0` & Case Red `#EF4444`, high-contrast grain |

**Caption Styles (`captionStyle`):** `glass-pill` • `cinema-subtitle` *(Netflix-style clean text, no box)* • `bold-impact` *(viral uppercase kinetic)* • `archival-bar` *(monospace dossier strip)*

---

## Multi-Provider Voiceover & Audio Features

`scripts/build_episode.py` supports human-grade narration from multiple providers plus automatic word-level caption alignment:

| Provider | CLI Flag | Auth / Setup | Highlights |
| :--- | :--- | :--- | :--- |
| **ElevenLabs** | `--provider elevenlabs` | `ELEVENLABS_API_KEY` | Real documentary male voices (`daniel`, `george`, `brian`, `adam`, `callum`) + native `/with-timestamps` sync |
| **Gemini 2.5 Flash TTS** | `--provider gemini` | `GEMINI_API_KEY` | Expressive human pacing (`Charon`, `Fenrir`, `Orus`) with custom `voiceStylePrompt` acting direction |
| **Kokoro-82M (Local)** | `--provider kokoro` | 100% Free & Offline | Warm, deep local neural male voices (`bm_george`, `am_onyx`) running on Apple Silicon / CPU |
| **External Human MP3** | `--provider external` | None | Drop any MP3/WAV exported from ElevenLabs Web, Google AI Studio, or your own mic + auto `faster-whisper` sync |
| **Edge-TTS** | `--provider edge-tts` | Free | Lightweight rapid-prototyping fallback |

### Real Archival Audio Clips & Smart Music Ducking
- **Authentic Clips:** Attach any real `.mp3` / `.wav` recording (`audioClip: { src, label, trimStartSec, volume }`) to any scene. The builder automatically pauses narration around the clip, measures duration, ducks the music, and drives the real-time audio spectrum waveform.
- **Snowfall-Style Dark Ambient:** If `musicSrc` is omitted, the builder synthesizes a copyright-free, dreamy minor-9th melancholic ambient pad with stereo hall reverb (`F#m9 → Dmaj7 → Bm9 → C#m7`). Or drop in your own background track with `musicSrc` + `musicStartSec` — smart auto-ducking lowers music smoothly under speech and swells gently during silent beats.

---

## Quick Start (macOS & Windows)

### 1. Clone & Install Node Dependencies
```bash
git clone https://github.com/ish4ra/StoryTold-Studio.git
cd StoryTold-Studio
npm install
npx remotion browser ensure
```

### 2. Set Up the Python Audio Pipeline
**macOS / Linux:**
```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

**Windows (PowerShell):**
```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```

### 3. Build an Episode's Narration, Timestamps & Ambient Score
```bash
# Auto-selects best available provider (ElevenLabs -> Gemini TTS -> Kokoro Local -> Edge-TTS)
.venv/bin/python scripts/build_episode.py episodes/flight-19-full.json

# Or force a specific provider:
ELEVENLABS_API_KEY=your_key .venv/bin/python scripts/build_episode.py episodes/flight-19-full.json --provider elevenlabs
GEMINI_API_KEY=your_key .venv/bin/python scripts/build_episode.py episodes/flight-19-full.json --provider gemini
```

### 4. Preview Live in Remotion Studio
```bash
npm run studio
```

### 5. Render Full HD MP4 Videos Locally
```bash
npm run render:vertical    # out/episode-9x16.mp4 (1080x1920)
npm run render:landscape   # out/episode-16x9.mp4 (1920x1080)
npm run render:both        # renders both aspect ratios
```

---

## Project Structure

```text
StoryTold-Studio/
├── episodes/                  # Portable JSON storyboards (1 file = 1 full episode)
│   ├── flight-19-full.json    # Complete ~2-minute documentary episode
│   └── mh370-teaser.json      # 44-second hybrid showcase teaser
├── public/
│   ├── assets/                # Illustrations & archival photography
│   └── audio/                 # Generated/custom voiceovers, music & archival clips
├── scripts/
│   └── build_episode.py       # Multi-provider TTS + Whisper sync + Snowfall ambient synth
├── src/
│   ├── components/
│   │   ├── scenes/            # 8 modular responsive scene templates
│   │   ├── CinematicOverlay.tsx
│   │   └── KineticCaptions.tsx
│   ├── types/episode.ts       # Strict TypeScript episode schema
│   ├── StoryToldVideo.tsx     # Master timeline, archival audio & ducking engine
│   └── Root.tsx               # 9:16 & 16:9 Remotion compositions
└── docs/                      # Banner & rendered showcase previews
```

---

## License

Released under the [MIT License](LICENSE).  
*(Note: Remotion is free for individuals and teams up to 3 people under the [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).)*
