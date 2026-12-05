import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EvidenceCardScene as EvidenceCardSceneData } from '../../types/episode';
import { getSafeLayout, useStoryTheme } from '../../theme';

export const EvidenceCardScene: React.FC<{ scene: EvidenceCardSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();
  const isVintage = theme.overlayStyle === 'vintage-film';

  const imgScale = interpolate(frame, [0, Math.max(durationInFrames, 1)], [1.03, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const frameEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 25% 25%, ${theme.bgRadial} 0%, ${theme.bg} 78%)`,
        paddingLeft: layout.padX,
        paddingRight: layout.padX,
        paddingTop: layout.isVertical ? 156 : 108,
        paddingBottom: layout.isVertical ? 365 : 145,
        display: 'flex',
        flexDirection: layout.isVertical ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: layout.isVertical ? 28 : 44,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: layout.isVertical ? '100%' : '48%',
          height: layout.isVertical ? 540 : '100%',
          borderRadius: isVintage ? 10 : 20,
          overflow: 'hidden',
          border: `1px solid ${theme.borderGlow}`,
          boxShadow: '0 22px 54px rgba(0, 0, 0, 0.65)',
          opacity: frameEnter,
          transform: `translateY(${interpolate(frameEnter, [0, 1], [22, 0])}px)`,
          flexShrink: 0,
        }}
      >
        <Img
          src={staticFile(scene.imageSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imgScale})`,
            filter: theme.imageFilter,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, ${theme.bg}33 0%, rgba(0,0,0,0) 45%, ${theme.bg}D8 100%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 18,
            padding: '8px 14px',
            borderRadius: isVintage ? 4 : 8,
            background: theme.bgCard,
            border: `1px solid ${theme.borderGlow}`,
            fontFamily: theme.fontMono,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: theme.accentPrimary,
            textTransform: 'uppercase',
          }}
        >
          {scene.caseCode}
        </div>
        {scene.sourceNote ? (
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: 18,
              right: 18,
              fontFamily: theme.fontMono,
              fontSize: 17,
              color: theme.textSecondary,
              letterSpacing: '0.06em',
            }}
          >
            {scene.sourceNote}
          </div>
        ) : null}
      </div>

      <div
        style={{
          flex: 1,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: theme.fontMono,
              fontSize: 19,
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: theme.accentSecondary,
              textTransform: 'uppercase',
              marginBottom: 8,
            }}
          >
            DOCUMENTED EVIDENCE
          </div>
          <div
            style={{
              fontFamily: theme.fontDisplay,
              fontSize: layout.isVertical ? 46 : 44,
              fontWeight: 800,
              lineHeight: 1.08,
              color: theme.textPrimary,
            }}
          >
            {scene.headline}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {scene.facts.map((fact, idx) => {
            const enter = spring({
              frame: Math.max(0, frame - 10 - idx * 8),
              fps,
              config: { damping: 18, stiffness: 140 },
            });
            const accent = fact.highlight ? theme.accentAlert : theme.accentPrimary;
            return (
              <div
                key={idx}
                style={{
                  padding: '18px 22px',
                  borderRadius: isVintage ? 8 : 14,
                  background: fact.highlight ? `${theme.accentAlert}28` : theme.bgCard,
                  border: `1px solid ${accent}44`,
                  borderLeft: `4px solid ${accent}`,
                  opacity: enter,
                  transform: `translateX(${interpolate(enter, [0, 1], [20, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fontMono,
                    fontSize: 17,
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: accent,
                    textTransform: 'uppercase',
                    marginBottom: 4,
                  }}
                >
                  {fact.label}
                </div>
                <div
                  style={{
                    fontFamily: theme.fontBody,
                    fontSize: layout.isVertical ? 26 : 24,
                    fontWeight: 600,
                    lineHeight: 1.3,
                    color: theme.textPrimary,
                  }}
                >
                  {fact.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
