<p align="center">
  <img src="docs/banner.svg" alt="StoryTold Studio — Reusable Documentary Video Engine" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Remotion-4.x-38BDF8?style=flat-square&logo=react&logoColor=white" alt="Remotion 4" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Formats-9%3A16_%26_16%3A9-F97316?style=flat-square" alt="Dual Aspect Ratios" />
  <img src="https://img.shields.io/badge/Themes-7_Presets-D9A441?style=flat-square" alt="7 Theme Presets" />
  <img src="https://img.shields.io/badge/Audio-ElevenLabs_%7C_Gemini_TTS_%7C_Kokoro-10B981?style=flat-square" alt="Multi-Provider TTS" />
  <img src="https://img.shields.io/badge/License-MIT-64748B?style=flat-square" alt="MIT License" />
</p>

<p align="center">
  Turn structured JSON storyboards and custom 2D vector scenes into <strong>1–3 minute animated documentaries</strong> in both <strong>9:16 Vertical</strong> (TikTok / Reels / Shorts) and <strong>16:9 Landscape</strong> (YouTube) — rendered 100% locally with zero cloud-rendering fees.
</p>

<p align="center">
  <a href="https://www.youtube.com/@storytold-media" target="_blank"><img src="docs/badges/youtube.svg" alt="StoryTold on YouTube" height="50" /></a>&nbsp;&nbsp;<a href="https://www.tiktok.com/@storytold.media" target="_blank"><img src="docs/badges/tiktok.svg" alt="StoryTold on TikTok" height="50" /></a>&nbsp;&nbsp;<a href="https://www.instagram.com/storytold.media/" target="_blank"><img src="docs/badges/instagram.svg" alt="StoryTold on Instagram" height="50" /></a>
  <br />
  <a href="https://www.facebook.com/storytold.meta/" target="_blank"><img src="docs/badges/facebook.svg" alt="StoryTold on Facebook" height="50" /></a>&nbsp;&nbsp;<a href="https://x.com/storytoldmedia" target="_blank"><img src="docs/badges/x.svg" alt="StoryTold on X" height="50" /></a>
</p>

---

## Visual Showcase

### Live 2D Animated Scenes & Multi-Theme Presets
> One reusable Remotion engine — auto-playing real rendered scenes across **Apollo Space**, **Vintage 1945 Archive**, and **Modern Radar** aesthetics.

| Apollo 13 — 2D Cutaway Explosion (`apollo-space`) | Apollo 13 — 2,760°C Reentry Blackout (`apollo-space`) | Flight 19 — Naval Chart (`vintage-archive`) |
| :---: | :---: | :---: |
| ![Apollo 13 Cutaway Explosion](docs/previews/apollo-explosion.gif) | ![Apollo 13 Fiery Reentry](docs/previews/apollo-reentry.gif) | ![Flight 19 Vintage Chart](docs/previews/vintage-chart.gif) |

### 16:9 Landscape Documentary Output

| Official Radio Console & Live Waveform | Radar Telemetry Reconstruction |
| :---: | :---: |
| ![Radio Console](docs/previews/landscape-radio.png) | ![Radar Telemetry](docs/previews/landscape-radar.png) |

---

## Architecture Pipeline

```mermaid
flowchart LR
    A["Episode Storyboard\n(episodes/*.json)"] --> B["Audio & Sync Builder\n(scripts/build_episode.py)"]
    B --> C["Voiceover Provider\nElevenLabs / Gemini 2.5 TTS\nKokoro Local / External MP3"]
    B --> D["Exact Word Sync\nNative Timestamps or\nLocal faster-whisper"]
    B --> E["Snowfall Ambient Synth\nor Custom Music + Ducking"]
    C & D & E --> F["Synced Manifest\n(src/data/active-episode.json)"]
    F --> G["Remotion Studio\nLive Frame Scrubbing"]
    G --> H["9:16 Vertical MP4\n(1080×1920)"]
    G --> I["16:9 Landscape MP4\n(1920×1080)"]
```

---

## Core Capabilities

### 9 Modular Scene Templates (`src/components/scenes/`)
Every scene adapts cleanly to both **9:16** and **16:9** safe zones:

| Scene Type | Use Case | Highlights |
| :--- | :--- | :--- |
| `animated-scene` | **Custom 2D animated storytelling** | Code-driven SVG vector worlds (spacecraft cutaways, orbital slingshots, explosions, reentry plasma, ocean waves — zero static slideshows) |
| `radar-map` | Flight, naval & search tracks | Animated SVG radar sweep, moving beacon, anomaly alerts, live telemetry HUD |
| `radio-transcript` | ATC, NASA & distress calls | Real frequency spectrum (`@remotion/media-utils`) for archival clips, speaker cards, flatline signal-loss state |
| `title-card` | Documentary hook opener | Animated radar rings / vintage compass rose, case-file stamp, glowing divider |
| `chapter-beat` | Act dividers for 2–3 min pacing | Watermarked chapter numeral, glowing rule, tension hook |
| `evidence-card` | Investigative dossiers | Framed evidence visual, case badge, staggered verified facts & source citation |
| `split-reveal` | Contrasts & turning points | Dual-panel comparison (stacked on 9:16, side-by-side on 16:9) |
| `timeline-stat` | Scale, impact & chronology | Animated number counters + chronological milestone cards |
| `illustrated-scene` | Narrative art & archival photos | 2.5D Ken Burns camera motion, atmospheric particles, stat cards & outro CTA |

### 7 Built-In Story Theme Presets (`themePreset`) & 4 Caption Styles (`captionStyle`)

| Theme Preset | Best For | Visual Identity |
| :--- | :--- | :--- |
| `apollo-space` | Space missions & orbital survival | Deep Cosmic `#040710` + Mission Orange `#F97316` & Instrument Cyan `#38BDF8` |
| `modern-radar` | Modern aviation, cyber & tech mysteries | Obsidian `#060A12` + Radar Cyan `#38BDF8`, digital scanlines |
| `vintage-archive` | 1940s / historical & naval mysteries | Warm Charcoal `#0D0A07` + Antique Brass `#D9A441`, editorial serif, compass rose & 16mm grain |
| `abyssal-ocean` | Deep-sea survival, caves & submarines | Mariana Black-Teal `#030B0F` + Sonar Teal `#14B8A6` |
| `misty-mountain` | Mountain crashes & alpine survival | Foggy Pine `#080D0B` + Mist Mint `#34D399` & Flare Orange `#F97316` |
| `valor-memorial` | Historical heroes & memorials | Smoke Obsidian `#0B0809` + Honor Gold `#EAB308` & Crimson `#DC2626`, editorial serif |
| `noir-coldcase` | True crime & unsolved cold cases | Pitch Noir `#08080A` + Cold Silver `#E2E8F0` & Case Red `#EF4444` |

**Caption Styles:** `viral-pop` *(high-retention 3-word spring bounce)* · `cinema-subtitle` *(clean Netflix-style text)* · `glass-pill` · `bold-impact` · `archival-bar`

### v3 High-Retention Viral Shorts Engine (`"pacing": "shorts"`)
- **Zero Dead Air Audio Trimming:** Automatically trims leading/trailing silence from every TTS clip (`trim_silence_wav`) and tightens scene cuts to `0.12s` so momentum never drops.
- **50–75s Retention Guardrail:** Warns automatically if a Shorts script exceeds the 75-second high-APV sweet spot.
- **First-2-Second Pattern-Interrupt Hook:** Instant spring punch-in (`viralMotion`), optional bold `hookBanner`, and `0.02s` bass impact drop (`autoSfx`).
- **Built-In Procedural SFX Library (`scripts/sfx_generator.py`):** 9 zero-copyright broadcast WAVs (`impact-boom`, `whoosh`, `alarm-beep`, `heartbeat`, `riser`, `static-burst`, `camera-shutter`, `tick-tock`, `water-splash`) synced per scene.
- **Seamless Loop Mode (`seamlessLoop: true`):** Removes end fade-outs so the final phrase flows straight back into Frame 0 (boosting APV past 100%).
- **Versioned Backups (`npm run backup`):** Automatically snapshots core engine files into `backups/<date>_<label>/` before major upgrades.

### Multi-Provider Voiceover & Smart Audio Engine
- **ElevenLabs (`--provider elevenlabs`)** — Real documentary voice actors (`brian`, `daniel`, `george`, `adam`, `callum`) with native `/with-timestamps` word sync.
- **Gemini 2.5 Flash TTS (`--provider gemini`)** — Expressive human narration (`Charon`, `Fenrir`, `Orus`) with custom `voiceStylePrompt` acting direction.
- **Kokoro-82M Local (`--provider kokoro`)** — Free offline neural TTS (`bm_george`, `am_onyx`) + local `faster-whisper` word alignment.
- **External Human Audio (`--provider external`)** — Drop any `.mp3`/`.wav` recording and auto-sync every caption via local `faster-whisper`.
- **Archival Audio Clips & Smart Ducking** — Attach real radio/ATC clips (`audioClip`) to pause narration, drive live frequency waveforms, and duck background music smoothly. If no custom `musicSrc` is provided, a copyright-free **Snowfall-style** dark ambient pad is synthesized automatically.

---

## Quick Start (macOS & Windows)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/ish4ra/storytold-studio.git
cd storytold-studio
npm install
npx remotion browser ensure
```

### 2. Set Up the Python Audio Pipeline
```bash
# macOS / Linux
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Windows (PowerShell)
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```

### 3. Configure Optional Free Voiceover API Keys (Local `.env`)
Create a local `.env` file in the project root *(automatically gitignored)*:
```env
ELEVENLABS_API_KEY=your_elevenlabs_key
GEMINI_API_KEY=your_google_ai_studio_key
```

### 4. Build Audio, Preview Live & Render MP4
```bash
# Generate narration, exact word timestamps & copyright-free score
.venv/bin/python scripts/build_episode.py episodes/juliane-koepcke-shorts.json

# Audition all 20 built-in copyright-free music presets (15s stereo WAVs -> out/music-previews/)
npm run gen:music-previews

# Swap soundtrack without spending TTS credits (procedural preset OR custom MP3 in public/audio/music/)
.venv/bin/python scripts/build_episode.py episodes/juliane-koepcke-shorts.json --music-only --music-style aura-dark-synth
.venv/bin/python scripts/build_episode.py episodes/juliane-koepcke-shorts.json --music-only --music-src audio/music/track.mp3 --music-start 12.0

# Launch interactive Remotion Studio in your browser
npm run studio

# Render Full HD MP4 locally
npm run render:vertical    # 1080×1920 (TikTok / Reels / Shorts)
npm run render:landscape   # 1920×1080 (YouTube)
```

---

## Project Structure

```text
storytold-studio/
├── episodes/                    # Portable JSON storyboards
│   ├── juliane-koepcke-shorts.json  # 65s high-retention 7-scene viral Short
│   ├── apollo-13-animated.json  # Full 2m 38s custom 2D animated episode
│   ├── flight-19-full.json      # Full vintage-archive historical episode
│   └── mh370-teaser.json        # Modern-radar hybrid showcase
├── public/archival/             # Hybrid real archival photos & public-domain clips (videos gitignored)
├── public/audio/music/          # Drop external copyright-free MP3/WAV tracks here (gitignored)
├── scripts/
│   ├── build_episode.py         # Multi-provider TTS, Whisper sync, dead-air trim & music swap
│   ├── music_library.py         # 20 original copyright-free scores across 5 mood categories
│   ├── sfx_generator.py         # 9 procedural stereo SFX cues
│   └── backup_snapshot.py       # Timestamped core-engine backup snapshots
├── src/
│   ├── components/
│   │   ├── animations/          # Custom 2D SVG animation modules (apollo13/, juliane/)
│   │   ├── scenes/              # 10 responsive scene templates (incl. archival-clip & animated-scene)
│   │   ├── ArchivalProofOverlay.tsx  # Picture-in-Picture real archival evidence card overlay
│   │   ├── CinematicOverlay.tsx
│   │   └── KineticCaptions.tsx
│   ├── theme.tsx                # 7 theme presets & responsive layout system
│   ├── StoryToldVideo.tsx       # Master composition, archival audio & ducking
│   └── Root.tsx                 # 9:16 & 16:9 Remotion entry points
└── docs/                        # Vector hero banner & rendered previews
```

---

## License

Released under the [MIT License](LICENSE).  
*(Remotion is free for individuals and teams up to 3 people under the [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).)*
