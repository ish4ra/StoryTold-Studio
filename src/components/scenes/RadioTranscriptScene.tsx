import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { RadioTranscriptScene as RadioTranscriptSceneData } from '../../types/episode';
import { getSafeLayout, STORYTOLD_THEME } from '../../theme';

const WAVE_BARS = 44;

const RealClipWaveform: React.FC<{
  src: string;
  clipOffsetFrame: number;
  isSignalLost: boolean;
}> = ({ src, clipOffsetFrame, isSignalLost }) => {
  const { fps } = useVideoConfig();
  const audioData = useAudioData(staticFile(src));

  const samples =
    audioData && clipOffsetFrame >= 0 && !isSignalLost
      ? visualizeAudio({
          fps,
          frame: clipOffsetFrame,
          audioData,
          numberOfSamples: 64,
        })
      : null;

  return (
    <>
      {Array.from({ length: WAVE_BARS }, (_, i) => {
        const val = samples ? samples[i % samples.length] ?? 0 : 0;
        const barHeight = isSignalLost
          ? 4
          : Math.max(6, Math.min(72, Math.round(Math.pow(val, 0.65) * 95)));
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: barHeight,
              borderRadius: 999,
              background: isSignalLost
                ? 'rgba(239, 68, 68, 0.65)'
                : 'linear-gradient(180deg, #F59E0B, #38BDF8)',
              opacity: isSignalLost ? 0.6 : 0.94,
            }}
          />
        );
      })}
    </>
  );
};

export const RadioTranscriptScene: React.FC<{ scene: RadioTranscriptSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const currentSec = frame / fps;

  const isSignalLost =
    typeof scene.signalLostAtSec === 'number' && currentSec >= scene.signalLostAtSec;

  const hasArchivalClip = Boolean(scene.audioClip?.src);
  const clipStartFrame = Math.round((scene.audioClip?.playAtSceneSec ?? 0) * fps);
  const clipTrimFrames = Math.round((scene.audioClip?.trimStartSec ?? 0) * fps);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 25%, #111827 0%, ${STORYTOLD_THEME.bg} 75%)`,
        paddingLeft: layout.padX,
        paddingRight: layout.padX,
        paddingTop: layout.isVertical ? 175 : 112,
        paddingBottom: layout.isVertical ? 360 : 150,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      {/* Radio Receiver Console Header */}
      <div
        style={{
          padding: '24px 28px',
          borderRadius: 20,
          background: 'rgba(13, 20, 36, 0.88)',
          border: `1px solid ${isSignalLost ? 'rgba(239,68,68,0.55)' : 'rgba(56,189,248,0.32)'}`,
          boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: isSignalLost ? '#EF4444' : hasArchivalClip ? '#F59E0B' : '#22C55E',
                boxShadow: isSignalLost
                  ? '0 0 12px #EF4444'
                  : hasArchivalClip
                    ? '0 0 12px #F59E0B'
                    : '0 0 12px #22C55E',
              }}
            />
            <span
              style={{
                fontFamily: STORYTOLD_THEME.fontMono,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: STORYTOLD_THEME.textPrimary,
                textTransform: 'uppercase',
              }}
            >
              {scene.audioClip?.label || scene.channelLabel}
            </span>
          </div>
          <span
            style={{
              fontFamily: STORYTOLD_THEME.fontMono,
              fontSize: 22,
              fontWeight: 700,
              color: isSignalLost ? '#FCA5A5' : STORYTOLD_THEME.accentCyan,
            }}
          >
            {isSignalLost ? 'NO CARRIER' : scene.frequency}
          </span>
        </div>

        {/* Live Real Audio Spectrum (if archival clip attached) OR Synthetic Carrier Wave */}
        <div
          style={{
            height: 86,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 5,
            padding: '0 8px',
            borderRadius: 12,
            background: 'rgba(4, 8, 15, 0.85)',
            border: '1px solid rgba(148,163,184,0.12)',
          }}
        >
          {hasArchivalClip && scene.audioClip?.src ? (
            <RealClipWaveform
              src={scene.audioClip.src}
              clipOffsetFrame={Math.max(0, frame - clipStartFrame + clipTrimFrames)}
              isSignalLost={isSignalLost}
            />
          ) : (
            Array.from({ length: WAVE_BARS }, (_, i) => {
              const centerWeight = 1 - Math.abs(i - WAVE_BARS / 2) / (WAVE_BARS / 2);
              const rawAmp =
                0.22 +
                0.78 *
                  Math.abs(
                    Math.sin(frame * 0.24 + i * 0.65) * Math.cos(frame * 0.13 + i * 0.31)
                  ) *
                  (0.45 + 0.55 * centerWeight);

              const barHeight = isSignalLost ? 4 : Math.max(6, Math.round(rawAmp * 68));
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: barHeight,
                    borderRadius: 999,
                    background: isSignalLost
                      ? 'rgba(239, 68, 68, 0.65)'
                      : 'linear-gradient(180deg, #38BDF8, #0284C7)',
                    opacity: isSignalLost ? 0.6 : 0.88,
                  }}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Documented Transcript Lines */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {scene.lines.map((line, idx) => {
          const lineFrame = Math.floor(line.atSec * fps);
          if (frame < lineFrame) return null;

          const appear = spring({
            frame: frame - lineFrame,
            fps,
            config: { damping: 18, stiffness: 150 },
          });

          const roleColor =
            line.role === 'cockpit'
              ? STORYTOLD_THEME.accentAmber
              : line.role === 'system'
                ? STORYTOLD_THEME.accentCrimson
                : STORYTOLD_THEME.accentCyan;

          return (
            <div
              key={idx}
              style={{
                padding: '22px 26px',
                borderRadius: 16,
                background: 'rgba(13, 20, 36, 0.82)',
                border: `1px solid ${roleColor}44`,
                borderLeft: `5px solid ${roleColor}`,
                opacity: appear,
                transform: `translateY(${interpolate(appear, [0, 1], [18, 0])}px)`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: STORYTOLD_THEME.fontMono,
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    color: roleColor,
                    textTransform: 'uppercase',
                  }}
                >
                  {line.speaker}
                </span>
                <span
                  style={{
                    fontFamily: STORYTOLD_THEME.fontMono,
                    fontSize: 19,
                    color: STORYTOLD_THEME.textMuted,
                  }}
                >
                  {line.timestamp}
                </span>
              </div>
              <div
                style={{
                  fontFamily: STORYTOLD_THEME.fontDisplay,
                  fontSize: layout.isVertical ? 32 : 30,
                  fontWeight: 600,
                  lineHeight: 1.32,
                  color: STORYTOLD_THEME.textPrimary,
                }}
              >
                “{line.text}”
              </div>
            </div>
          );
        })}

        {/* Signal Lost Alert Pill */}
        {isSignalLost && scene.signalLostLabel ? (
          <div
            style={{
              marginTop: 6,
              padding: '16px 24px',
              borderRadius: 14,
              background: 'rgba(127, 29, 29, 0.42)',
              border: '1px solid rgba(239, 68, 68, 0.72)',
              fontFamily: STORYTOLD_THEME.fontMono,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: '#FECACA',
              textAlign: 'center',
              textTransform: 'uppercase',
            }}
          >
            ⚠ {scene.signalLostLabel}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
