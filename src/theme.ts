import { AspectMode } from './types/episode';

export const STORYTOLD_THEME = {
  bg: '#060A12',
  bgSurface: '#0D1424',
  bgCard: 'rgba(13, 20, 36, 0.78)',
  borderSubtle: 'rgba(148, 163, 184, 0.18)',
  borderGlow: 'rgba(56, 189, 248, 0.45)',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  accentCyan: '#38BDF8',
  accentAmber: '#F59E0B',
  accentCrimson: '#EF4444',
  fontDisplay: '"SF Pro Display", "Inter", "Helvetica Neue", system-ui, sans-serif',
  fontMono: '"SF Mono", "JetBrains Mono", "Menlo", monospace',
};

export function getAccentHex(accent?: 'cyan' | 'amber' | 'crimson'): string {
  switch (accent) {
    case 'amber':
      return STORYTOLD_THEME.accentAmber;
    case 'crimson':
      return STORYTOLD_THEME.accentCrimson;
    case 'cyan':
    default:
      return STORYTOLD_THEME.accentCyan;
  }
}

export function getAspectMode(width: number, height: number): AspectMode {
  return height > width ? 'vertical' : 'landscape';
}

export function getSafeLayout(width: number, height: number) {
  const mode = getAspectMode(width, height);
  const isVertical = mode === 'vertical';
  return {
    mode,
    isVertical,
    padX: isVertical ? 64 : 110,
    padTop: isVertical ? 140 : 68,
    padBottom: isVertical ? 260 : 120,
    captionBottom: isVertical ? 245 : 64,
    titleSize: isVertical ? 88 : 96,
    subtitleSize: isVertical ? 32 : 34,
    bodySize: isVertical ? 30 : 28,
    captionSize: isVertical ? 52 : 44,
    badgeSize: isVertical ? 22 : 20,
  };
}
