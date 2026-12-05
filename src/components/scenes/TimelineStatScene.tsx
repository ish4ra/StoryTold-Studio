import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TimelineStatScene as TimelineStatSceneData } from '../../types/episode';
import { getAccentHex, getSafeLayout, STORYTOLD_THEME } from '../../theme';

export const TimelineStatScene: React.FC<{ scene: TimelineStatSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const layout = getSafeLayout(width, height);

  const countProgress = interpolate(frame, [8, Math.min(durationInFrames - 20, 70)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, #111C31 0%, ${STORYTOLD_THEME.bg} 74%)`,
        paddingLeft: layout.padX,
        paddingRight: layout.padX,
        paddingTop: layout.isVertical ? 170 : 112,
        paddingBottom: layout.isVertical ? 360 : 140,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 32,
      }}
    >
      <div>
        <div
          style={{
            fontFamily: STORYTOLD_THEME.fontDisplay,
            fontSize: layout.isVertical ? 54 : 52,
            fontWeight: 800,
            color: STORYTOLD_THEME.textPrimary,
            lineHeight: 1.08,
          }}
        >
          {scene.headline}
        </div>
        {scene.subtitle ? (
          <div
            style={{
              fontFamily: STORYTOLD_THEME.fontDisplay,
              fontSize: 25,
              color: STORYTOLD_THEME.textMuted,
              marginTop: 10,
            }}
          >
            {scene.subtitle}
          </div>
        ) : null}
      </div>

      {/* Animated Counter Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: layout.isVertical ? '1fr' : `repeat(${scene.metrics.length}, 1fr)`,
          gap: 18,
        }}
      >
        {scene.metrics.map((metric, idx) => {
          const hex = getAccentHex(metric.accent);
          const val = Math.round(metric.value * countProgress);
          return (
            <div
              key={idx}
              style={{
                padding: '24px 28px',
                borderRadius: 18,
                background: STORYTOLD_THEME.bgCard,
                border: `1px solid ${hex}44`,
                borderTop: `4px solid ${hex}`,
              }}
            >
              <div
                style={{
                  fontFamily: STORYTOLD_THEME.fontMono,
                  fontSize: layout.isVertical ? 58 : 52,
                  fontWeight: 800,
                  color: STORYTOLD_THEME.textPrimary,
                }}
              >
                {metric.prefix || ''}
                {val.toLocaleString('en-US')}
                {metric.suffix || ''}
              </div>
              <div
                style={{
                  fontFamily: STORYTOLD_THEME.fontDisplay,
                  fontSize: 22,
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: STORYTOLD_THEME.textMuted,
                  marginTop: 8,
                }}
              >
                {metric.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Optional Chronological Milestones */}
      {scene.milestones && scene.milestones.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {scene.milestones.map((m, idx) => {
            const enter = spring({
              frame: Math.max(0, frame - 12 - idx * 8),
              fps,
              config: { damping: 18, stiffness: 140 },
            });
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  padding: '16px 22px',
                  borderRadius: 14,
                  background: m.highlight ? 'rgba(239,68,68,0.16)' : 'rgba(13,20,36,0.68)',
                  border: `1px solid ${m.highlight ? 'rgba(239,68,68,0.55)' : STORYTOLD_THEME.borderSubtle}`,
                  opacity: enter,
                  transform: `translateX(${interpolate(enter, [0, 1], [-24, 0])}px)`,
                }}
              >
                <span
                  style={{
                    fontFamily: STORYTOLD_THEME.fontMono,
                    fontSize: 21,
                    fontWeight: 700,
                    color: m.highlight ? '#FCA5A5' : STORYTOLD_THEME.accentCyan,
                    minWidth: 140,
                  }}
                >
                  {m.time}
                </span>
                <span
                  style={{
                    fontFamily: STORYTOLD_THEME.fontDisplay,
                    fontSize: 25,
                    fontWeight: 600,
                    color: STORYTOLD_THEME.textPrimary,
                  }}
                >
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
