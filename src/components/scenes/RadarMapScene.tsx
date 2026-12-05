import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { RadarMapScene as RadarMapSceneData } from '../../types/episode';
import { getSafeLayout, STORYTOLD_THEME } from '../../theme';

export const RadarMapScene: React.FC<{ scene: RadarMapSceneData }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const layout = getSafeLayout(width, height);

  const pathProgress = interpolate(frame, [10, Math.max(24, durationInFrames - 35)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sweepAngle = (frame * 2.6) % 360;
  const anomalyIdx = scene.anomalyIndex ?? scene.waypoints.length - 1;
  const segmentCount = Math.max(scene.waypoints.length - 1, 1);

  // Determine current animated aircraft position along polyline
  const exactSeg = pathProgress * segmentCount;
  const currentSegIdx = Math.min(Math.floor(exactSeg), segmentCount - 1);
  const segT = exactSeg - currentSegIdx;
  const pA = scene.waypoints[currentSegIdx];
  const pB = scene.waypoints[Math.min(currentSegIdx + 1, scene.waypoints.length - 1)];
  const curX = pA.x + (pB.x - pA.x) * segT;
  const curY = pA.y + (pB.y - pA.y) * segT;
  const headingDeg = (Math.atan2(pB.y - pA.y, pB.x - pA.x) * 180) / Math.PI;
  const inAnomaly = exactSeg >= anomalyIdx - 0.15;

  const radarSize = layout.isVertical ? width - layout.padX * 2 : Math.min(width * 0.56, height - 240);
  const vb = 1000;

  // Build SVG path string up to current progress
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

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, #0D1B2E 0%, ${STORYTOLD_THEME.bg} 74%)`,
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
      {/* Radar Visual Container */}
      <div
        style={{
          position: 'relative',
          width: radarSize,
          height: layout.isVertical ? radarSize * 0.92 : radarSize * 0.88,
          borderRadius: 24,
          background: 'rgba(6, 13, 24, 0.9)',
          border: `1px solid ${inAnomaly ? 'rgba(239,68,68,0.45)' : 'rgba(56,189,248,0.32)'}`,
          boxShadow: inAnomaly
            ? '0 0 42px rgba(239,68,68,0.16), inset 0 0 40px rgba(0,0,0,0.65)'
            : '0 0 42px rgba(56,189,248,0.14), inset 0 0 40px rgba(0,0,0,0.65)',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <svg viewBox={`0 0 ${vb} ${vb}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="radarSweepGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={inAnomaly ? '#EF4444' : '#38BDF8'} stopOpacity="0.22" />
              <stop offset="100%" stopColor={inAnomaly ? '#EF4444' : '#38BDF8'} stopOpacity="0" />
            </radialGradient>
            <filter id="glowCyan" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle coordinate grid */}
          {Array.from({ length: 9 }, (_, i) => {
            const pos = (i + 1) * 100;
            return (
              <g key={i} opacity={0.14}>
                <line x1={pos} y1={0} x2={pos} y2={vb} stroke="#38BDF8" strokeWidth={1} />
                <line x1={0} y1={pos} x2={vb} y2={pos} stroke="#38BDF8" strokeWidth={1} />
              </g>
            );
          })}

          {/* Concentric range rings */}
          {[180, 320, 460].map((r, i) => (
            <circle
              key={i}
              cx={500}
              cy={500}
              r={r}
              fill="none"
              stroke="#38BDF8"
              strokeOpacity={0.2}
              strokeWidth={1.5}
              strokeDasharray="6 8"
            />
          ))}

          {/* Rotating radar sweep sector */}
          <g transform={`rotate(${sweepAngle} 500 500)`}>
            <path
              d="M 500 500 L 500 30 A 470 470 0 0 1 735 93 Z"
              fill="url(#radarSweepGrad)"
            />
            <line
              x1={500}
              y1={500}
              x2={500}
              y2={30}
              stroke={inAnomaly ? '#EF4444' : '#38BDF8'}
              strokeWidth={2.5}
              strokeOpacity={0.75}
            />
          </g>

          {/* Full planned route ghost dashed line */}
          <path
            d={scene.waypoints
              .map((wp, idx) => `${idx === 0 ? 'M' : 'L'} ${wp.x * 10} ${wp.y * 10}`)
              .join(' ')}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth={3}
            strokeDasharray="10 12"
          />

          {/* Active trajectory: normal cyan leg */}
          {normalPath ? (
            <path
              d={normalPath}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowCyan)"
            />
          ) : null}

          {/* Active trajectory: anomalous crimson leg */}
          {anomalyPath ? (
            <path
              d={anomalyPath}
              fill="none"
              stroke="#EF4444"
              strokeWidth={6}
              strokeDasharray="16 10"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowCyan)"
            />
          ) : null}

          {/* Waypoint markers & labels */}
          {scene.waypoints.map((wp, idx) => {
            const reached = exactSeg >= idx - 0.05;
            const color = wp.alert ? '#EF4444' : '#38BDF8';
            const wx = wp.x * 10;
            const wy = wp.y * 10;
            const labelOffsetY = idx % 2 === 0 ? -46 : 38;

            return (
              <g key={wp.id} opacity={reached ? 1 : 0.32}>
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
                <circle cx={wx} cy={wy} r={9} fill={color} stroke="#060A12" strokeWidth={3} />
                <text
                  x={wx}
                  y={wy + labelOffsetY}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontFamily="SF Mono, Menlo, monospace"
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
                    fill={wp.alert ? '#FCA5A5' : '#94A3B8'}
                    fontFamily="SF Mono, Menlo, monospace"
                    fontSize={19}
                    fontWeight={600}
                  >
                    {wp.timeLabel}
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* Moving Aircraft / Vessel Beacon */}
          <g transform={`translate(${curX * 10} ${curY * 10}) rotate(${headingDeg + 90})`}>
            <polygon
              points="0,-22 14,14 0,6 -14,14"
              fill={inAnomaly ? '#EF4444' : '#F8FAFC'}
              stroke="#060A12"
              strokeWidth={2.5}
              filter="url(#glowCyan)"
            />
          </g>
        </svg>

        {/* Alert Status Banner inside Radar */}
        {scene.statusBanner && inAnomaly ? (
          <div
            style={{
              position: 'absolute',
              bottom: 18,
              left: 18,
              right: 18,
              padding: '12px 18px',
              borderRadius: 12,
              background: 'rgba(127, 29, 29, 0.86)',
              border: '1px solid rgba(239, 68, 68, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              fontFamily: STORYTOLD_THEME.fontMono,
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
                background: '#EF4444',
                opacity: pulse > 0.4 ? 1 : 0.2,
              }}
            />
            {scene.statusBanner}
          </div>
        ) : null}
      </div>

      {/* Side / Bottom Telemetry HUD */}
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
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: '0.18em',
              color: inAnomaly ? STORYTOLD_THEME.accentCrimson : STORYTOLD_THEME.accentCyan,
              textTransform: 'uppercase',
              marginBottom: 8,
            }}
          >
            RADAR TELEMETRY RECONSTRUCTION
          </div>
          <div
            style={{
              fontFamily: STORYTOLD_THEME.fontDisplay,
              fontSize: layout.isVertical ? 44 : 42,
              fontWeight: 800,
              lineHeight: 1.08,
              color: STORYTOLD_THEME.textPrimary,
            }}
          >
            {scene.title}
          </div>
          {scene.subtitle ? (
            <div
              style={{
                fontFamily: STORYTOLD_THEME.fontDisplay,
                fontSize: 23,
                color: STORYTOLD_THEME.textMuted,
                marginTop: 8,
              }}
            >
              {scene.subtitle}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 14,
          }}
        >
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
                  borderRadius: 14,
                  background: isAlert ? 'rgba(127,29,29,0.34)' : STORYTOLD_THEME.bgCard,
                  border: `1px solid ${isAlert ? 'rgba(239,68,68,0.65)' : STORYTOLD_THEME.borderSubtle}`,
                  opacity: enter,
                  transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: STORYTOLD_THEME.fontMono,
                    fontSize: 17,
                    color: STORYTOLD_THEME.textMuted,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: STORYTOLD_THEME.fontMono,
                    fontSize: layout.isVertical ? 28 : 26,
                    fontWeight: 700,
                    color: isAlert ? '#FCA5A5' : STORYTOLD_THEME.textPrimary,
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
