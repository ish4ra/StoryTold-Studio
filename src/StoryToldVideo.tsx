import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EpisodeConfig, EpisodeScene } from './types/episode';
import { STORYTOLD_THEME } from './theme';
import { TitleCardScene } from './components/scenes/TitleCardScene';
import { IllustratedScene } from './components/scenes/IllustratedScene';
import { RadarMapScene } from './components/scenes/RadarMapScene';
import { RadioTranscriptScene } from './components/scenes/RadioTranscriptScene';
import { TimelineStatScene } from './components/scenes/TimelineStatScene';
import { ChapterBeatScene } from './components/scenes/ChapterBeatScene';
import { EvidenceCardScene } from './components/scenes/EvidenceCardScene';
import { SplitRevealScene } from './components/scenes/SplitRevealScene';
import { KineticCaptions } from './components/KineticCaptions';
import { CinematicOverlay } from './components/CinematicOverlay';

const TRANSITION_FRAMES = 12;

const SceneWrapper: React.FC<{
  scene: EpisodeScene;
  isFirst: boolean;
  isLast: boolean;
}> = ({ scene, isFirst, isLast }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [0, TRANSITION_FRAMES], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const fadeOut = isLast
    ? interpolate(frame, [Math.max(0, durationInFrames - 24), durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : interpolate(
        frame,
        [Math.max(0, durationInFrames - TRANSITION_FRAMES), durationInFrames],
        [1, 0],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }
      );

  const opacity = Math.min(fadeIn, fadeOut);

  let content: React.ReactNode = null;
  switch (scene.type) {
    case 'title-card':
      content = <TitleCardScene scene={scene} />;
      break;
    case 'illustrated-scene':
      content = <IllustratedScene scene={scene} />;
      break;
    case 'radar-map':
      content = <RadarMapScene scene={scene} />;
      break;
    case 'radio-transcript':
      content = <RadioTranscriptScene scene={scene} />;
      break;
    case 'timeline-stat':
      content = <TimelineStatScene scene={scene} />;
      break;
    case 'chapter-beat':
      content = <ChapterBeatScene scene={scene} />;
      break;
    case 'evidence-card':
      content = <EvidenceCardScene scene={scene} />;
      break;
    case 'split-reveal':
      content = <SplitRevealScene scene={scene} />;
      break;
  }

  return <AbsoluteFill style={{ opacity }}>{content}</AbsoluteFill>;
};

function computeMusicVolumeAtFrame(
  f: number,
  fps: number,
  totalFrames: number,
  episode: EpisodeConfig
): number {
  const t = f / fps;
  const baseVol = episode.musicDucking?.enabled
    ? episode.musicDucking.normalVolume
    : (episode.musicVolume ?? 0.24);
  const duckedVol = episode.musicDucking?.enabled
    ? episode.musicDucking.duckedVolume
    : baseVol;

  // Smooth fade-in (1.0s) and fade-out (2.2s)
  const edgeFade =
    interpolate(f, [0, fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
    interpolate(f, [Math.max(0, totalFrames - fps * 2.2), totalFrames], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  if (!episode.musicDucking?.enabled || !episode.speechIntervals?.length) {
    return baseVol * edgeFade;
  }

  // Smoothly duck during active speech / archival dialogue, swell gently during silent beats
  const ramp = 0.35;
  let duckFactor = 0;
  for (const [start, end] of episode.speechIntervals) {
    if (t >= start - ramp && t <= end + ramp) {
      const enter = interpolate(t, [start - ramp, start], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const exit = interpolate(t, [end, end + ramp], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      duckFactor = Math.max(duckFactor, Math.min(enter, exit));
    }
  }

  const vol = baseVol + (duckedVol - baseVol) * duckFactor;
  return vol * edgeFade;
}

export const StoryToldVideo: React.FC<{ episode: EpisodeConfig }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;
  const accentHex = episode.accentColor || STORYTOLD_THEME.accentCyan;

  const activeScene =
    episode.scenes.find(
      (s) =>
        currentSec >= (s.startSec ?? 0) &&
        currentSec < (s.endSec ?? Number.MAX_SAFE_INTEGER)
    ) || episode.scenes[episode.scenes.length - 1];

  const musicStartFrame = Math.round((episode.musicStartSec ?? 0) * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: STORYTOLD_THEME.bg }}>
      {/* Narration Track */}
      {episode.voiceoverSrc ? (
        <Audio src={staticFile(episode.voiceoverSrc)} volume={1.0} />
      ) : null}

      {/* Background Music / Snowfall Ambient Track with Smart Auto-Ducking */}
      {episode.musicSrc ? (
        <Audio
          src={staticFile(episode.musicSrc)}
          startFrom={musicStartFrame}
          volume={(f) => computeMusicVolumeAtFrame(f, fps, durationInFrames, episode)}
        />
      ) : null}

      {/* Per-Scene Authentic Archival Audio Clips (ATC, Emergency Calls, Broadcasts) */}
      {episode.scenes.map((scene) => {
        if (!scene.audioClip?.src) return null;
        const clipStartFrame = Math.round(
          ((scene.startSec ?? 0) + (scene.audioClip.playAtSceneSec ?? 0)) * fps
        );
        const clipDurFrames = Math.max(
          1,
          Math.round((scene.audioClip.durationSec ?? 4) * fps)
        );
        const trimFrom = Math.round((scene.audioClip.trimStartSec ?? 0) * fps);

        return (
          <Sequence
            key={`clip-${scene.id}`}
            from={clipStartFrame}
            durationInFrames={clipDurFrames}
            name={`Archival Audio (${scene.id})`}
          >
            <Audio
              src={staticFile(scene.audioClip.src)}
              startFrom={trimFrom}
              volume={scene.audioClip.volume ?? 0.95}
            />
          </Sequence>
        );
      })}

      {/* Visual Scene Timeline */}
      {episode.scenes.map((scene, idx) => {
        const startFrame = Math.round((scene.startSec ?? 0) * fps);
        const endFrame = Math.round(
          (scene.endSec ?? (scene.startSec ?? 0) + (scene.durationSec ?? 5)) * fps
        );
        const sceneDurFrames = Math.max(1, endFrame - startFrame);

        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={sceneDurFrames}
            name={`${idx + 1}. ${scene.type} (${scene.id})`}
          >
            <SceneWrapper
              scene={scene}
              isFirst={idx === 0}
              isLast={idx === episode.scenes.length - 1}
            />
          </Sequence>
        );
      })}

      {/* Persistent Documentary HUD & Vignette */}
      <CinematicOverlay
        channelName={episode.channelName}
        badge={activeScene?.badge}
        accentHex={accentHex}
      />

      {/* Auto-Synced Word-by-Word Kinetic Captions */}
      {episode.words && episode.words.length > 0 ? (
        <KineticCaptions words={episode.words} accentHex={accentHex} />
      ) : null}
    </AbsoluteFill>
  );
};
