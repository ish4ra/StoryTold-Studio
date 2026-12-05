import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { RadarMapScene as RadarMapSceneData } from '../../types/episode';
import { getSafeLayout, useStoryTheme } from '../../theme';

export const RadarMapScene: React.FC<{ scene: RadarMapSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const primary = theme.accentPrimary;
  const alert = theme.accentAlert;
  const isVintage = theme.overlayStyle === 'vintage-film';

  const pathProgress = interpolate(frame, [10, Math.max(24, durationInFrames - 35)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sweepAngle = (frame * 2.6) % 360;
  const anomalyIdx = scene.anomalyIndex ?? scene.waypoints.length - 1;
  const segmentCount = Math.max(scene.waypoints.length - 1, 1);

  const exactSeg = pathProgress * segmentCount;
  const currentSegIdx = Math.min(Math.floor(exactSeg), segmentCount - 1);
  const segT = exactSeg - currentSegIdx;
  const pA = scene.waypoints[currentSegIdx];
  const pB = scene.waypoints[Math.min(currentSegIdx + 1, scene.waypoints.length - 1)];
  const curX = pA.x + (pB.x - pA.x) * segT;
  const curY = pA.y + (pB.y - pA.y) * segT;
  const headingDeg = (Math.atan2(pB.y - pA.y, pB.x - pA.x) * 180) / Math.PI;
  const inAnomaly = exactSeg >= anomalyIdx - 0.15;

  const radarSize = layout.isVertical
    ? width - layout.padX * 2
    : Math.min(width * 0.56, height - 240);
  const vb = 1000;

  const activePoints: { x: number; y: number; alert: boolean }[] = [];
  for (let i = 0; i <= currentSegIdx; i++) {
    activePoints.push({
      x: scene.waypoints[i].x * 10,
      y: scene.waypoints[i].y * 10,
      alert: i >= anomalyIdx,
    });
  }
  activePoints.push({ x: curX * 10, y: curY * 10, alert: inAnomaly });

  const normalPath = activePoints
    .filter((_, idx) => idx <= Math.min(anomalyIdx, activePoints.length - 1))
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const anomalyStartIdx = Math.max(0, anomalyIdx);
  const anomalyPath =
    activePoints.length > anomalyStartIdx + 1
      ? activePoints
          .slice(anomalyStartIdx)
          .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
          .join(' ')
      : '';

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.25);
  const activeColor = inAnomaly ? alert : primary;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, ${theme.bgRadial} 0%, ${theme.bg} 74%)`,
        paddingLeft: layout.padX,
        paddingRight: layout.padX,
        paddingTop: layout.isVertical ? 156 : 108,
        paddingBottom: layout.isVertical ? 360 : 140,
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
          width: radarSize,
          height: layout.isVertical ? radarSize * 0.92 : radarSize * 0.88,
          borderRadius: isVintage ? 10 : 24,
          background: theme.bgSurface,
          border: `1px solid ${activeColor}66`,
          boxShadow: `0 0 42px ${activeColor}22, inset 0 0 40px rgba(0,0,0,0.65)`,
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <svg viewBox={`0 0 ${vb} ${vb}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="radarSweepGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={activeColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={activeColor} stopOpacity="0" />
            </radialGradient>
            <filter id="glowPrimary" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {Array.from({ length: 9 }, (_, i) => {
            const pos = (i + 1) * 100;
            return (
              <g key={i} opacity={0.14}>
                <line x1={pos} y1={0} x2={pos} y2={vb} stroke={primary} strokeWidth={1} />
                <line x1={0} y1={pos} x2={vb} y2={pos} stroke={primary} strokeWidth={1} />
              </g>
            );
          })}

          {[180, 320, 460].map((r, i) => (
            <circle
              key={i}
              cx={500}
              cy={500}
              r={r}
              fill="none"
              stroke={primary}
              strokeOpacity={0.22}
              strokeWidth={1.5}
              strokeDasharray="6 8"
            />
          ))}

          <g transform={`rotate(${sweepAngle} 500 500)`}>
            <path d="M 500 500 L 500 30 A 470 470 0 0 1 735 93 Z" fill="url(#radarSweepGrad)" />
            <line
              x1={500}
              y1={500}
              x2={500}
              y2={30}
              stroke={activeColor}
              strokeWidth={2.5}
              strokeOpacity={0.75}
            />
          </g>

          <path
            d={scene.waypoints
              .map((wp, idx) => `${idx === 0 ? 'M' : 'L'} ${wp.x * 10} ${wp.y * 10}`)
              .join(' ')}
            fill="none"
            stroke={theme.textMuted}
            strokeOpacity={0.28}
            strokeWidth={3}
            strokeDasharray="10 12"
          />

          {normalPath ? (
            <path
              d={normalPath}
              fill="none"
              stroke={primary}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowPrimary)"
            />
          ) : null}

          {anomalyPath ? (
            <path
              d={anomalyPath}
              fill="none"
              stroke={alert}
              strokeWidth={6}
              strokeDasharray="16 10"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowPrimary)"
            />
          ) : null}

          {scene.waypoints.map((wp, idx) => {
            const reached = exactSeg >= idx - 0.05;
            const color = wp.alert ? alert : primary;
            const wx = wp.x * 10;
            const wy = wp.y * 10;
            const labelOffsetY = idx % 2 === 0 ? -46 : 38;

            return (
              <g key={wp.id} opacity={reached ? 1 : 0.34}>
                {reached ? (
                  <circle
                    cx={wx}
                    cy={wy}
                    r={16 + pulse * 10}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeOpacity={0.55 - pulse * 0.4}
                  />
                ) : null}
                <circle cx={wx} cy={wy} r={9} fill={color} stroke={theme.bg} strokeWidth={3} />
                <text
                  x={wx}
                  y={wy + labelOffsetY}
                  textAnchor="middle"
                  fill={theme.textPrimary}
                  fontFamily={theme.fontMono}
                  fontSize={23}
                  fontWeight={700}
                >
                  {wp.label}
                </text>
                {wp.timeLabel ? (
                  <text
                    x={wx}
                    y={wy + labelOffsetY + 26}
                    textAnchor="middle"
                    fill={wp.alert ? '#FCA5A5' : theme.textMuted}
                    fontFamily={theme.fontMono}
                    fontSize={19}
                    fontWeight={600}
                  >
                    {wp.timeLabel}
                  </text>
                ) : null}
              </g>
            );
          })}

          <g transform={`translate(${curX * 10} ${curY * 10}) rotate(${headingDeg + 90})`}>
            <polygon
              points="0,-22 14,14 0,6 -14,14"
              fill={inAnomaly ? alert : theme.textPrimary}
              stroke={theme.bg}
              strokeWidth={2.5}
              filter="url(#glowPrimary)"
            />
          </g>
        </svg>

        {scene.statusBanner && inAnomaly ? (
          <div
            style={{
              position: 'absolute',
              bottom: 18,
              left: 18,
              right: 18,
              padding: '12px 18px',
              borderRadius: isVintage ? 6 : 12,
              background: `${alert}CC`,
              border: `1px solid ${alert}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              fontFamily: theme.fontMono,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#FEE2E2',
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#FFFFFF',
                opacity: pulse > 0.4 ? 1 : 0.2,
              }}
            />
            {scene.statusBanner}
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
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: '0.18em',
              color: activeColor,
              textTransform: 'uppercase',
              marginBottom: 8,
            }}
          >
            {isVintage ? 'NAVAL CHART RECONSTRUCTION' : 'RADAR TELEMETRY RECONSTRUCTION'}
          </div>
          <div
            style={{
              fontFamily: theme.fontDisplay,
              fontSize: layout.isVertical ? 44 : 42,
              fontWeight: 800,
              lineHeight: 1.08,
              color: theme.textPrimary,
            }}
          >
            {scene.title}
          </div>
          {scene.subtitle ? (
            <div
              style={{
                fontFamily: theme.fontBody,
                fontSize: 23,
                color: theme.textMuted,
                marginTop: 8,
              }}
            >
              {scene.subtitle}
            </div>
          ) : null}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {scene.telemetry.map((item, idx) => {
            const enter = spring({
              frame: Math.max(0, frame - 8 - idx * 5),
              fps,
              config: { damping: 18, stiffness: 140 },
            });
            const isAlert = item.alert && inAnomaly;
            return (
              <div
                key={idx}
                style={{
                  padding: '16px 18px',
                  borderRadius: isVintage ? 8 : 14,
                  background: isAlert ? `${alert}33` : theme.bgCard,
                  border: `1px solid ${isAlert ? alert : theme.borderSubtle}`,
                  opacity: enter,
                  transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: theme.fontMono,
                    fontSize: 17,
                    color: theme.textMuted,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: theme.fontMono,
                    fontSize: layout.isVertical ? 28 : 26,
                    fontWeight: 700,
                    color: isAlert ? '#FCA5A5' : theme.textPrimary,
                    marginTop: 6,
                  }}
                >
                  {item.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
