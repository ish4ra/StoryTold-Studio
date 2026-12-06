# Hybrid Archival Media Folder (`public/archival/`)

Store verified real-world archival photos (`.jpg`, `.png`, `.webp`) and public-domain video clips (`.mp4`, `.webm`) here to mix authentic historical evidence with StoryTold Studio's custom 2D vector animations.

*(Heavy video files `*.mp4`, `*.mov`, `*.webm`, `*.mkv` inside this directory are gitignored automatically so the repository stays fast and clean.)*

## Copyright-Safe Archival Sources

- **NASA / US Navy / NOAA / US National Archives (NARA):** 100% Public Domain (Apollo missions, aviation, naval history, space footage & authentic radio audio).
- **Wikimedia Commons:** Historical photographs, maps, wreckage, and portraits under `Public Domain` or `CC BY` (include a short `sourceCredit` pill).
- **Internet Archive (`archive.org`):** Public-domain newsreels, Prelinger Archives footage, and historical broadcasts.
- **Pexels / Pixabay:** Free high-resolution B-roll video clips (storms, rainforest, ocean, night sky) for dark documentary backdrops.

> Avoid watermarked or strict-license press agencies (Getty Images, AP, Reuters) to keep monetization 100% safe from DMCA takedowns.

---

## Mode 1 — Full-Frame `archival-clip` Scene (Photo or Video + Callouts)

```json
{
  "id": "real-footage-hook",
  "type": "archival-clip",
  "src": "archival/nasa/apollo13-launch.mp4",
  "mediaType": "video",
  "trimStartSec": 4.0,
  "muted": true,
  "eraLabel": "REAL FOOTAGE • NASA 1970",
  "title": "Apollo 13 Liftoff",
  "sourceCredit": "NASA / PUBLIC DOMAIN",
  "filterMode": "film-warm",
  "callout": {
    "x": 52,
    "y": 48,
    "radius": 82,
    "label": "SATURN V • APR 11, 1970",
    "highlightHeadline": "56 HOURS BEFORE THE EXPLOSION"
  },
  "narration": "On April eleventh nineteen seventy, Apollo thirteen lifted off normally..."
}
```

## Mode 2 — Picture-in-Picture `proofOverlay` on ANY 2D Animated Scene

Drop `proofOverlay` onto any `animated-scene` (or `radar-map`, `timeline-stat`, etc.) to spring in a real archival photograph or looping clip mid-scene with an automatic `camera-shutter` SFX:

```json
{
  "id": "wooden-hut-loop",
  "type": "animated-scene",
  "animationId": "juliane-rescue",
  "badge": "DAY 11 • RESCUED ALIVE",
  "proofOverlay": {
    "src": "archival/juliane/real-survivor.jpg",
    "mediaType": "photo",
    "caption": "Juliane Koepcke After Rescue (1971)",
    "sourceCredit": "Wikimedia Commons",
    "startSec": 1.2,
    "durationSec": 3.4,
    "position": "top-right"
  },
  "narration": "The next morning, local lumberjacks found her..."
}
```
