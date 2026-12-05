import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ChapterBeatScene as ChapterBeatSceneData } from '../../types/episode';
import { getAccentHex, getSafeLayout, STORYTOLD_THEME } from '../../theme';

export const ChapterBeatScene: React.FC<{ scene: ChapterBeatSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const accent = getAccentHex(scene.accent);

  const numEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const titleEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const barWidth = interpolate(frame, [4, 34], [0, layout.isVertical ? 180 : 260], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 48%, ${accent}1F 0%, #09101D 46%, ${STORYTOLD_THEME.bg} 82%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingLeft: layout.padX,
        paddingRight: layout.padX,
        paddingBottom: layout.isVertical ? 170 : 40,
        textAlign: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Subtle watermark giant chapter numeral behind text */}
      <div
        style={{
          position: 'absolute',
          fontFamily: STORYTOLD_THEME.fontMono,
          fontSize: layout.isVertical ? 380 : 420,
          fontWeight: 900,
          color: accent,
          opacity: 0.05,
          letterSpacing: '-0.05em',
          transform: `scale(${interpolate(frame, [0, 150], [0.96, 1.06])})`,
          userSelect: 'none',
        }}
      >
        {scene.chapterNumber}
      </div>

      {/* Eyebrow chapter tag */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          padding: '8px 20px',
          borderRadius: 999,
          background: `${accent}1A`,
          border: `1px solid ${accent}55`,
          fontFamily: STORYTOLD_THEME.fontMono,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.22em',
          color: accent,
          textTransform: 'uppercase',
          opacity: numEnter,
          transform: `translateY(${interpolate(numEnter, [0, 1], [16, 0])}px)`,
          marginBottom: 26,
        }}
      >
        CHAPTER {scene.chapterNumber}
      </div>

      {/* Main Chapter Title */}
      <div
        style={{
          fontFamily: STORYTOLD_THEME.fontDisplay,
          fontSize: layout.isVertical ? 70 : 76,
          fontWeight: 900,
          lineHeight: 1.05,
          letterSpacing: '-0.025em',
          color: STORYTOLD_THEME.textPrimary,
          textShadow: `0 12px 40px rgba(0,0,0,0.85)`,
          opacity: titleEnter,
          transform: `translateY(${interpolate(titleEnter, [0, 1], [28, 0])}px)`,
          maxWidth: layout.isVertical ? '96%' : '76%',
        }}
      >
        {scene.title}
      </div>

      {/* Glowing rule */}
      <div
        style={{
          width: barWidth,
          height: 4,
          borderRadius: 999,
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
          boxShadow: `0 0 18px ${accent}`,
          marginTop: 28,
          marginBottom: 28,
        }}
      />

      {/* Dramatic tension statement */}
      <div
        style={{
          fontFamily: STORYTOLD_THEME.fontDisplay,
          fontSize: layout.isVertical ? 32 : 30,
          fontWeight: 500,
          lineHeight: 1.38,
          color: STORYTOLD_THEME.textSecondary,
          maxWidth: layout.isVertical ? '90%' : '62%',
          opacity: interpolate(frame, [16, 36], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {scene.statement}
      </div>
    </AbsoluteFill>
  );
};
