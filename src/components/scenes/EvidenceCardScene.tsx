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
import { getSafeLayout, STORYTOLD_THEME } from '../../theme';

export const EvidenceCardScene: React.FC<{ scene: EvidenceCardSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const layout = getSafeLayout(width, height);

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
        background: `radial-gradient(circle at 25% 25%, #111C31 0%, ${STORYTOLD_THEME.bg} 78%)`,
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
      {/* Dossier Framed Evidence Image */}
      <div
        style={{
          position: 'relative',
          width: layout.isVertical ? '100%' : '48%',
          height: layout.isVertical ? 540 : '100%',
          borderRadius: 20,
          overflow: 'hidden',
          border: `1px solid ${STORYTOLD_THEME.borderGlow}`,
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
            filter: 'contrast(1.06)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(6,10,18,0.22) 0%, rgba(6,10,18,0) 45%, rgba(6,10,18,0.82) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 18,
            left: 18,
            padding: '8px 14px',
            borderRadius: 8,
            background: 'rgba(6, 10, 18, 0.82)',
            border: '1px solid rgba(56, 189, 248, 0.45)',
            fontFamily: STORYTOLD_THEME.fontMono,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: STORYTOLD_THEME.accentCyan,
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
              fontFamily: STORYTOLD_THEME.fontMono,
              fontSize: 17,
              color: STORYTOLD_THEME.textSecondary,
              letterSpacing: '0.06em',
            }}
          >
            {scene.sourceNote}
          </div>
        ) : null}
      </div>

      {/* Verified Facts Panel */}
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
              fontFamily: STORYTOLD_THEME.fontMono,
              fontSize: 19,
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: STORYTOLD_THEME.accentAmber,
              textTransform: 'uppercase',
              marginBottom: 8,
            }}
          >
            DOCUMENTED EVIDENCE
          </div>
          <div
            style={{
              fontFamily: STORYTOLD_THEME.fontDisplay,
              fontSize: layout.isVertical ? 46 : 44,
              fontWeight: 800,
              lineHeight: 1.08,
              color: STORYTOLD_THEME.textPrimary,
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
            const accent = fact.highlight
              ? STORYTOLD_THEME.accentCrimson
              : STORYTOLD_THEME.accentCyan;
            return (
              <div
                key={idx}
                style={{
                  padding: '18px 22px',
                  borderRadius: 14,
                  background: fact.highlight ? 'rgba(127, 29, 29, 0.25)' : STORYTOLD_THEME.bgCard,
                  border: `1px solid ${accent}44`,
                  borderLeft: `4px solid ${accent}`,
                  opacity: enter,
                  transform: `translateX(${interpolate(enter, [0, 1], [20, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: STORYTOLD_THEME.fontMono,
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
                    fontFamily: STORYTOLD_THEME.fontDisplay,
                    fontSize: layout.isVertical ? 26 : 24,
                    fontWeight: 600,
                    lineHeight: 1.3,
                    color: STORYTOLD_THEME.textPrimary,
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
