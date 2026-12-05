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
    ? interpolate(frame, [Math.max(0, durationInFrames - 18), durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : interpolate(frame, [Math.max(0, durationInFrames - TRANSITION_FRAMES), durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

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
  }

  return <AbsoluteFill style={{ opacity }}>{content}</AbsoluteFill>;
};

export const StoryToldVideo: React.FC<{ episode: EpisodeConfig }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;
  const accentHex = episode.accentColor || STORYTOLD_THEME.accentCyan;

  // Determine current active scene badge for the persistent HUD
  const activeScene =
    episode.scenes.find(
      (s) => currentSec >= (s.startSec ?? 0) && currentSec < (s.endSec ?? Number.MAX_SAFE_INTEGER)
    ) || episode.scenes[episode.scenes.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: STORYTOLD_THEME.bg }}>
      {/* Audio Layer: Voiceover + Ambient Score */}
      {episode.voiceoverSrc ? (
        <Audio src={staticFile(episode.voiceoverSrc)} volume={1.0} />
      ) : null}
      {episode.musicSrc ? (
        <Audio src={staticFile(episode.musicSrc)} volume={episode.musicVolume ?? 0.3} />
      ) : null}

      {/* Visual Scene Timeline */}
      {episode.scenes.map((scene, idx) => {
        const startFrame = Math.round((scene.startSec ?? 0) * fps);
        const endFrame = Math.round((scene.endSec ?? (scene.startSec ?? 0) + (scene.durationSec ?? 5)) * fps);
        const durationInFrames = Math.max(1, endFrame - startFrame);

        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={durationInFrames}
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
