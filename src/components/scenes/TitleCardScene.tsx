import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TitleCardScene as TitleCardSceneData } from '../../types/episode';
import { getAccentHex, getSafeLayout, useStoryTheme } from '../../theme';

export const TitleCardScene: React.FC<{ scene: TitleCardSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();
  const accent = getAccentHex(scene.accent, theme);

  const titleSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const subSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  const ringRotate = interpolate(frame, [0, 300], [0, 120]);
  const lineWidth = interpolate(frame, [10, 42], [0, layout.isVertical ? 240 : 320], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const centerX = width / 2;
  const centerY = height * (layout.isVertical ? 0.44 : 0.48);
  const maxR = Math.min(width, height) * 0.44;
  const isVintage = theme.overlayStyle === 'vintage-film';

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 44%, ${theme.bgRadial} 0%, ${theme.bg} 70%)`,
        overflow: 'hidden',
      }}
    >
      {/* Theme-adapted atmospheric backdrop geometry (compass rose for vintage, radar rings for modern) */}
      <svg
        width={width}
        height={height}
        style={{ position: 'absolute', inset: 0, opacity: isVintage ? 0.28 : 0.32 }}
      >
        <defs>
          <radialGradient id="titleGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={centerX} cy={centerY} r={maxR * 1.15} fill="url(#titleGlow)" />
        {[0.38, 0.62, 0.88, 1.15].map((ratio, idx) => (
          <circle
            key={idx}
            cx={centerX}
            cy={centerY}
            r={maxR * ratio}
            fill="none"
            stroke={accent}
            strokeOpacity={0.28 - idx * 0.05}
            strokeWidth={isVintage && idx === 2 ? 2.2 : 1.5}
            strokeDasharray={idx % 2 === 1 ? '8 10' : undefined}
          />
        ))}
        {/* Vintage compass degree ticks OR rotating sweep arm */}
        {isVintage ? (
          <g transform={`rotate(${ringRotate * 0.25} ${centerX} ${centerY})`}>
            {Array.from({ length: 24 }, (_, i) => {
              const deg = i * 15;
              const isCardinal = i % 6 === 0;
              return (
                <line
                  key={i}
                  x1={centerX}
                  y1={centerY - maxR * 0.88}
                  x2={centerX}
                  y2={centerY - maxR * (isCardinal ? 0.76 : 0.82)}
                  stroke={accent}
                  strokeWidth={isCardinal ? 3 : 1.5}
                  strokeOpacity={isCardinal ? 0.65 : 0.35}
                  transform={`rotate(${deg} ${centerX} ${centerY})`}
                />
              );
            })}
          </g>
        ) : (
          <g transform={`rotate(${ringRotate} ${centerX} ${centerY})`}>
            <line
              x1={centerX}
              y1={centerY}
              x2={centerX}
              y2={centerY - maxR * 1.15}
              stroke={accent}
              strokeWidth={2}
              strokeOpacity={0.55}
            />
          </g>
        )}
        <line
          x1={centerX - maxR * 1.2}
          y1={centerY}
          x2={centerX + maxR * 1.2}
          y2={centerY}
          stroke={theme.borderSubtle}
          strokeWidth={1}
        />
        <line
          x1={centerX}
          y1={centerY - maxR * 1.2}
          x2={centerX}
          y2={centerY + maxR * 1.2}
          stroke={theme.borderSubtle}
          strokeWidth={1}
        />
      </svg>

      {/* Center Typography Stack */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingLeft: layout.padX,
          paddingRight: layout.padX,
          paddingBottom: layout.isVertical ? 140 : 40,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: theme.fontMono,
            fontSize: layout.isVertical ? 24 : 22,
            fontWeight: 600,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: accent,
            opacity: interpolate(frame, [0, 18], [0, 1], { extrapolateRight: 'clamp' }),
            marginBottom: 24,
          }}
        >
          {scene.eyebrow}
        </div>

        <h1
          style={{
            margin: 0,
            fontFamily: theme.fontDisplay,
            fontSize: layout.titleSize,
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: isVintage ? '0.04em' : '-0.03em',
            color: theme.textPrimary,
            textShadow: `0 12px 48px rgba(0,0,0,0.88), 0 0 36px ${accent}33`,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [36, 0])}px) scale(${interpolate(titleSpring, [0, 1], [0.95, 1])})`,
            opacity: titleSpring,
          }}
        >
          {scene.title}
        </h1>

        <div
          style={{
            width: lineWidth,
            height: 4,
            borderRadius: 999,
            background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
            marginTop: 28,
            marginBottom: 26,
            boxShadow: `0 0 18px ${accent}`,
          }}
        />

        <p
          style={{
            margin: 0,
            fontFamily: theme.fontDisplay,
            fontSize: layout.subtitleSize,
            fontWeight: 500,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: theme.textSecondary,
            transform: `translateY(${interpolate(subSpring, [0, 1], [20, 0])}px)`,
            opacity: subSpring,
          }}
        >
          {scene.subtitle}
        </p>
      </div>
    </AbsoluteFill>
  );
};
