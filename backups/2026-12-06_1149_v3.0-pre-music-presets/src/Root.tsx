import React from 'react';
import { Composition } from 'remotion';
import { StoryToldVideo } from './StoryToldVideo';
import { EpisodeConfig } from './types/episode';
import activeEpisodeRaw from './data/active-episode.json';

const activeEpisode = activeEpisodeRaw as unknown as EpisodeConfig;
const fps = activeEpisode.fps || 30;
const durationInFrames = Math.max(
  fps * 5,
  Math.ceil((activeEpisode.totalDurationSec || 30) * fps)
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StoryTold-Vertical"
        component={StoryToldVideo}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={{ episode: activeEpisode }}
      />
      <Composition
        id="StoryTold-Landscape"
        component={StoryToldVideo}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={{ episode: activeEpisode }}
      />
    </>
  );
};
