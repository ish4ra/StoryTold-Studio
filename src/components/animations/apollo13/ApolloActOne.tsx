import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getSafeLayout, useStoryTheme } from '../../../theme';

const STARS = Array.from({ length: 72 }, (_, i) => ({
  x: (i * 137.5) % 1000,
  y: (i * 89.3 + 41) % 1000,
  r: 1.1 + (i % 3) * 0.9,
  phase: i * 0.7,
}));

const SMOKE_PUFFS = Array.from({ length: 18 }, (_, i) => ({
  dir: i % 2 === 0 ? 1 : -1,
  spread: 30 + (i * 29) % 240,
  delay: (i * 4) % 36,
  size: 28 + (i % 5) * 14,
}));

const OXYGEN_PARTICLES = Array.from({ length: 56 }, (_, i) => ({
  angle: -0.75 + ((i * 37) % 100) / 100 * 1.5,
  speed: 2.2 + (i % 7) * 0.9,
  size: 2 + (i % 4) * 1.4,
  offset: (i * 5) % 60,
}));

const FROST_FLAKES = Array.from({ length: 24 }, (_, i) => ({
  x: 190 + ((i * 53) % 250),
  y: 380 + ((i * 41) % 200),
  r: 2 + (i % 3) * 1.5,
  delay: i * 5,
}));

/**
 * Scene 1: Saturn V Liftoff & Ascent through Twilight into Space
 */
export const ApolloLiftoffAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const durationInFrames = sceneFrames;
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(durationInFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Accelerating upward launch curve
  const liftEase = Math.pow(p, 1.85);
  const rocketY = interpolate(liftEase, [0, 1], [670, 220]);
  const padDropY = interpolate(liftEase, [0, 0.45], [0, 520], { extrapolateRight: 'clamp' });
  const shakeX = p < 0.55 ? Math.sin(frame * 2.7) * (1 - p * 1.4) * 4.5 : 0;
  const shakeY = p < 0.55 ? Math.cos(frame * 3.1) * (1 - p * 1.4) * 3.5 : 0;
  const starAlpha = interpolate(p, [0.25, 0.78], [0.08, 0.95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flameFlicker = 0.85 + 0.3 * Math.sin(frame * 1.9);
  const altitudeKm = Math.round(Math.pow(p, 2.2) * 188);
  const velocityKmh = Math.round(Math.pow(p, 1.7) * 28000);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #030612 0%, #091632 ${Math.round(interpolate(p, [0, 1], [35, 85]))}%, #1A2F4F 100%)`,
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
          <radialGradient id="exhaustGlow" cx="50%" cy="15%" r="65%">
            <stop offset="0%" stopColor="#FFF7ED" stopOpacity="1" />
            <stop offset="28%" stopColor="#FB923C" stopOpacity="0.92" />
            <stop offset="65%" stopColor="#EA580C" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rocketBody" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="45%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>

        {/* Stars brightening as Saturn V leaves atmosphere */}
        <g opacity={starAlpha}>
          {STARS.map((s, idx) => (
            <circle
              key={idx}
              cx={s.x}
              cy={(s.y + frame * 1.4) % 1000}
              r={s.r}
              fill="#F8FAFC"
              opacity={0.45 + 0.45 * Math.sin(frame * 0.1 + s.phase)}
            />
          ))}
        </g>

        {/* Launch Pad 39A Umbilical Tower receding downward */}
        <g transform={`translate(0, ${padDropY})`}>
          <rect x="0" y="810" width="1000" height="260" fill="#0A101D" />
          <line x1="0" y1="810" x2="1000" y2="810" stroke="#334155" strokeWidth="3" />
          {/* Red gantry tower */}
          <g stroke="#B91C1C" strokeWidth="4" fill="none" opacity="0.85">
            <rect x="330" y="420" width="54" height="390" />
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} d={`M 330 ${420 + i * 48} L 384 ${468 + i * 48} M 384 ${420 + i * 48} L 330 ${468 + i * 48}`} />
            ))}
          </g>
          {/* Retracting swing arms */}
          <line
            x1="384"
            y1="520"
            x2={interpolate(p, [0, 0.18], [486, 415], { extrapolateRight: 'clamp' })}
            y2="520"
            stroke="#CBD5E1"
            strokeWidth="5"
          />
          <line
            x1="384"
            y1="610"
            x2={interpolate(p, [0, 0.14], [486, 412], { extrapolateRight: 'clamp' })}
            y2="610"
            stroke="#CBD5E1"
            strokeWidth="5"
          />
          {/* Billowing ignition smoke clouds */}
          {SMOKE_PUFFS.map((sm, idx) => {
            const age = ((frame + sm.delay) % 70) / 70;
            const cx = 500 + sm.dir * (30 + age * sm.spread * 1.4);
            const cy = 795 - age * 55 + Math.sin(idx) * 14;
            return (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={sm.size * (0.7 + age * 1.4)}
                fill="#E2E8F0"
                opacity={(1 - age) * 0.42}
              />
            );
          })}
        </g>

        {/* Saturn V Rocket */}
        <g transform={`translate(500, ${rocketY})`}>
          {/* Blazing F-1 Rocket Plume */}
          <ellipse
            cx="0"
            cy={145 + flameFlicker * 24}
            rx={48 * flameFlicker}
            ry={140 * flameFlicker}
            fill="url(#exhaustGlow)"
          />
          <polygon
            points={`-22,74 22,74 0,${220 + flameFlicker * 55}`}
            fill="#FEF3C7"
            opacity="0.92"
          />
          {/* Tail fins */}
          <polygon points="-24,62 -46,78 -24,78" fill="#1E293B" />
          <polygon points="24,62 46,78 24,78" fill="#1E293B" />
          {/* S-IC First Stage */}
          <rect x="-24" y="-65" width="48" height="140" rx="2" fill="url(#rocketBody)" />
          <rect x="-24" y="15" width="24" height="58" fill="#0F172A" />
          <rect x="0" y="-42" width="24" height="24" fill="#0F172A" />
          {/* S-II Interstage & Second Stage */}
          <rect x="-22" y="-145" width="44" height="80" fill="url(#rocketBody)" />
          <rect x="-22" y="-77" width="44" height="14" fill="#0F172A" />
          {/* S-IVB Third Stage */}
          <polygon points="-22,-145 22,-145 15,-195 -15,-195" fill="url(#rocketBody)" />
          {/* Apollo CSM + Launch Escape Tower */}
          <polygon points="-15,-195 15,-195 0,-228" fill="#E2E8F0" />
          <line x1="0" y1="-228" x2="0" y2="-262" stroke="#F8FAFC" strokeWidth="4" />
          <polygon points="-5,-262 5,-262 0,-274" fill="#F97316" />
          {/* Engine nozzles */}
          {[-16, -8, 0, 8, 16].map((nx, i) => (
            <polygon key={i} points={`${nx - 4},74 ${nx + 4},74 ${nx + 6},84 ${nx - 6},84`} fill="#334155" />
          ))}
        </g>
      </svg>

      {/* Live Mission Ascent Telemetry Bar */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 155 : 108,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        {[
          { label: 'VEHICLE', value: 'SATURN V • AS-508' },
          { label: 'ALTITUDE', value: `${altitudeKm} KM` },
          { label: 'VELOCITY', value: `${velocityKmh.toLocaleString('en-US')} KM/H` },
        ].map((item, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              padding: '12px 16px',
              borderRadius: 10,
              background: theme.bgCard,
              border: `1px solid ${theme.borderSubtle}`,
            }}
          >
            <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: theme.textMuted, letterSpacing: '0.12em' }}>
              {item.label}
            </div>
            <div style={{ fontFamily: theme.fontMono, fontSize: layout.isVertical ? 22 : 24, fontWeight: 800, color: theme.accentPrimary, marginTop: 4 }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 2: Deep Space Cruise — Earth Shrinking Behind, Moon Ahead, Docked Odyssey + Aquarius
 */
export const ApolloCruiseAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const durationInFrames = sceneFrames;
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(durationInFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const craftX = interpolate(p, [0, 1], [340, 620]);
  const craftY = interpolate(p, [0, 1], [590, 440]);
  const earthScale = interpolate(p, [0, 1], [1.08, 0.85]);
  const moonScale = interpolate(p, [0, 1], [0.9, 1.15]);
  const clockSec = Math.floor(40 + p * 15);
  const distKm = Math.round(321200 + p * 660);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 60% 35%, #0D1B38 0%, ${theme.bg} 78%)` }}>
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="earthGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="55%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#09132B" />
          </radialGradient>
          <radialGradient id="moonGrad" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="65%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#1E293B" />
          </radialGradient>
        </defs>

        {/* Deep starfield */}
        {STARS.map((s, idx) => (
          <circle
            key={idx}
            cx={(s.x - frame * 0.25 + 1000) % 1000}
            cy={s.y}
            r={s.r}
            fill="#F8FAFC"
            opacity={0.35 + 0.55 * Math.sin(frame * 0.08 + s.phase)}
          />
        ))}

        {/* Shrinking Blue Earth (Bottom Left) */}
        <g transform={`translate(175, 760) scale(${earthScale})`}>
          <circle cx="0" cy="0" r="142" fill="#38BDF8" opacity="0.14" />
          <circle cx="0" cy="0" r="118" fill="url(#earthGrad)" />
          {/* Soft stylized cloud arcs */}
          <path d="M -70 -20 Q -15 -50 45 -18" stroke="#F8FAFC" strokeWidth="10" strokeLinecap="round" opacity="0.45" fill="none" />
          <path d="M -45 32 Q 10 15 65 44" stroke="#F8FAFC" strokeWidth="8" strokeLinecap="round" opacity="0.35" fill="none" />
        </g>

        {/* Growing Moon Ahead (Top Right) */}
        <g transform={`translate(835, 255) scale(${moonScale})`}>
          <circle cx="0" cy="0" r="95" fill="url(#moonGrad)" />
          <circle cx="-25" cy="-18" r="18" fill="#64748B" opacity="0.45" />
          <circle cx="24" cy="14" r="24" fill="#475569" opacity="0.38" />
          <circle cx="-10" cy="36" r="11" fill="#64748B" opacity="0.4" />
        </g>

        {/* Dotted trajectory arc */}
        <path
          d="M 225 690 Q 480 490 770 290"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.5"
          strokeDasharray="8 12"
          opacity="0.45"
        />

        {/* Detailed Docked Apollo CSM (Odyssey) + Lunar Module (Aquarius) */}
        <g transform={`translate(${craftX}, ${craftY}) rotate(-28) scale(1.18)`}>
          {/* Service Module Engine Bell */}
          <polygon points="-108,-16 -86,-10 -86,10 -108,16" fill="#475569" stroke="#94A3B8" strokeWidth="1.5" />
          {/* Service Module Cylinder */}
          <rect x="-86" y="-24" width="66" height="48" rx="3" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
          <line x1="-65" y1="-24" x2="-65" y2="24" stroke="#64748B" strokeWidth="2" />
          <line x1="-40" y1="-24" x2="-40" y2="24" stroke="#64748B" strokeWidth="2" />
          {/* Command Module Cone (Odyssey) */}
          <polygon points="-20,-24 22,-9 22,9 -20,24" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
          <rect x="-6" y="-6" width="8" height="6" rx="1" fill="#38BDF8" />
          {/* Docking Tunnel */}
          <rect x="22" y="-7" width="12" height="14" fill="#94A3B8" />
          {/* Lunar Module Ascent Stage (Aquarius) */}
          <polygon points="34,-18 66,-22 76,-8 76,8 66,22 34,18" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <rect x="44" y="-10" width="10" height="7" fill="#0F172A" />
          {/* Lunar Module Descent Stage (Gold Foil) */}
          <rect x="76" y="-20" width="24" height="40" rx="3" fill="#D97706" stroke="#F59E0B" strokeWidth="2" />
          {/* Landing Legs */}
          <line x1="94" y1="-20" x2="112" y2="-36" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="94" y1="20" x2="112" y2="36" stroke="#FBBF24" strokeWidth="2.5" />
        </g>
      </svg>

      {/* Live Deep Space Mission Clock */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 160 : 108,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ padding: '14px 20px', borderRadius: 12, background: theme.bgCard, border: `1px solid ${theme.borderSubtle}` }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 16, color: theme.textMuted, letterSpacing: '0.14em' }}>
            MISSION ELAPSED TIME
          </div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 30, fontWeight: 800, color: theme.textPrimary, marginTop: 4 }}>
            55:54:{String(clockSec).padStart(2, '0')}
          </div>
        </div>
        <div style={{ padding: '14px 20px', borderRadius: 12, background: theme.bgCard, border: `1px solid ${theme.borderSubtle}`, textAlign: 'right' }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 16, color: theme.textMuted, letterSpacing: '0.14em' }}>
            DISTANCE FROM EARTH
          </div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 30, fontWeight: 800, color: theme.accentSecondary, marginTop: 4 }}>
            {distKm.toLocaleString('en-US')} KM
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 3: X-Ray Cutaway — Oxygen Tank #2 Spark, Explosion, Hull Blowout & Venting Cloud
 */
export const ApolloExplosionAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const durationInFrames = sceneFrames;
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const bangFrame = Math.floor(durationInFrames * 0.30);
  const postBang = Math.max(0, frame - bangFrame);
  const exploded = frame >= bangFrame;

  const sparkPulse = Math.sin(frame * 1.4) > 0.2;
  const flashOpacity = exploded
    ? interpolate(postBang, [0, 6, 26], [0.95, 0.65, 0], { extrapolateRight: 'clamp' })
    : 0;
  const shockRadius = exploded
    ? interpolate(postBang, [0, 34], [18, 360], { extrapolateRight: 'clamp' })
    : 0;
  const shakeX = exploded && postBang < 38 ? Math.sin(postBang * 3.4) * (1 - postBang / 38) * 18 : 0;
  const shakeY = exploded && postBang < 38 ? Math.cos(postBang * 2.9) * (1 - postBang / 38) * 14 : 0;
  const craftTilt = exploded
    ? interpolate(postBang, [0, durationInFrames - bangFrame], [0, 14], { extrapolateRight: 'clamp' })
    : 0;

  const panelFlyX = exploded ? interpolate(postBang, [0, 90], [0, 320], { extrapolateRight: 'clamp' }) : 0;
  const panelFlyY = exploded ? interpolate(postBang, [0, 90], [0, -240], { extrapolateRight: 'clamp' }) : 0;
  const panelSpin = exploded ? postBang * 5.2 : 0;

  const tank2Psi = exploded
    ? Math.max(0, Math.round(interpolate(postBang, [0, 20], [900, 0], { extrapolateRight: 'clamp' })))
    : 900;
  const tank1Psi = exploded
    ? Math.max(180, Math.round(interpolate(postBang, [0, durationInFrames - bangFrame], [900, 210], { extrapolateRight: 'clamp' })))
    : 900;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 48%, ${exploded ? '#280E12' : '#0E1933'} 0%, ${theme.bg} 74%)`,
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
          <radialGradient id="blastGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="35%" stopColor="#F97316" stopOpacity="0.9" />
            <stop offset="75%" stopColor="#DC2626" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
          </radialGradient>
        </defs>

        {STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#F8FAFC" opacity={0.45} />
        ))}

        {/* Cutaway Service Module + Command Module */}
        <g transform={`translate(480, 500) rotate(${craftTilt})`}>
          {/* Engine Nozzle (left) */}
          <polygon points="-285,-52 -215,-34 -215,34 -285,52" fill="#334155" stroke="#64748B" strokeWidth="3" />

          {/* Service Module Outer Hull */}
          <rect x="-215" y="-110" width="290" height="220" rx="10" fill="#1E293B" stroke="#94A3B8" strokeWidth="4" />

          {/* Internal Sector 4 Cutaway Cavity */}
          <rect x="-155" y="-90" width="195" height="180" rx="8" fill="#091122" stroke="#38BDF8" strokeWidth="2" strokeDasharray="6 6" />

          {/* Oxygen Tank #1 (Lower, still intact but leaking) */}
          <circle cx="-90" cy="36" r="42" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="3" />
          <text x="-90" y="42" textAnchor="middle" fill="#E0F2FE" fontFamily="SF Mono, Menlo, monospace" fontSize="18" fontWeight="700">
            O₂ #1
          </text>

          {/* Oxygen Tank #2 (Upper — Sparks then Explodes!) */}
          {!exploded ? (
            <g>
              <circle cx="-20" cy="-32" r="42" fill="#3B1D14" stroke="#F97316" strokeWidth="3.5" />
              <text x="-20" y="-26" textAnchor="middle" fill="#FFEDD5" fontFamily="SF Mono, Menlo, monospace" fontSize="18" fontWeight="700">
                O₂ #2
              </text>
              {/* Damaged wire sparking inside Tank #2 right before detonation */}
              {sparkPulse ? (
                <g stroke="#FDE047" strokeWidth="3.5" fill="none">
                  <polyline points="-38,-48 -24,-34 -32,-22 -14,-14" />
                  <circle cx="-24" cy="-34" r="9" fill="#FEF08A" opacity="0.85" />
                </g>
              ) : null}
            </g>
          ) : (
            /* Ruptured Tank #2 + Scorched Crater */
            <g>
              <circle cx="-20" cy="-32" r="52" fill="#7F1D1D" opacity="0.55" />
              <polygon
                points="-54,-64 -10,-72 28,-48 36,-10 8,14 -38,8 -62,-28"
                fill="#090B10"
                stroke="#EF4444"
                strokeWidth="3"
              />
            </g>
          )}

          {/* Blown-Off Hull Panel spinning out into space */}
          <g transform={`translate(${panelFlyX}, ${panelFlyY}) rotate(${panelSpin})`}>
            <rect x="-125" y="-114" width="170" height="16" rx="3" fill="#CBD5E1" stroke="#F97316" strokeWidth="2.5" />
          </g>

          {/* Continuous Shimmering Cloud of Venting Oxygen Crystals */}
          {exploded
            ? OXYGEN_PARTICLES.map((pt, i) => {
                const cycle = ((postBang + pt.offset) % 65) / 65;
                const dist = cycle * 340 * (pt.speed * 0.35);
                const px = -15 + Math.cos(pt.angle - Math.PI / 2) * dist;
                const py = -85 + Math.sin(pt.angle - Math.PI / 2) * dist;
                return (
                  <circle
                    key={i}
                    cx={px}
                    cy={py}
                    r={pt.size * (0.6 + cycle * 1.4)}
                    fill="#E0F2FE"
                    opacity={(1 - cycle) * 0.78}
                  />
                );
              })
            : null}

          {/* Frantic RCS Stabilization Thruster Puffs after blast */}
          {exploded && frame % 14 < 7 ? (
            <g opacity="0.85">
              <polygon points="50,-110 38,-168 62,-168" fill="#E0F2FE" />
              <polygon points="-185,110 -197,168 -173,168" fill="#E0F2FE" />
            </g>
          ) : null}

          {/* Command Module Cone (right) */}
          <polygon points="75,-110 250,-38 250,38 75,110" fill="#E2E8F0" stroke="#64748B" strokeWidth="4" />
          <rect x="132" y="-22" width="32" height="20" rx="4" fill={exploded ? '#EF4444' : '#38BDF8'} />

          {/* Detonation Flash & Shockwave Ring */}
          {exploded && flashOpacity > 0 ? (
            <g>
              <circle cx="-20" cy="-32" r={shockRadius} fill="none" stroke="#FB923C" strokeWidth="6" opacity={flashOpacity} />
              <circle cx="-20" cy="-32" r={shockRadius * 0.65} fill="url(#blastGrad)" opacity={flashOpacity} />
            </g>
          ) : null}
        </g>
      </svg>

      {/* Live Master Alarm Telemetry HUD */}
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
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: exploded ? 'rgba(127,29,29,0.52)' : theme.bgCard,
            border: `1px solid ${exploded ? '#EF4444' : theme.borderSubtle}`,
          }}
        >
          <div style={{ fontFamily: theme.fontMono, fontSize: 16, color: theme.textMuted }}>O₂ TANK 2 PRESSURE</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 30, fontWeight: 800, color: exploded ? '#FCA5A5' : '#38BDF8', marginTop: 4 }}>
            {tank2Psi} PSI {exploded ? '• RUPTURED' : ''}
          </div>
        </div>
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: exploded ? 'rgba(124,45,18,0.45)' : theme.bgCard,
            border: `1px solid ${exploded ? '#F97316' : theme.borderSubtle}`,
          }}
        >
          <div style={{ fontFamily: theme.fontMono, fontSize: 16, color: theme.textMuted }}>O₂ TANK 1 • VENTING</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 30, fontWeight: 800, color: exploded ? '#FDBA74' : '#38BDF8', marginTop: 4 }}>
            {tank1Psi} PSI {exploded ? '▼' : ''}
          </div>
        </div>
      </div>

      {/* Warning banner */}
      {exploded ? (
        <div
          style={{
            position: 'absolute',
            left: layout.padX,
            right: layout.padX,
            bottom: layout.isVertical ? 360 : 150,
            padding: '14px 20px',
            borderRadius: 12,
            background: 'rgba(153, 27, 27, 0.78)',
            border: '1px solid #EF4444',
            textAlign: 'center',
            fontFamily: theme.fontMono,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.14em',
            color: '#FEE2E2',
            opacity: spring({ frame: postBang, fps, config: { damping: 18, stiffness: 160 } }),
          }}
        >
          ⚠ MASTER ALARM • FUEL CELLS 1 & 3 DEAD • VENTING GAS INTO SPACE
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * Scene 5: The Lifeboat — Odyssey Freezing Dark While 3 Astronauts Float Into Aquarius
 */
export const ApolloLifeboatAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const durationInFrames = sceneFrames;
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(durationInFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const odysseyTempC = Math.round(interpolate(p, [0, 1], [21, 3]));
  const powerAmps = Math.round(interpolate(p, [0, 0.7], [55, 12], { extrapolateRight: 'clamp' }));

  // 3 Astronauts floating sequentially from Odyssey (x=280) through tunnel (x=475) into Aquarius (x=660..720)
  const astronauts = [
    { start: 0.05, end: 0.45, targetX: 660, targetY: 465, label: 'LOVELL' },
    { start: 0.25, end: 0.65, targetX: 725, targetY: 505, label: 'HAISE' },
    { start: 0.45, end: 0.85, targetX: 645, targetY: 535, label: 'SWIGERT' },
  ];

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 65% 50%, #10203A 0%, ${theme.bg} 78%)` }}>
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        {STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#F8FAFC" opacity={0.35} />
        ))}

        {/* Left: Dying Command Module ODYSSEY (Powering down & freezing blue) */}
        <g>
          <polygon
            points="170,340 430,445 430,555 170,660"
            fill={p > 0.35 ? '#0A192F' : '#1E293B'}
            stroke="#64748B"
            strokeWidth="5"
          />
          <text x="275" y="315" textAnchor="middle" fill="#94A3B8" fontFamily="SF Mono, Menlo, monospace" fontSize="22" fontWeight="700">
            ODYSSEY (DEAD)
          </text>
          {/* Freezing frost crystals inside Odyssey */}
          {FROST_FLAKES.map((fl, i) => {
            const op = interpolate(frame, [fl.delay, fl.delay + 45], [0, 0.65], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return <circle key={i} cx={fl.x} cy={fl.y} r={fl.r} fill="#BAE6FD" opacity={op} />;
          })}
        </g>

        {/* Center Narrow Docking Tunnel */}
        <rect x="430" y="458" width="95" height="84" fill="#0F172A" stroke="#38BDF8" strokeWidth="3.5" />
        {/* Directional transfer arrows inside tunnel */}
        <path
          d="M 452 500 L 502 500 M 488 486 L 502 500 L 488 514"
          stroke="#38BDF8"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.45 + 0.45 * Math.sin(frame * 0.25)}
        />

        {/* Right: Cramped Lunar Module AQUARIUS (Warm Emergency Lifeboat Glow) */}
        <g>
          <polygon
            points="525,380 780,350 845,445 845,555 780,650 525,620"
            fill="#1D2A3A"
            stroke="#F97316"
            strokeWidth="5"
          />
          {/* Warm interior cabin glow */}
          <ellipse cx="685" cy="500" rx="115" ry="95" fill="#F97316" opacity="0.14" />
          <text x="685" y="315" textAnchor="middle" fill="#FDBA74" fontFamily="SF Mono, Menlo, monospace" fontSize="22" fontWeight="700">
            AQUARIUS (LIFEBOAT)
          </text>
        </g>

        {/* 3 Animated Floating Astronaut Figures */}
        {astronauts.map((a, idx) => {
          const ap = interpolate(p, [a.start, a.end], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const ax = interpolate(ap, [0, 0.45, 1], [295 - idx * 32, 475, a.targetX]);
          const ay = interpolate(ap, [0, 0.45, 1], [435 + idx * 62, 500, a.targetY]) + Math.sin(frame * 0.14 + idx * 2) * 5;
          return (
            <g key={a.label} transform={`translate(${ax}, ${ay})`}>
              {/* Helmet */}
              <circle cx="0" cy="-16" r="13" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="2.5" />
              <rect x="-6" y="-21" width="12" height="8" rx="3" fill="#0F172A" />
              {/* Suit torso */}
              <rect x="-12" y="-2" width="24" height="30" rx="8" fill="#E2E8F0" />
              <text x="0" y="45" textAnchor="middle" fill="#CBD5E1" fontFamily="SF Mono, Menlo, monospace" fontSize="14" fontWeight="700">
                {a.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Survival Resource Constraints HUD */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 155 : 108,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 14,
        }}
      >
        {[
          { label: 'CABIN TEMP', value: `${odysseyTempC}°C`, color: '#7DD3FC' },
          { label: 'POWER LIMIT', value: `${powerAmps} AMPS`, color: '#F97316' },
          { label: 'DESIGNED FOR', value: '2 MEN / 2 DAYS', color: '#FCA5A5' },
        ].map((st, i) => (
          <div key={i} style={{ padding: '12px 14px', borderRadius: 10, background: theme.bgCard, border: `1px solid ${theme.borderSubtle}` }}>
            <div style={{ fontFamily: theme.fontMono, fontSize: 14, color: theme.textMuted }}>{st.label}</div>
            <div style={{ fontFamily: theme.fontMono, fontSize: layout.isVertical ? 22 : 24, fontWeight: 800, color: st.color, marginTop: 4 }}>
              {st.value}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
