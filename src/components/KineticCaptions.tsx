import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { WordTimestamp } from '../types/episode';
import { getSafeLayout, useStoryTheme } from '../theme';

interface KineticCaptionsProps {
  words: WordTimestamp[];
}

interface CaptionPhrase {
  words: WordTimestamp[];
  startSec: number;
  endSec: number;
}

const MAX_WORDS_PER_PHRASE = 4;
const MAX_GAP_SEC = 0.55;

function groupIntoPhrases(words: WordTimestamp[]): CaptionPhrase[] {
  const phrases: CaptionPhrase[] = [];
  let current: WordTimestamp[] = [];

  for (const w of words) {
    const prev = current[current.length - 1];
    const gap = prev ? w.startSec - prev.endSec : 0;
    const prevHardStop = prev ? /[.!?—]$/.test(prev.word) : false;
    const prevSoftPause = prev ? /[,;:]$/.test(prev.word) && current.length >= 2 : false;

    if (
      current.length > 0 &&
      (current.length >= MAX_WORDS_PER_PHRASE ||
        gap > MAX_GAP_SEC ||
        prevHardStop ||
        prevSoftPause)
    ) {
      phrases.push({
        words: current,
        startSec: current[0].startSec,
        endSec: current[current.length - 1].endSec,
      });
      current = [];
    }
    current.push(w);
  }

  if (current.length > 0) {
    phrases.push({
      words: current,
      startSec: current[0].startSec,
      endSec: current[current.length - 1].endSec,
    });
  }

  return phrases;
}

export const KineticCaptions: React.FC<KineticCaptionsProps> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();
  const accentHex = theme.accentPrimary;
  const styleMode = theme.captionStyle;
  const currentSec = frame / fps;

  const phrases = useMemo(() => groupIntoPhrases(words), [words]);
  const activePhrase = phrases.find(
    (p) => currentSec >= p.startSec - 0.06 && currentSec <= p.endSec + 0.22
  );

  if (!activePhrase) {
    return null;
  }

  const phraseStartFrame = Math.floor(activePhrase.startSec * fps);
  const enterProgress = spring({
    frame: Math.max(0, frame - phraseStartFrame),
    fps,
    config: { damping: 18, stiffness: 260, mass: 0.55 },
  });

  const translateY = interpolate(enterProgress, [0, 1], [14, 0]);
  const opacity = interpolate(enterProgress, [0, 1], [0, 1]);

  const containerStyle: React.CSSProperties =
    styleMode === 'cinema-subtitle'
      ? {
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: '8px 14px',
          padding: '10px 20px',
          maxWidth: layout.isVertical ? '94%' : '76%',
        }
      : styleMode === 'archival-bar'
        ? {
            display: 'inline-flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'baseline',
            gap: '8px 13px',
            padding: layout.isVertical ? '14px 26px' : '12px 26px',
            borderRadius: 4,
            background: 'rgba(10, 8, 6, 0.88)',
            borderTop: `2px solid ${accentHex}`,
            borderBottom: `1px solid ${theme.borderSubtle}`,
            maxWidth: layout.isVertical ? '94%' : '76%',
          }
        : styleMode === 'bold-impact'
          ? {
              display: 'inline-flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: '10px 14px',
              padding: '12px 22px',
              maxWidth: layout.isVertical ? '94%' : '78%',
            }
          : {
              display: 'inline-flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: '10px 14px',
              padding: layout.isVertical ? '18px 28px' : '14px 28px',
              borderRadius: 16,
              background: theme.bgCard,
              border: `1px solid ${theme.borderSubtle}`,
              boxShadow: '0 14px 40px rgba(0, 0, 0, 0.55)',
              maxWidth: layout.isVertical ? '94%' : '76%',
            };

  return (
    <div
      style={{
        position: 'absolute',
        left: layout.padX,
        right: layout.padX,
        bottom: layout.captionBottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        transform: `translateY(${translateY}px)`,
        opacity,
      }}
    >
      <div style={containerStyle}>
        {activePhrase.words.map((w, i) => {
          const isActive = currentSec >= w.startSec - 0.03 && currentSec <= w.endSec + 0.08;
          const isSpoken = currentSec > w.endSec + 0.08;
          const wordScale = isActive ? (styleMode === 'bold-impact' ? 1.12 : 1.06) : 1.0;

          return (
            <span
              key={`${w.word}-${w.startSec}-${i}`}
              style={{
                fontFamily:
                  styleMode === 'archival-bar'
                    ? theme.fontMono
                    : styleMode === 'cinema-subtitle'
                      ? theme.fontDisplay
                      : theme.fontBody,
                fontSize:
                  styleMode === 'bold-impact'
                    ? layout.captionSize + 6
                    : styleMode === 'archival-bar'
                      ? layout.captionSize - 6
                      : layout.captionSize,
                fontWeight: styleMode === 'cinema-subtitle' ? 700 : 800,
                textTransform: styleMode === 'bold-impact' ? 'uppercase' : 'none',
                lineHeight: 1.18,
                letterSpacing: styleMode === 'bold-impact' ? '0.02em' : '-0.01em',
                color: isActive
                  ? accentHex
                  : isSpoken
                    ? theme.textPrimary
                    : styleMode === 'cinema-subtitle'
                      ? 'rgba(250, 243, 230, 0.72)'
                      : 'rgba(248, 250, 252, 0.58)',
                textShadow: isActive
                  ? `0 0 22px ${accentHex}66, 0 4px 16px rgba(0,0,0,0.95)`
                  : '0 4px 16px rgba(0,0,0,0.96), 0 1px 4px rgba(0,0,0,0.95)',
                transform: `scale(${wordScale})`,
                display: 'inline-block',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
