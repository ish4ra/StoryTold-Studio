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
import { getSafeLayout, useStoryTheme } from '../../theme';

const WAVE_BARS = 44;

const RealClipWaveform: React.FC<{
  src: string;
  clipOffsetFrame: number;
  isSignalLost: boolean;
}> = ({ src, clipOffsetFrame, isSignalLost }) => {
  const { fps } = useVideoConfig();
  const theme = useStoryTheme();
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
                ? `${theme.accentAlert}AA`
                : `linear-gradient(180deg, ${theme.accentSecondary}, ${theme.accentPrimary})`,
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
  const theme = useStoryTheme();
  const currentSec = frame / fps;

  const isSignalLost =
    typeof scene.signalLostAtSec === 'number' && currentSec >= scene.signalLostAtSec;
  const isVintage = theme.overlayStyle === 'vintage-film';

  const hasArchivalClip = Boolean(scene.audioClip?.src);
  const clipStartFrame = Math.round((scene.audioClip?.playAtSceneSec ?? 0) * fps);
  const clipTrimFrames = Math.round((scene.audioClip?.trimStartSec ?? 0) * fps);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 25%, ${theme.bgRadial} 0%, ${theme.bg} 76%)`,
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
      <div
        style={{
          padding: '24px 28px',
          borderRadius: isVintage ? 10 : 20,
          background: theme.bgCard,
          border: `1px solid ${isSignalLost ? `${theme.accentAlert}88` : theme.borderGlow}`,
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
                background: isSignalLost
                  ? theme.accentAlert
                  : hasArchivalClip
                    ? theme.accentSecondary
                    : theme.accentPrimary,
                boxShadow: `0 0 12px ${isSignalLost ? theme.accentAlert : theme.accentPrimary}`,
              }}
            />
            <span
              style={{
                fontFamily: theme.fontMono,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: theme.textPrimary,
                textTransform: 'uppercase',
              }}
            >
              {scene.audioClip?.label || scene.channelLabel}
            </span>
          </div>
          <span
            style={{
              fontFamily: theme.fontMono,
              fontSize: 22,
              fontWeight: 700,
              color: isSignalLost ? '#FCA5A5' : theme.accentPrimary,
            }}
          >
            {isSignalLost ? 'NO CARRIER' : scene.frequency}
          </span>
        </div>

        <div
          style={{
            height: 86,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 5,
            padding: '0 8px',
            borderRadius: isVintage ? 6 : 12,
            background: 'rgba(4, 6, 10, 0.85)',
            border: `1px solid ${theme.borderSubtle}`,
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
                      ? `${theme.accentAlert}AA`
                      : `linear-gradient(180deg, ${theme.accentPrimary}, ${theme.accentSecondary})`,
                    opacity: isSignalLost ? 0.6 : 0.88,
                  }}
                />
              );
            })
          )}
        </div>
      </div>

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
              ? theme.accentSecondary
              : line.role === 'system'
                ? theme.accentAlert
                : theme.accentPrimary;

          return (
            <div
              key={idx}
              style={{
                padding: '22px 26px',
                borderRadius: isVintage ? 8 : 16,
                background: theme.bgCard,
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
                    fontFamily: theme.fontMono,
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
                    fontFamily: theme.fontMono,
                    fontSize: 19,
                    color: theme.textMuted,
                  }}
                >
                  {line.timestamp}
                </span>
              </div>
              <div
                style={{
                  fontFamily: theme.fontDisplay,
                  fontSize: layout.isVertical ? 32 : 30,
                  fontWeight: 600,
                  lineHeight: 1.32,
                  color: theme.textPrimary,
                }}
              >
                “{line.text}”
              </div>
            </div>
          );
        })}

        {isSignalLost && scene.signalLostLabel ? (
          <div
            style={{
              marginTop: 6,
              padding: '16px 24px',
              borderRadius: isVintage ? 6 : 14,
              background: `${theme.accentAlert}44`,
              border: `1px solid ${theme.accentAlert}`,
              fontFamily: theme.fontMono,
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
