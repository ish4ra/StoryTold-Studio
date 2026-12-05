import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TitleCardScene as TitleCardSceneData } from '../../types/episode';
import { getAccentHex, getSafeLayout, STORYTOLD_THEME } from '../../theme';

export const TitleCardScene: React.FC<{ scene: TitleCardSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const accent = getAccentHex(scene.accent);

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

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 44%, #101B33 0%, ${STORYTOLD_THEME.bg} 68%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle animated atmospheric radar rings */}
      <svg
        width={width}
        height={height}
        style={{ position: 'absolute', inset: 0, opacity: 0.32 }}
      >
        <defs>
          <radialGradient id="titleGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={centerX} cy={centerY} r={maxR * 1.1} fill="url(#titleGlow)" />
        {[0.38, 0.62, 0.88, 1.15].map((ratio, idx) => (
          <circle
            key={idx}
            cx={centerX}
            cy={centerY}
            r={maxR * ratio}
            fill="none"
            stroke={accent}
            strokeOpacity={0.28 - idx * 0.05}
            strokeWidth={1.5}
            strokeDasharray={idx % 2 === 1 ? '8 10' : undefined}
          />
        ))}
        {/* Rotating sweep arm */}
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
        {/* Crosshair ticks */}
        <line
          x1={centerX - maxR * 1.2}
          y1={centerY}
          x2={centerX + maxR * 1.2}
          y2={centerY}
          stroke="rgba(148,163,184,0.12)"
          strokeWidth={1}
        />
        <line
          x1={centerX}
          y1={centerY - maxR * 1.2}
          x2={centerX}
          y2={centerY + maxR * 1.2}
          stroke="rgba(148,163,184,0.12)"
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
        {/* Eyebrow date / classification */}
        <div
          style={{
            fontFamily: STORYTOLD_THEME.fontMono,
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

        {/* Main Hero Title */}
        <h1
          style={{
            margin: 0,
            fontFamily: STORYTOLD_THEME.fontDisplay,
            fontSize: layout.titleSize,
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: '-0.03em',
            color: STORYTOLD_THEME.textPrimary,
            textShadow: `0 12px 48px rgba(0,0,0,0.85), 0 0 36px ${accent}33`,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [36, 0])}px) scale(${interpolate(titleSpring, [0, 1], [0.95, 1])})`,
            opacity: titleSpring,
          }}
        >
          {scene.title}
        </h1>

        {/* Glowing Divider */}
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

        {/* Subtitle */}
        <p
          style={{
            margin: 0,
            fontFamily: STORYTOLD_THEME.fontDisplay,
            fontSize: layout.subtitleSize,
            fontWeight: 500,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: STORYTOLD_THEME.textSecondary,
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
