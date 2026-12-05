# StoryTold Studio — Reusable Remotion Video Engine

A reusable, 100% free local storytelling video engine built with **Remotion + React + TypeScript + Edge-TTS** for the **StoryTold** channel.

## Capabilities
- **Dual Aspect Ratio from One Story Spec:** Renders both **9:16 Vertical (1080×1920)** for TikTok/Reels/Shorts and **16:9 Landscape (1920×1080)** for YouTube from a single JSON episode file.
- **Hybrid Scene System:**
  - `title-card` — Cinematic chapter opener with animated radar rings and date stamp.
  - `illustrated-scene` — AI-generated artwork or archival photos with 2.5D Ken Burns camera motion (`zoom-in`, `zoom-out`, `pan-right`, `pan-left`), drifting atmospheric particles, headline overlays, and animated stat cards.
  - `radar-map` — Custom animated SVG radar sweep, coordinate grid, moving trajectory & beacon, anomaly alert state, and live telemetry HUD.
  - `radio-transcript` — Documentary ATC/radio receiver HUD with live animated waveform, timestamped lines, and flatline signal-loss alert.
  - `timeline-stat` — Animated numerical counters and chronological milestone timeline.
- **Free Voiceover + Word-Level Captions:** Uses Microsoft **Edge-TTS** neural voices (`scripts/build_episode.py`) with native `WordBoundary` millisecond timestamps to drive kinetic word-highlighted captions automatically.
- **Royalty-Free Dark Ambient Audio:** Automatically synthesizes a dark documentary ambient bed if no custom `musicSrc` is provided (or drop your own `.mp3`/`.wav` into `public/audio/` and set `musicSrc`).

## Fresh Setup (macOS & Windows)

### 1. Install Node & Remotion dependencies
```bash
npm install
npx remotion browser ensure
```

### 2. Install Python voiceover pipeline (`edge-tts`)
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

## Workflow for New Episodes
1. Create a new JSON storyboard under `episodes/` (use `episodes/mh370-teaser.json` as a template) and place custom illustrations/photos in `public/assets/`.
2. Generate voiceover, exact word timestamps, and ambient score:
   - macOS/Linux: `.venv/bin/python scripts/build_episode.py episodes/your-episode.json`
   - Windows: `.venv\Scripts\python scripts\build_episode.py episodes\your-episode.json`
3. Preview live in **Remotion Studio** (interactive timeline scrubbing & hot-reload):
   ```bash
   npm run studio
   ```
4. Render Full HD MP4 videos locally:
   ```bash
   npm run render:vertical    # out/preview-9x16.mp4 (1080x1920)
   npm run render:landscape   # out/preview-16x9.mp4 (1920x1080)
   npm run render:both        # renders both aspect ratios
   ```
