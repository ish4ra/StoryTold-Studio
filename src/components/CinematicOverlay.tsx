import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { getSafeLayout, STORYTOLD_THEME } from '../theme';

interface CinematicOverlayProps {
  channelName: string;
  badge?: string;
  accentHex: string;
}

export const CinematicOverlay: React.FC<CinematicOverlayProps> = ({
  channelName,
  badge,
  accentHex,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const layout = getSafeLayout(width, height);

  const progress = interpolate(frame, [0, Math.max(durationInFrames - 1, 1)], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle shifting film grain seed via CSS transform
  const grainOffsetX = ((frame * 37) % 120) - 60;
  const grainOffsetY = ((frame * 53) % 120) - 60;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Deep edge vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, rgba(6,10,18,0) 48%, rgba(3,6,12,0.72) 100%)',
        }}
      />

      {/* Subtle animated scanline / grain texture */}
      <div
        style={{
          position: 'absolute',
          inset: -80,
          opacity: 0.045,
          transform: `translate(${grainOffsetX}px, ${grainOffsetY}px)`,
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.4) 0px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgba(255,255,255,0.25) 0px, transparent 1px, transparent 4px)',
        }}
      />

      {/* Top HUD Bar: Channel watermark + Scene timestamp badge */}
      <div
        style={{
          position: 'absolute',
          top: layout.isVertical ? 64 : 38,
          left: layout.padX,
          right: layout.padX,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        {/* StoryTold Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px',
            borderRadius: 999,
            background: 'rgba(6, 10, 18, 0.65)',
            border: `1px solid ${STORYTOLD_THEME.borderSubtle}`,
            backdropFilter: 'blur(8px)',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: accentHex,
              boxShadow: `0 0 10px ${accentHex}`,
            }}
          />
          <span
            style={{
              fontFamily: STORYTOLD_THEME.fontDisplay,
              fontSize: layout.badgeSize,
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: STORYTOLD_THEME.textPrimary,
            }}
          >
            {channelName}
          </span>
        </div>

        {/* Scene Location / Time Badge */}
        {badge ? (
          <div
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              background: 'rgba(6, 10, 18, 0.68)',
              border: `1px solid ${STORYTOLD_THEME.borderSubtle}`,
              fontFamily: STORYTOLD_THEME.fontMono,
              fontSize: layout.badgeSize - 2,
              fontWeight: 600,
              letterSpacing: '0.08em',
              color: STORYTOLD_THEME.textSecondary,
              textTransform: 'uppercase',
            }}
          >
            {badge}
          </div>
        ) : null}
      </div>

      {/* Bottom slim documentary progress track */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 5,
          background: 'rgba(255,255,255,0.08)',
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${accentHex}, #F8FAFC)`,
            boxShadow: `0 0 14px ${accentHex}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
