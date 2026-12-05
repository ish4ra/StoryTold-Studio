import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { WordTimestamp } from '../types/episode';
import { getSafeLayout, STORYTOLD_THEME } from '../theme';

interface KineticCaptionsProps {
  words: WordTimestamp[];
  accentHex: string;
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
    const prevEndsSentence = prev ? /[.!?,;:—]$/.test(prev.word) : false;

    if (
      current.length > 0 &&
      (current.length >= MAX_WORDS_PER_PHRASE || gap > MAX_GAP_SEC || prevEndsSentence)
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

export const KineticCaptions: React.FC<KineticCaptionsProps> = ({ words, accentHex }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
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

  const translateY = interpolate(enterProgress, [0, 1], [16, 0]);
  const opacity = interpolate(enterProgress, [0, 1], [0, 1]);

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
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: '10px 14px',
          padding: layout.isVertical ? '18px 28px' : '14px 28px',
          borderRadius: 16,
          background: 'rgba(6, 10, 18, 0.78)',
          border: `1px solid rgba(148, 163, 184, 0.2)`,
          boxShadow: '0 14px 40px rgba(0, 0, 0, 0.55)',
          maxWidth: layout.isVertical ? '94%' : '76%',
        }}
      >
        {activePhrase.words.map((w, i) => {
          const isActive = currentSec >= w.startSec - 0.03 && currentSec <= w.endSec + 0.08;
          const isSpoken = currentSec > w.endSec + 0.08;
          const wordScale = isActive ? 1.07 : 1.0;

          return (
            <span
              key={`${w.word}-${w.startSec}-${i}`}
              style={{
                fontFamily: STORYTOLD_THEME.fontDisplay,
                fontSize: layout.captionSize,
                fontWeight: 800,
                lineHeight: 1.18,
                letterSpacing: '-0.01em',
                color: isActive
                  ? accentHex
                  : isSpoken
                    ? STORYTOLD_THEME.textPrimary
                    : 'rgba(248, 250, 252, 0.58)',
                textShadow: isActive
                  ? `0 0 22px ${accentHex}66, 0 3px 12px rgba(0,0,0,0.9)`
                  : '0 3px 10px rgba(0,0,0,0.85)',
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
