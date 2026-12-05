import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getSafeLayout, useStoryTheme } from '../../../theme';

const STARS = Array.from({ length: 68 }, (_, i) => ({
  x: (i * 141.3) % 1000,
  y: (i * 77.7 + 23) % 1000,
  r: 1.1 + (i % 3) * 0.85,
  phase: i * 0.6,
}));

const PLASMA_STREAKS = Array.from({ length: 32 }, (_, i) => ({
  yOff: -120 + (i * 8),
  speed: 14 + (i % 6) * 5,
  len: 70 + (i % 5) * 35,
  delay: (i * 9) % 45,
}));

/**
 * Scene 6: CO2 Crisis — Animated "Square Peg in a Round Hole" Mailbox Filter Assembly
 */
export const ApolloCo2FilterAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const durationInFrames = sceneFrames;
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(durationInFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // CO2 rises to lethal 15 mmHg by p=0.45, then drops to safe 1.8 mmHg once filter connects at p=0.62
  const co2 =
    p < 0.48
      ? interpolate(p, [0, 0.48], [6.2, 15.2])
      : p < 0.62
        ? 15.2
        : interpolate(p, [0.62, 1], [15.2, 1.8]);
  const isDanger = co2 > 12;

  // Assembly animation: square canister & round socket come together via duct-tape adapter
  const assembleP = interpolate(p, [0.36, 0.66], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const squareX = interpolate(assembleP, [0, 1], [235, 385]);
  const roundX = interpolate(assembleP, [0, 1], [765, 615]);
  const tapeScale = spring({
    frame: Math.max(0, frame - Math.floor(durationInFrames * 0.50)),
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  const airflowActive = p >= 0.64;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 48%, ${isDanger ? '#2B1014' : '#0B2324'} 0%, ${theme.bg} 78%)`,
      }}
    >
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        {/* Blueprint grid */}
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} opacity="0.09" stroke="#38BDF8" strokeWidth="1">
            <line x1={i * 100} y1="0" x2={i * 100} y2="1000" />
            <line x1="0" y1={i * 100} x2="1000" y2={i * 100} />
          </g>
        ))}

        {/* Top CO2 Pressure Gauge Bar */}
        <g transform="translate(140, 220)">
          <rect x="0" y="0" width="720" height="58" rx="12" fill="#091122" stroke={isDanger ? '#EF4444' : '#10B981'} strokeWidth="3" />
          <rect
            x="6"
            y="6"
            width={Math.max(12, Math.min(708, (co2 / 18) * 708))}
            height="46"
            rx="8"
            fill={isDanger ? '#EF4444' : '#10B981'}
            opacity="0.88"
          />
          <text x="20" y="37" fill="#F8FAFC" fontFamily="SF Mono, Menlo, monospace" fontSize="22" fontWeight="800">
            CABIN CO₂: {co2.toFixed(1)} mmHg
          </text>
          <text x="700" y="37" textAnchor="end" fill="#F8FAFC" fontFamily="SF Mono, Menlo, monospace" fontSize="20" fontWeight="800">
            {airflowActive
              ? '✓ SCRUBBER ONLINE'
              : isDanger
                ? '⚠ LETHAL LIMIT: 15.0'
                : '▲ CO₂ RISING FAST'}
          </text>
        </g>

        {/* Left: SQUARE Command Module LiOH Canister */}
        <g transform={`translate(${squareX}, 540)`}>
          <rect x="-82" y="-82" width="164" height="164" rx="12" fill="#1E293B" stroke="#38BDF8" strokeWidth="5" />
          <rect x="-56" y="-56" width="112" height="112" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" strokeDasharray="6 6" />
          <text x="0" y="-8" textAnchor="middle" fill="#F8FAFC" fontFamily="SF Mono, Menlo, monospace" fontSize="20" fontWeight="800">
            SQUARE
          </text>
          <text x="0" y="20" textAnchor="middle" fill="#94A3B8" fontFamily="SF Mono, Menlo, monospace" fontSize="16">
            ODYSSEY LiOH
          </text>
        </g>

        {/* Right: ROUND Lunar Module Scrubber Socket */}
        <g transform={`translate(${roundX}, 540)`}>
          <circle cx="0" cy="0" r="84" fill="#1E293B" stroke="#F97316" strokeWidth="5" />
          <circle cx="0" cy="0" r="56" fill="#0F172A" stroke="#F97316" strokeWidth="2.5" strokeDasharray="8 6" />
          <text x="0" y="-6" textAnchor="middle" fill="#F8FAFC" fontFamily="SF Mono, Menlo, monospace" fontSize="20" fontWeight="800">
            ROUND
          </text>
          <text x="0" y="20" textAnchor="middle" fill="#FDBA74" fontFamily="SF Mono, Menlo, monospace" fontSize="16">
            AQUARIUS PORT
          </text>
        </g>

        {/* Incompatible X Warning before Mission Control Solution */}
        {p < 0.45 ? (
          <g transform="translate(500, 540)" opacity={0.65 + 0.35 * Math.sin(frame * 0.3)}>
            <circle cx="0" cy="0" r="38" fill="#7F1D1D" stroke="#EF4444" strokeWidth="3" />
            <line x1="-16" y1="-16" x2="16" y2="16" stroke="#FEE2E2" strokeWidth="5" strokeLinecap="round" />
            <line x1="16" y1="-16" x2="-16" y2="16" stroke="#FEE2E2" strokeWidth="5" strokeLinecap="round" />
          </g>
        ) : null}

        {/* Makeshift "Mailbox" Adapter: Plastic Bag + Cardboard + Duct Tape + Spacesuit Hose */}
        {assembleP > 0.25 ? (
          <g transform={`translate(500, 540) scale(${tapeScale})`}>
            {/* Duct tape bridge */}
            <rect x="-52" y="-56" width="104" height="112" rx="10" fill="#64748B" stroke="#CBD5E1" strokeWidth="3" opacity="0.92" />
            <line x1="-52" y1="-22" x2="52" y2="-22" stroke="#94A3B8" strokeWidth="5" />
            <line x1="-52" y1="22" x2="52" y2="22" stroke="#94A3B8" strokeWidth="5" />
            {/* Spacesuit flexible hose looping under */}
            <path
              d="M -30 56 C -30 140, 30 140, 30 56"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="14"
              strokeDasharray="10 6"
            />
            <text x="0" y="7" textAnchor="middle" fill="#0F172A" fontFamily="SF Mono, Menlo, monospace" fontSize="17" fontWeight="900">
              DUCT TAPE
            </text>
          </g>
        ) : null}

        {/* Clean Green Oxygen Flow Arrows once working */}
        {airflowActive
          ? [0, 1, 2, 3].map((i) => {
              const offset = ((frame * 5 + i * 75) % 300) - 150;
              return (
                <circle
                  key={i}
                  cx={500 + offset}
                  cy={540}
                  r={7}
                  fill="#34D399"
                  opacity={1 - Math.abs(offset) / 160}
                />
              );
            })
          : null}

        {/* Engineering Components Legend */}
        <text x="500" y="740" textAnchor="middle" fill="#CBD5E1" fontFamily="SF Mono, Menlo, monospace" fontSize="20" fontWeight="700">
          {airflowActive
            ? 'FLIGHT MANUAL COVER + PLASTIC BAG + DUCT TAPE + SUIT HOSE'
            : 'INCOMPATIBLE FILTERS — MISSION CONTROL IMPROVISING...'}
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Scene 7: Orbital Mechanics — Free-Return Slingshot Behind the Far Side of the Moon
 */
export const ApolloMoonSlingshotAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const durationInFrames = sceneFrames;
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(durationInFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Parametric figure-8 free-return path around the Moon (Moon at 720, 340; Earth at 240, 720)
  // 0.0 -> 0.35: approach Moon; 0.35 -> 0.65: swing around far side (LOS shadow); 0.65 -> 1.0: PC+2 engine burn & return!
  let cx = 240;
  let cy = 720;
  let angleDeg = -40;
  if (p < 0.35) {
    const t = p / 0.35;
    cx = interpolate(t, [0, 1], [380, 625]);
    cy = interpolate(t, [0, 1], [620, 290]);
    angleDeg = -55;
  } else if (p < 0.68) {
    const t = (p - 0.35) / 0.33;
    const rad = interpolate(t, [0, 1], [-Math.PI * 0.85, Math.PI * 0.35]);
    cx = 720 + Math.cos(rad) * 145;
    cy = 340 + Math.sin(rad) * 145;
    angleDeg = (rad * 180) / Math.PI + 90;
  } else {
    const t = (p - 0.68) / 0.32;
    cx = interpolate(t, [0, 1], [785, 390]);
    cy = interpolate(t, [0, 1], [465, 650]);
    angleDeg = 152;
  }

  const inLunarShadow = p >= 0.42 && p <= 0.62;
  const firingBurn = p >= 0.64 && p <= 0.82;
  const maxDistKm = Math.round(
    p < 0.52
      ? interpolate(p, [0, 0.52], [335000, 400171])
      : interpolate(p, [0.52, 1], [400171, 310000])
  );

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 68% 36%, #111D38 0%, ${theme.bg} 78%)` }}>
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="earthOrb" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="60%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#081228" />
          </radialGradient>
          <radialGradient id="moonOrb" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="65%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#334155" />
          </radialGradient>
        </defs>

        {STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#F8FAFC" opacity={0.4} />
        ))}

        {/* Radio Blackout Cone behind Far Side of Moon */}
        <polygon points="720,340 990,140 990,410" fill="#02040A" opacity="0.65" />

        {/* Full Free-Return Figure-8 Orbit Path */}
        <path
          d="M 270 695 Q 480 460 615 265 C 710 140, 910 215, 845 395 C 815 475, 580 570, 295 705"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3.5"
          strokeDasharray="10 10"
          opacity="0.45"
        />

        {/* Highlighted Return Burn Arc */}
        {p > 0.64 ? (
          <path
            d="M 785 465 Q 580 565 360 670"
            fill="none"
            stroke="#34D399"
            strokeWidth="5"
            opacity="0.85"
          />
        ) : null}

        {/* Earth */}
        <g transform="translate(230, 720)">
          <circle cx="0" cy="0" r="108" fill="#38BDF8" opacity="0.14" />
          <circle cx="0" cy="0" r="88" fill="url(#earthOrb)" />
          <text x="0" y="125" textAnchor="middle" fill="#93C5FD" fontFamily="SF Mono, Menlo, monospace" fontSize="22" fontWeight="700">
            EARTH
          </text>
        </g>

        {/* Moon */}
        <g transform="translate(720, 340)">
          <circle cx="0" cy="0" r="72" fill="url(#moonOrb)" />
          <circle cx="-20" cy="-14" r="14" fill="#64748B" opacity="0.45" />
          <circle cx="20" cy="12" r="18" fill="#475569" opacity="0.4" />
          <text x="0" y="-92" textAnchor="middle" fill="#E2E8F0" fontFamily="SF Mono, Menlo, monospace" fontSize="22" fontWeight="700">
            THE MOON
          </text>
        </g>

        {/* Moving Apollo 13 Spacecraft Marker + PC+2 Engine Flame */}
        <g transform={`translate(${cx}, ${cy}) rotate(${angleDeg})`}>
          {firingBurn ? (
            <polygon points="-10,16 10,16 0,68" fill="#F97316" opacity={0.85 + 0.15 * Math.sin(frame * 2)} />
          ) : null}
          <polygon points="0,-24 15,16 0,8 -15,16" fill={firingBurn ? '#FDE047' : '#F8FAFC'} stroke="#040710" strokeWidth="2.5" />
        </g>
      </svg>

      {/* Live Orbital Telemetry HUD */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 155 : 108,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 14,
        }}
      >
        <div style={{ padding: '14px 18px', borderRadius: 12, background: theme.bgCard, border: `1px solid ${theme.borderSubtle}` }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: theme.textMuted }}>DISTANCE FROM EARTH</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 28, fontWeight: 800, color: '#38BDF8', marginTop: 4 }}>
            {maxDistKm.toLocaleString('en-US')} KM
          </div>
        </div>
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: firingBurn ? 'rgba(154,52,18,0.55)' : theme.bgCard,
            border: `1px solid ${firingBurn ? '#F97316' : theme.borderSubtle}`,
          }}
        >
          <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: theme.textMuted }}>MISSION PHASE</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 24, fontWeight: 800, color: firingBurn ? '#FDBA74' : inLunarShadow ? '#FCA5A5' : '#34D399', marginTop: 4 }}>
            {inLunarShadow ? 'FAR SIDE • LOS' : firingBurn ? '🔥 PC+2 BURN ACTIVE' : 'FREE-RETURN HOME'}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 8: Jettison & Fiery 2,760°C Reentry Blackout Countdown (03:00 -> 04:27)
 */
export const ApolloReentryAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const durationInFrames = sceneFrames;
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(durationInFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const inPlasma = p >= 0.24;
  const plasmaIntensity = interpolate(p, [0.22, 0.42, 0.92, 1], [0, 1, 1, 0.45], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shakeX = inPlasma ? Math.sin(frame * 3.3) * 7 * plasmaIntensity : 0;
  const shakeY = inPlasma ? Math.cos(frame * 2.8) * 6 * plasmaIntensity : 0;

  // Service module drifting away blown-open during first 30%
  const smDriftX = interpolate(p, [0, 0.35], [0, -360], { extrapolateRight: 'clamp' });
  const smDriftY = interpolate(p, [0, 0.35], [0, -140], { extrapolateRight: 'clamp' });
  const smOpacity = interpolate(p, [0.24, 0.38], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Blackout timer counts from 00:00 past expected 03:00 to tense 04:27!
  const blackoutTotalSec = Math.round(interpolate(p, [0.24, 0.96], [0, 267], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const bm = Math.floor(blackoutTotalSec / 60);
  const bs = blackoutTotalSec % 60;
  const overdue = blackoutTotalSec > 180;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 62%, ${inPlasma ? '#431407' : '#0B162C'} 0%, #05070E 76%)`,
      }}
    >
      <svg
        viewBox="0 0 1000 1000"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}
      >
        <defs>
          <radialGradient id="plasmaBow" cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
            <stop offset="32%" stopColor="#F97316" stopOpacity="0.92" />
            <stop offset="72%" stopColor="#DC2626" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Earth's Curved Atmospheric Horizon below */}
        <ellipse cx="500" cy="1160" rx="820" ry="380" fill="#1D4ED8" opacity="0.32" />
        <ellipse cx="500" cy="1180" rx="790" ry="360" fill="#0B1F44" stroke="#60A5FA" strokeWidth="6" />

        {/* Blown-Open Service Module drifting away during jettison */}
        {smOpacity > 0 ? (
          <g transform={`translate(${330 + smDriftX}, ${460 + smDriftY}) rotate(${-p * 40})`} opacity={smOpacity}>
            <rect x="-80" y="-48" width="160" height="96" rx="6" fill="#475569" stroke="#94A3B8" strokeWidth="3" />
            {/* Missing jagged blown-out panel */}
            <polygon points="-35,-48 40,-48 52,18 -20,24 -48,-12" fill="#05070E" stroke="#EF4444" strokeWidth="3" />
          </g>
        ) : null}

        {/* Blazing Reentry Plasma Streaks flying upward-left past heat shield */}
        {inPlasma
          ? PLASMA_STREAKS.map((st, i) => {
              const offset = ((frame * st.speed + st.delay * 18) % 900) - 250;
              return (
                <line
                  key={i}
                  x1={560 - offset * 0.7}
                  y1={560 + st.yOff - offset * 0.65}
                  x2={560 - offset * 0.7 - st.len}
                  y2={560 + st.yOff - offset * 0.65 - st.len * 0.85}
                  stroke={i % 3 === 0 ? '#FEF08A' : '#F97316'}
                  strokeWidth={2 + (i % 3) * 1.5}
                  strokeLinecap="round"
                  opacity={plasmaIntensity * 0.72}
                />
              );
            })
          : null}

        {/* Odyssey Gumdrop Capsule Plunging Heat-Shield First */}
        <g transform="translate(520, 520) rotate(36)">
          {/* Fiery Plasma Bow Shock */}
          {inPlasma ? (
            <ellipse
              cx="0"
              cy="68"
              rx={155 + Math.sin(frame * 1.8) * 14}
              ry={92 + Math.cos(frame * 2.1) * 10}
              fill="url(#plasmaBow)"
              opacity={plasmaIntensity}
            />
          ) : null}
          {/* Capsule Cone */}
          <polygon points="-76,34 76,34 26,-64 -26,-64" fill="#CBD5E1" stroke="#475569" strokeWidth="4" />
          {/* Glowing White-Hot Ablative Heat Shield */}
          <path
            d="M -78 34 Q 0 66 78 34 Z"
            fill={inPlasma ? '#FEF08A' : '#334155'}
            stroke="#F97316"
            strokeWidth="4"
          />
          <rect x="-14" y="-22" width="28" height="16" rx="3" fill="#0F172A" />
        </g>
      </svg>

      {/* Tense Radio Blackout Timer HUD */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 155 : 108,
          padding: '18px 24px',
          borderRadius: 14,
          background: overdue ? 'rgba(127, 29, 29, 0.72)' : theme.bgCard,
          border: `2px solid ${overdue ? '#EF4444' : '#F97316'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 16, color: overdue ? '#FECACA' : theme.textMuted, letterSpacing: '0.14em' }}>
            {overdue ? '⚠ RADIO BLACKOUT OVERDUE' : 'REENTRY IONIZATION BLACKOUT'}
          </div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 18, color: theme.textSecondary, marginTop: 4 }}>
            HEAT SHIELD: 2,760°C • EXPECTED 03:00
          </div>
        </div>
        <div style={{ fontFamily: theme.fontMono, fontSize: 44, fontWeight: 900, color: overdue ? '#FCA5A5' : '#FDBA74' }}>
          0{bm}:{String(bs).padStart(2, '0')}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 9: Three Orange Parachutes Blooming & Splashdown in the Pacific Ocean
 */
export const ApolloSplashdownAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const durationInFrames = sceneFrames;
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(durationInFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const descentY = interpolate(p, [0, 0.76], [280, 690], { extrapolateRight: 'clamp' });
  const sway = Math.sin(frame * 0.08) * (p < 0.76 ? 18 : 4);
  const splashed = p >= 0.75;
  const splashProgress = interpolate(p, [0.75, 0.96], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const chuteOpacity = interpolate(p, [0.75, 0.85], [1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #071326 0%, #0F294A 52%, #08203E 100%)',
      }}
    >
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="dawnHorizon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F97316" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#EA580C" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#08203E" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Soft smooth dawn glow on horizon */}
        <ellipse cx="500" cy="690" rx="560" ry="200" fill="url(#dawnHorizon)" />

        {/* Three Main Orange-and-White Parachutes + Descending Capsule */}
        <g transform={`translate(${500 + sway}, ${descentY})`}>
          <g opacity={chuteOpacity}>
            {[-120, 0, 120].map((cx, i) => (
              <g key={i}>
                {/* Suspension cords */}
                <line x1={cx - 42} y1="-155" x2="0" y2="-28" stroke="#CBD5E1" strokeWidth="1.8" opacity="0.7" />
                <line x1={cx + 42} y1="-155" x2="0" y2="-28" stroke="#CBD5E1" strokeWidth="1.8" opacity="0.7" />
                <line x1={cx} y1="-165" x2="0" y2="-28" stroke="#CBD5E1" strokeWidth="1.5" opacity="0.6" />
                {/* Parachute canopy */}
                <path
                  d={`M ${cx - 56} -150 A 56 56 0 0 1 ${cx + 56} -150 Z`}
                  fill="#F97316"
                  stroke="#FFF7ED"
                  strokeWidth="2.5"
                />
                {/* White center stripe */}
                <path
                  d={`M ${cx - 20} -150 A 56 56 0 0 1 ${cx + 20} -150 Z`}
                  fill="#F8FAFC"
                />
              </g>
            ))}
          </g>

          {/* Charred Odyssey Capsule */}
          <polygon points="-36,12 36,12 14,-28 -14,-28" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
          <path d="M -38 12 Q 0 26 38 12 Z" fill="#1E293B" />
        </g>

        {/* Animated Pacific Ocean Waves */}
        <path
          d={`M 0 700 Q 250 ${680 + Math.sin(frame * 0.1) * 14} 500 700 T 1000 700 L 1000 1000 L 0 1000 Z`}
          fill="#0B2D52"
          opacity="0.92"
        />
        <path
          d={`M 0 745 Q 250 ${765 + Math.cos(frame * 0.12) * 14} 500 745 T 1000 745 L 1000 1000 L 0 1000 Z`}
          fill="#071E38"
        />

        {/* Splashdown Ripple Rings */}
        {splashed ? (
          <g>
            <ellipse
              cx="500"
              cy="710"
              rx={40 + splashProgress * 220}
              ry={10 + splashProgress * 38}
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="4"
              opacity={1 - splashProgress}
            />
            <ellipse
              cx="500"
              cy="710"
              rx={20 + splashProgress * 130}
              ry={6 + splashProgress * 22}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3"
              opacity={1 - splashProgress * 0.8}
            />
          </g>
        ) : null}
      </svg>

      {/* Final Tribute Banner */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 165 : 112,
          textAlign: 'center',
          opacity: interpolate(p, [0.35, 0.55], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div
          style={{
            fontFamily: theme.fontMono,
            fontSize: 21,
            fontWeight: 700,
            letterSpacing: '0.2em',
            color: '#34D399',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}
        >
          APRIL 17, 1970 • SOUTH PACIFIC SPLASHDOWN
        </div>
        <div
          style={{
            fontFamily: theme.fontDisplay,
            fontSize: layout.isVertical ? 58 : 54,
            fontWeight: 900,
            color: '#F8FAFC',
            lineHeight: 1.08,
            textShadow: '0 8px 28px rgba(0,0,0,0.85)',
          }}
        >
          “A Successful Failure”
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 16,
            marginTop: 22,
          }}
        >
          {[
            { label: 'CREW SAFE', value: '3 / 3', color: '#34D399' },
            { label: 'LIVES LOST', value: '0', color: '#38BDF8' },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                background: 'rgba(6, 12, 24, 0.78)',
                border: `1px solid ${s.color}66`,
              }}
            >
              <div style={{ fontFamily: theme.fontMono, fontSize: 30, fontWeight: 900, color: s.color }}>{s.value}</div>
              <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: '#CBD5E1', letterSpacing: '0.12em' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
