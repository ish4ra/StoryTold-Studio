import React from 'react';
import {
  Img,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ProofOverlay } from '../types/episode';
import { getSafeLayout, useStoryTheme } from '../theme';

/**
 * Picture-in-Picture Real Archival Evidence Card that springs cleanly onto ANY scene
 * (including custom 2D animated scenes!) to deliver a scroll-stopping "REAL PROOF" hit
 * without breaking visual momentum.
 */
export const ArchivalProofOverlay: React.FC<{ overlay: ProofOverlay }> = ({ overlay }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const startFrame = Math.round((overlay.startSec ?? 1.0) * fps);
  const durationFrames = Math.round((overlay.durationSec ?? 3.0) * fps);
  const endFrame = startFrame + durationFrames;

  if (frame < startFrame || frame > endFrame + 10) {
    return null;
  }

  const localFrame = frame - startFrame;
  const enter = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 14, stiffness: 250, mass: 0.55 },
  });
  const exit = interpolate(frame, [endFrame - 6, endFrame + 6], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const opacity = Math.min(enter, exit);
  const scale = interpolate(enter, [0, 1], [0.82, 1]) * interpolate(exit, [0, 1], [0.92, 1]);
  const tilt = overlay.tiltDeg ?? -2.4;
  const pos = overlay.position ?? 'top-right';

  const cardWidth = layout.isVertical
    ? pos === 'center-pop'
      ? 540
      : 360
    : pos === 'center-pop'
      ? 480
      : 340;
  const mediaHeight = Math.round(cardWidth * 0.68);

  const posStyle: React.CSSProperties =
    pos === 'top-left'
      ? { top: layout.isVertical ? 286 : 196, left: layout.padX }
      : pos === 'bottom-right'
        ? { bottom: layout.isVertical ? 410 : 210, right: layout.padX }
        : pos === 'center-pop'
          ? {
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) rotate(${tilt}deg) scale(${scale.toFixed(4)})`,
            }
          : { top: layout.isVertical ? 286 : 196, right: layout.padX };

  const mediaUrl = staticFile(overlay.src);
  const mediaType = overlay.mediaType ?? 'photo';
  const trimFrames = Math.max(0, Math.round((overlay.trimStartSec ?? 0) * fps));

  return (
    <div
      style={{
        position: 'absolute',
        zIndex: 25,
        width: cardWidth,
        pointerEvents: 'none',
        opacity,
        ...(pos === 'center-pop'
          ? posStyle
          : {
              ...posStyle,
              transform: `rotate(${tilt}deg) scale(${scale.toFixed(4)}) translateY(${interpolate(enter, [0, 1], [-22, 0])}px)`,
            }),
      }}
    >
      <div
        style={{
          borderRadius: 14,
          overflow: 'hidden',
          background: '#0F141B',
          border: '2px solid rgba(248, 250, 252, 0.85)',
          boxShadow: '0 22px 48px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(0, 0, 0, 0.6)',
        }}
      >
        {/* Top Real Proof Header Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '7px 12px',
            background: '#991B1B',
            borderBottom: '1px solid rgba(255,255,255,0.2)',
          }}
        >
          <span
            style={{
              fontFamily: theme.fontMono,
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: '0.14em',
              color: '#FFFFFF',
            }}
          >
            ● REAL ARCHIVAL PROOF
          </span>
          <span
            style={{
              fontFamily: theme.fontMono,
              fontSize: 12,
              color: '#FECACA',
            }}
          >
            DOC
          </span>
        </div>

        {/* Media Window */}
        <div style={{ width: '100%', height: mediaHeight, overflow: 'hidden', position: 'relative', background: '#05070A' }}>
          {mediaType === 'video' ? (
            <OffthreadVideo
              src={mediaUrl}
              startFrom={trimFrames}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${interpolate(localFrame, [0, Math.max(durationFrames, 1)], [1.02, 1.09], { extrapolateRight: 'clamp' })})`,
              }}
            />
          ) : (
            <Img
              src={mediaUrl}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${interpolate(localFrame, [0, Math.max(durationFrames, 1)], [1.02, 1.12], { extrapolateRight: 'clamp' })})`,
              }}
            />
          )}
        </div>

        {/* Caption & Attribution Footer */}
        <div style={{ padding: '10px 12px', background: '#0B0F14' }}>
          <div
            style={{
              fontFamily: theme.fontDisplay,
              fontSize: 18,
              fontWeight: 800,
              color: '#F8FAFC',
              lineHeight: 1.2,
            }}
          >
            {overlay.caption}
          </div>
          {overlay.sourceCredit ? (
            <div
              style={{
                fontFamily: theme.fontMono,
                fontSize: 12,
                color: '#94A3B8',
                marginTop: 4,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              SOURCE: {overlay.sourceCredit}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
